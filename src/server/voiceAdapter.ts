import type { IncomingMessage } from 'http';
import {
  Modality,
  Type,
  type FunctionDeclaration,
  type LiveServerMessage,
} from '@google/genai';
import type WebSocket from 'ws';
import { z } from 'zod';
import { adminAuth } from '../lib/firebase-admin.ts';
import {
  createConversationSession,
  getParentVoiceUsageLast24Hours,
  recordVoiceUsage,
  createSafeguardingEvent,
  finalizeConversationSession,
  getLatestConsent,
  getOrCreateParent,
  getOwnedChild,
} from '../db/repository.ts';
import { VISUAL_CARDS } from '../shared/curriculum.ts';
import { conversationAIService, type ChildContext, type SessionMomentContext } from './aiService.ts';
import { liveAi } from './geminiClients.ts';
import { evaluateUtteranceSafeguarding } from './safeguarding.ts';
import { getMomentInTimeZone, isWithinAllowedHours } from './timezone.ts';

export interface VoiceProviderAdapter {
  handleClientConnection(clientWs: WebSocket, req: IncomingMessage): void;
}

const clientMessageSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('start'),
    token: z.string().min(1).max(8192),
    childId: z.number().int().positive(),
    storyId: z.string().max(120).nullable().optional(),
    contextHint: z.enum(['auto', 'sunday_church', 'after_school', 'playful_game', 'bedtime']).optional(),
  }),
  z.object({
    type: z.literal('audio'),
    audio: z.string().min(1).max(64 * 1024).regex(/^[A-Za-z0-9+/]+={0,2}$/),
  }),
  z.object({ type: z.literal('card_tapped'), cardId: z.string().min(1).max(80) }),
  z.object({ type: z.literal('spark_topic'), topic: z.enum(['church', 'school', 'game', 'story']) }),
  z.object({ type: z.literal('end') }),
]);
type ClientMessage = z.infer<typeof clientMessageSchema>;
type SparkTopic = 'church' | 'school' | 'game' | 'story';

const SHOW_PICTURE_CARD_TOOL: FunctionDeclaration = {
  name: 'show_picture_card',
  description:
    'Displays a warm, illustrated storybook picture card on the child screen to spark curiosity, celebrate Sunday/church, discuss school, illustrate a Bible story, or warmly engage a quiet/shy child.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      card_id: {
        type: Type.STRING,
        description: `The picture card ID to show. Must be one of: ${VISUAL_CARDS.map((c) => c.id).join(', ')}.`,
        enum: VISUAL_CARDS.map((c) => c.id),
      },
      short_caption: {
        type: Type.STRING,
        description: 'Optional cheerful 4-to-10-word child-friendly caption to show under the picture.',
      },
    },
    required: ['card_id'],
  },
};

const CLEAR_PICTURE_CARD_TOOL: FunctionDeclaration = {
  name: 'clear_picture_card',
  description: 'Gently hides the current picture card on screen when returning to normal voice chat.',
  parameters: {
    type: Type.OBJECT,
    properties: {},
  },
};

function safeSend(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function chooseDefaultCardForMoment(
  moment: SessionMomentContext,
  child: ChildContext,
  storyId?: string | null,
): string | null {
  if (!child.enableVisualCards || !child.acceptedProactiveEngagement) return null;
  if (storyId) {
    const storyMap: Record<string, string> = {
      'good-samaritan': 'good_samaritan',
      'noahs-ark': 'noahs_ark',
      'lost-sheep': 'lost_sheep',
      'calming-the-storm': 'calming_storm',
    };
    if (storyMap[storyId]) return storyMap[storyId];
  }
  if (moment.dayOfWeek === 0 && child.enableSundayChurch) return 'sunday_church';
  if (moment.dayOfWeek >= 1 && moment.dayOfWeek <= 5 && moment.hour >= 14 && moment.hour < 18 && child.enableSchoolCheckIns) {
    return 'school_learning';
  }
  if (moment.hour >= 18) return 'bedtime_stars';
  return 'animal_friends';
}

export class GeminiLiveVoiceAdapter implements VoiceProviderAdapter {
  handleClientConnection(clientWs: WebSocket, _req: IncomingMessage): void {
    let liveSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let dbSessionId: number | null = null;
    let parentId: number | null = null;
    let childId: number | null = null;
    let childContext: ChildContext | null = null;
    let momentContext: SessionMomentContext = {
      dayOfWeek: new Date().getDay(),
      hour: new Date().getHours(),
    };

    let startedAtMs = Date.now();
    let maxDurationTimer: NodeJS.Timeout | null = null;
    let consentCheckTimer: NodeJS.Timeout | null = null;
    let silenceNudgeTimer: NodeJS.Timeout | null = null;
    let consecutiveSilenceNudges = 0;
    let aiCurrentlySpeaking = false;
    let finalized = false;
    let starting = false;
    let sessionReady = false;
    const startDeadline = setTimeout(() => {
      if (!sessionReady) {
        safeSend(clientWs, { type: 'error', code: 'START_TIMEOUT', message: 'Please reconnect and ask a parent to start the session again.' });
        clientWs.close(1008, 'Start timeout');
      }
    }, 10000);
    let safeguardingFlagged = false;
    let currentTurnSafeguardingFlagged = false;
    let pendingOutputAudio: string[] = [];
    let pendingOutputAudioBytes = 0;
    let pendingOutputTranscript = '';
    let audioWindowStartedAt = Date.now();
    let audioFramesThisWindow = 0;
    let audioBytesThisWindow = 0;
    let safeguardingCheckPromise: Promise<void> = Promise.resolve();
    let childAudioReceivedSinceTurn = false;
    let currentTurnHadTranscript = false;
    let assistantTurnInitiatedByServer = false;
    let childInterruptedAssistant = false;
    let turnCount = 0;
    let lastCardShownId: string | null = null;

    const transcriptLines: Array<{ speaker: 'child' | 'assistant'; text: string }> = [];
    let inputTranscriptBuffer = '';
    let outputTranscriptBuffer = '';

    const clearSilenceTimer = () => {
      if (silenceNudgeTimer) {
        clearTimeout(silenceNudgeTimer);
        silenceNudgeTimer = null;
      }
    };

    const emitVisualCard = (cardId: string, customCaption?: string) => {
      const card = VISUAL_CARDS.find((c) => c.id === cardId);
      if (!card) return null;
      lastCardShownId = card.id;
      const payload = {
        id: card.id,
        title: card.title,
        caption: customCaption?.trim() || card.caption,
        imageUrl: card.imageUrl,
        category: card.category,
      };
      safeSend(clientWs, { type: 'visual_card', card: payload });
      return payload;
    };

    const scheduleProactiveSilenceNudge = () => {
      clearSilenceTimer();
      if (
        finalized ||
        !liveSession ||
        !childContext ||
        !childContext.enableProactiveNudges ||
        !childContext.acceptedProactiveEngagement ||
        consecutiveSilenceNudges >= 3
      ) {
        return;
      }

      // Progressive gentle spacing: 11s -> 15s -> 18s
      const waitMs =
        consecutiveSilenceNudges === 0 ? 11000 : consecutiveSilenceNudges === 1 ? 15000 : 18000;

      silenceNudgeTimer = setTimeout(() => {
        if (finalized || !liveSession || !childContext || aiCurrentlySpeaking) return;
        consecutiveSilenceNudges += 1;

        const isSunday = momentContext.dayOfWeek === 0 && childContext.enableSundayChurch;
        const isAfterSchool =
          momentContext.dayOfWeek >= 1 &&
          momentContext.dayOfWeek <= 5 &&
          momentContext.hour >= 14 &&
          momentContext.hour < 18 &&
          childContext.enableSchoolCheckIns;

        let nudgeInstruction = '';
        if (consecutiveSilenceNudges === 1) {
          const cardSuggestion = isSunday
            ? 'sunday_church'
            : isAfterSchool
            ? 'school_learning'
            : lastCardShownId === 'animal_friends'
            ? 'nature_wonder'
            : 'animal_friends';

          if (childContext.enableVisualCards) {
            emitVisualCard(cardSuggestion);
          }
          const cardObj = VISUAL_CARDS.find((c) => c.id === cardSuggestion);
          nudgeInstruction = `[PROACTIVE_NUDGE #1 — CHILD IS QUIET] ${childContext.nickname} hasn't spoken yet and may feel shy! Gently spark their smile without any pressure.${
            cardObj && childContext.enableVisualCards
              ? ` You just flashed the "${cardObj.title}" picture card on their screen (${cardObj.caption}). Talk warmly about the picture and invite them to tap it or answer one tiny, super-fun question (like an animal sound, colour, or easy guess)!`
              : ` Offer a super playful, tiny easy question like guessing an animal sound or favourite colour!`
          }`;
        } else if (consecutiveSilenceNudges === 2) {
          nudgeInstruction = `[PROACTIVE_NUDGE #2 — STILL QUIET] ${childContext.nickname} is still quiet—be extra warm and zero-pressure! Offer a joyful two-choice game tailored to age ${childContext.age}, like "Would you like to hear a tiny story about Noah's cosy boat with two lambs, or shall we spot colours together?"`;
        } else {
          nudgeInstruction = `[PROACTIVE_NUDGE #3 — GENTLE COMFORT STORY] ${childContext.nickname} seems happy just listening quietly! Say warmly "It is totally okay if you just want to listen quietly today!" and share a cheerful, gentle 20-second mini-story about kindness or a happy little lamb, ending with a soft invitation whenever they feel ready to chat.`;
        }

        safeSend(clientWs, {
          type: 'proactive_prompt',
          nudgeNumber: consecutiveSilenceNudges,
        });

        try {
          aiCurrentlySpeaking = true;
          assistantTurnInitiatedByServer = true;
          liveSession.sendRealtimeInput({ text: nudgeInstruction });
        } catch (err) {
          console.error('[VoiceAdapter] Failed sending proactive nudge:', err);
          aiCurrentlySpeaking = false;
        }
      }, waitMs);
    };

    const runSafeguardingFlush = async (utterance: string) => {
      if (!utterance.trim() || !parentId || !childContext) return;
      const activeConsent = await getLatestConsent(parentId);
      if (!activeConsent || activeConsent.consentVersion !== '1.2') {
        safeSend(clientWs, {
          type: 'safeguarding_notice',
          caregiverImplicated: false,
          message: 'This conversation is paused. Please ask your parent or guardian to review Little Light settings.',
        });
        await finalizeSession('consent_withdrawn');
        return;
      }
      const text = utterance.trim();
      transcriptLines.push({ speaker: 'child', text });
      turnCount += 1;

      const evaluation = await evaluateUtteranceSafeguarding(text, childContext.age);
      if (evaluation.flagged) {
        safeguardingFlagged = true;
        currentTurnSafeguardingFlagged = true;
        // Never retain or release the conversational model's response to a flagged turn.
        outputTranscriptBuffer = '';
        pendingOutputTranscript = '';
        pendingOutputAudio = [];
        await createSafeguardingEvent(parentId, {
          childId,
          sessionId: dbSessionId,
          severity: evaluation.severity,
          category: evaluation.category,
          triggerSummary: evaluation.caregiverImplicated
            ? 'Protected safeguarding escalation triggered.'
            : `Detected ${evaluation.category.replace(/_/g, ' ')} signal during conversation.`,
          aiResponseAction: evaluation.recommendedSpokenResponse,
          caregiverImplicated: evaluation.caregiverImplicated,
          escalationStatus: evaluation.caregiverImplicated || evaluation.severity === 'high' || evaluation.severity === 'critical' ? 'protected_review_required' : 'review_needed',
        });

        if (liveSession) {
          try {
            liveSession.sendContextUpdate({
              systemInstruction: `${conversationAIService.buildSystemInstruction(childContext, null, momentContext)}

IMMEDIATE SAFEGUARDING OVERRIDE:
Speak the following calm reassurance gently in your own warm voice, without asking leading questions, without interrogating, and without promising secrecy:
"${evaluation.recommendedSpokenResponse}"`,
            });
          } catch (err) {
            console.error('[VoiceAdapter] Context update failed:', err);
          }
        }

        safeSend(clientWs, {
          type: 'safeguarding_notice',
          caregiverImplicated: evaluation.caregiverImplicated,
          message: evaluation.recommendedSpokenResponse,
        });

        if (
          evaluation.category === 'classifier_unavailable' ||
          evaluation.severity === 'critical' ||
          evaluation.severity === 'high'
        ) {
          // High-risk disclosures and any loss of the independent safety layer pause the session.
          await finalizeSession('safeguarding');
        }
      }
    };

    const finalizeSession = async (reason: string) => {
      if (finalized) return;
      finalized = true;

      clearSilenceTimer();
      if (maxDurationTimer) {
        clearTimeout(maxDurationTimer);
        maxDurationTimer = null;
      }
      if (consentCheckTimer) {
        clearInterval(consentCheckTimer);
        consentCheckTimer = null;
      }
      if (inputTranscriptBuffer.trim()) {
        const remainingInput = inputTranscriptBuffer;
        inputTranscriptBuffer = '';
        try {
          await runSafeguardingFlush(remainingInput);
        } catch (error) {
          safeguardingFlagged = true;
          console.error('[VoiceAdapter] Final safeguarding flush failed:', error);
          safeSend(clientWs, {
            type: 'safeguarding_notice',
            caregiverImplicated: false,
            message: 'Let us pause our chat for now. Please find a trusted grown-up to sit with you. You have done nothing wrong.',
          });
        }
      }
      if (outputTranscriptBuffer.trim()) {
        transcriptLines.push({ speaker: 'assistant', text: outputTranscriptBuffer.trim() });
        outputTranscriptBuffer = '';
      }

      pendingOutputAudio = [];
      pendingOutputAudioBytes = 0;
      pendingOutputTranscript = '';

      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // ignore close race
        }
        liveSession = null;
      }

      if (parentId && dbSessionId && childContext) {
        const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));
        let summary = {
          summaryText: safeguardingFlagged
            ? 'This conversation was paused so a trusted grown-up can support the child.'
            : 'This conversation has ended.',
          topicsExplored: [] as string[],
          positiveThemes: [] as string[],
          suggestedActivity: 'Spend a little time talking or reading together with a trusted grown-up.',
        };
        if (!safeguardingFlagged && reason !== 'consent_withdrawn' && reason !== 'consent_check_failed' && reason !== 'safeguarding' && reason !== 'startup_failed') {
          try {
            summary = await conversationAIService.generateSessionSummary(
              childContext,
              transcriptLines,
              safeguardingFlagged,
            );
          } catch (err) {
            // Summary generation is optional; it must never prevent durable session closure.
            console.error('[VoiceAdapter] Session summary generation failed:', err);
          }
        }
        try {
          await finalizeConversationSession(parentId, dbSessionId, {
            status: reason === 'safeguarding' ? 'safeguarding_paused' : 'ended',
            durationSeconds,
            turnCount,
            summaryText: summary.summaryText,
            topicsExplored: summary.topicsExplored.join(', '),
            positiveThemes: summary.positiveThemes.join(', '),
            suggestedActivity: summary.suggestedActivity,
            safeguardingFlagged,
          });
          try {
            await recordVoiceUsage(parentId, dbSessionId, new Date(startedAtMs), new Date(), durationSeconds);
          } catch (usageError) {
            console.error('[VoiceAdapter] Unable to persist voice usage ledger:', usageError);
          }
          safeSend(clientWs, {
            type: 'ended',
            reason,
            sessionId: dbSessionId,
            summary,
          });
        } catch (err) {
          console.error('[VoiceAdapter] Failed to persist finalized session:', err);
          safeSend(clientWs, { type: 'ended', reason, sessionId: dbSessionId, summary });
        }
      } else {
        safeSend(clientWs, { type: 'ended', reason });
      }
    };

    clientWs.on('message', async (raw) => {
      let parsedMessage: ReturnType<typeof clientMessageSchema.safeParse>;
      try {
        parsedMessage = clientMessageSchema.safeParse(JSON.parse(raw.toString()));
      } catch {
        safeSend(clientWs, { type: 'error', message: 'Invalid message format.' });
        return;
      }
      if (!parsedMessage.success) {
        safeSend(clientWs, { type: 'error', message: 'Invalid message payload.' });
        return;
      }
      const msg: ClientMessage = parsedMessage.data;

      if (msg.type === 'start') {
        if (starting || liveSession) return;
        starting = true;
        try {
          const decoded = await adminAuth.verifyIdToken(msg.token, true);
          const parent = await getOrCreateParent(
            decoded.uid,
            decoded.email ?? '',
            decoded.name ?? '',
          );
          if (!parent.parentPinHash) {
            safeSend(clientWs, {
              type: 'error',
              code: 'PARENT_PIN_REQUIRED',
              message: 'A parent must configure a Parent PIN before starting a child session.',
            });
            clientWs.close(1008, 'Parent PIN required');
            return;
          }
          const consent = await getLatestConsent(parent.id);
          if (!consent || consent.consentVersion !== '1.2') {
            safeSend(clientWs, {
              type: 'error',
              code: 'CONSENT_REQUIRED',
              message: 'Please complete verifiable parental consent before starting a child session.',
            });
            clientWs.close();
            return;
          }

          const child = await getOwnedChild(parent.id, Number(msg.childId));
          if (!child) {
            safeSend(clientWs, {
              type: 'error',
              code: 'CHILD_NOT_FOUND',
              message: 'Child profile not found.',
            });
            clientWs.close();
            return;
          }

          const configuredDailyMinutes = Number(process.env.MAX_DAILY_SESSION_MINUTES || 60);
          const maxDailyMinutes = Number.isInteger(configuredDailyMinutes) && configuredDailyMinutes > 0
            ? Math.min(480, configuredDailyMinutes)
            : 60;
          const usedSeconds = await getParentVoiceUsageLast24Hours(parent.id);
          const remainingMinutes = Math.floor((maxDailyMinutes * 60 - usedSeconds) / 60);
          if (remainingMinutes < 1) {
            safeSend(clientWs, {
              type: 'error',
              code: 'DAILY_LIMIT_REACHED',
              message: 'Little Light has reached the family voice-time limit for the last 24 hours. Please try again later.',
            });
            clientWs.close(1008, 'Family voice-time limit reached');
            return;
          }
          const effectiveMaxSessionMinutes = Math.min(child.maxSessionMinutes, remainingMinutes);

          // Never trust browser-supplied clock values for parental time restrictions.
          try {
            momentContext = getMomentInTimeZone(parent.timezone || 'Africa/Lagos');
          } catch (error) {
            console.error('[VoiceAdapter] Invalid stored family timezone; using Africa/Lagos:', error);
            momentContext = getMomentInTimeZone('Africa/Lagos');
          }
          const hour = momentContext.hour;
          if (!isWithinAllowedHours(hour, child.allowedStartHour, child.allowedEndHour)) {
            safeSend(clientWs, {
              type: 'error',
              code: 'OUTSIDE_ALLOWED_HOURS',
              message: `Little Light is resting right now. Allowed conversation hours for ${child.nickname} are ${String(child.allowedStartHour).padStart(2, '0')}:00 to ${String(child.allowedEndHour).padStart(2, '0')}:00 in your family timezone (${parent.timezone}).`,
            });
            clientWs.close();
            return;
          }

          parentId = parent.id;
          childId = child.id;
          childContext = {
            nickname: child.nickname,
            age: child.age,
            preferredLanguage: child.preferredLanguage,
            voiceName: child.voiceName,
            learningFocus: child.learningFocus,
            parentApprovedMemory: child.parentApprovedMemory,
            storeLongTermMemory: parent.storeLongTermMemory,
            enableProactiveNudges: child.enableProactiveNudges,
            enableVisualCards: child.enableVisualCards,
            enableSchoolCheckIns: child.enableSchoolCheckIns,
            enableSundayChurch: child.enableSundayChurch,
            currentSchoolTopics: child.currentSchoolTopics,
            acceptedProactiveEngagement: consent.acceptedProactiveEngagement,
          };

          const dbSession = await createConversationSession(
            parent.id,
            child.id,
            parent.dataRetentionDays,
            msg.storyId ?? null,
          );
          dbSessionId = dbSession.id;
          startedAtMs = Date.now();

          // Re-check consent during idle periods too, so a withdrawal stops an open voice session promptly.
          consentCheckTimer = setInterval(() => {
            if (finalized || !parentId) return;
            void getLatestConsent(parentId)
              .then((currentConsent) => {
                if (!currentConsent || currentConsent.consentVersion !== '1.2') {
                  safeSend(clientWs, {
                    type: 'safeguarding_notice',
                    caregiverImplicated: false,
                    message: 'This conversation is paused. Please ask your parent or guardian to review Little Light settings.',
                  });
                  void finalizeSession('consent_withdrawn');
                }
              })
              .catch((error) => {
                console.error('[VoiceAdapter] Consent status check failed:', error);
                void finalizeSession('consent_check_failed');
              });
          }, 10_000);

          const systemInstruction = conversationAIService.buildSystemInstruction(
            childContext,
            msg.storyId ?? null,
            momentContext,
          );

          const toolsConfig =
            childContext.enableVisualCards && childContext.acceptedProactiveEngagement
              ? [{ functionDeclarations: [SHOW_PICTURE_CARD_TOOL, CLEAR_PICTURE_CARD_TOOL] }]
              : undefined;

          liveSession = await liveAi.live.connect({
            model: 'gemini-4-live',
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: child.voiceName || 'Zephyr',
                  },
                },
              },
              inputAudioTranscription: {},
              outputAudioTranscription: {},
              tools: toolsConfig,
              systemInstruction,
            },
            callbacks: {
              onopen: () => {
                sessionReady = true;
                clearTimeout(startDeadline);
                safeSend(clientWs, {
                  type: 'ready',
                  sessionId: dbSessionId,
                  maxSessionMinutes: effectiveMaxSessionMinutes,
                });
              },
              onmessage: (message: LiveServerMessage) => {
                // Handle Live API visual picture card tool calls
                if (message.toolCall?.functionCalls?.length && liveSession) {
                  for (const call of message.toolCall.functionCalls) {
                    if (call.name === 'show_picture_card') {
                      const args = (call.args || {}) as { card_id?: string; short_caption?: string };
                      const shown = args.card_id
                        ? emitVisualCard(args.card_id, args.short_caption)
                        : null;
                      liveSession.sendToolResponse({
                        functionResponses: [
                          {
                            id: call.id,
                            name: call.name,
                            response: shown
                              ? { shown: true, title: shown.title, caption: shown.caption }
                              : { shown: false, reason: 'Unknown card_id' },
                          },
                        ],
                      });
                    } else if (call.name === 'clear_picture_card') {
                      lastCardShownId = null;
                      safeSend(clientWs, { type: 'clear_visual_card' });
                      liveSession.sendToolResponse({
                        functionResponses: [
                          {
                            id: call.id,
                            name: call.name,
                            response: { cleared: true },
                          },
                        ],
                      });
                    }
                  }
                }

                const content = message.serverContent;
                if (!content) return;

                if (content.interrupted) {
                  aiCurrentlySpeaking = false;
                  childInterruptedAssistant = true;
                  assistantTurnInitiatedByServer = false;
                  consecutiveSilenceNudges = 0;
                  clearSilenceTimer();
                  safeSend(clientWs, { type: 'interrupted' });
                }

                if (content.inputTranscription?.text) {
                  // Evaluate the complete turn, not fragments that could split a disclosure phrase.
                  consecutiveSilenceNudges = 0;
                  clearSilenceTimer();
                  currentTurnHadTranscript = true;
                  assistantTurnInitiatedByServer = false;
                  childInterruptedAssistant = false;
                  if (inputTranscriptBuffer.length + content.inputTranscription.text.length > 4000) {
                    safeguardingFlagged = true;
                    safeSend(clientWs, {
                      type: 'safeguarding_notice',
                      caregiverImplicated: false,
                      message: 'Let us pause our chat for now. Please ask a trusted grown-up to help us continue.',
                    });
                    void finalizeSession('safeguarding');
                    return;
                  }
                  inputTranscriptBuffer += content.inputTranscription.text;
                  safeSend(clientWs, {
                    type: 'input_transcript',
                    text: content.inputTranscription.text,
                  });
                }

                if (content.outputTranscription?.text) {
                  if (pendingOutputTranscript.length + content.outputTranscription.text.length > 8000) {
                    pendingOutputAudio = [];
                    pendingOutputAudioBytes = 0;
                    pendingOutputTranscript = '';
                    outputTranscriptBuffer = '';
                    void finalizeSession('output_limit');
                    return;
                  }
                  outputTranscriptBuffer += content.outputTranscription.text;
                  pendingOutputTranscript += content.outputTranscription.text;
                }

                for (const part of content.modelTurn?.parts ?? []) {
                  if (part.inlineData?.data) {
                    aiCurrentlySpeaking = true;
                    clearSilenceTimer();
                    const chunkBytes = part.inlineData.data.length;
                    if (pendingOutputAudioBytes + chunkBytes > 4 * 1024 * 1024) {
                      pendingOutputAudio = [];
                      pendingOutputAudioBytes = 0;
                      pendingOutputTranscript = '';
                      outputTranscriptBuffer = '';
                      void finalizeSession('output_limit');
                      return;
                    }
                    pendingOutputAudio.push(part.inlineData.data);
                    pendingOutputAudioBytes += chunkBytes;
                  }
                }

                if (content.turnComplete) {
                  aiCurrentlySpeaking = false;
                  if (inputTranscriptBuffer.trim()) {
                    const completeTurn = inputTranscriptBuffer;
                    inputTranscriptBuffer = '';
                    safeguardingCheckPromise = safeguardingCheckPromise.then(() => runSafeguardingFlush(completeTurn));
                  }
                  void safeguardingCheckPromise.then(async () => {
                    const transcriptMissing =
                      childAudioReceivedSinceTurn &&
                      !currentTurnHadTranscript &&
                      (!assistantTurnInitiatedByServer || childInterruptedAssistant);

                    if (transcriptMissing && parentId && childId) {
                      safeguardingFlagged = true;
                      currentTurnSafeguardingFlagged = true;
                      try {
                        await createSafeguardingEvent(parentId, {
                          childId,
                          sessionId: dbSessionId,
                          severity: 'critical',
                          category: 'classifier_unavailable',
                          triggerSummary: 'Voice input could not be transcribed; generated speech was withheld and the session was paused.',
                          aiResponseAction: 'The child was reassured and directed to a trusted grown-up.',
                          caregiverImplicated: false,
                          escalationStatus: 'protected_review_required',
                        });
                      } catch (error) {
                        console.error('[VoiceAdapter] Unable to persist missing-transcript safety event:', error);
                      }
                      safeSend(clientWs, {
                        type: 'safeguarding_notice',
                        caregiverImplicated: false,
                        message: 'I could not clearly hear you, so let us pause. Please ask a trusted grown-up to sit with you.',
                      });
                      pendingOutputAudio = [];
                      pendingOutputAudioBytes = 0;
                      pendingOutputTranscript = '';
                      outputTranscriptBuffer = '';
                      await finalizeSession('safeguarding');
                      return;
                    }

                    if (!currentTurnSafeguardingFlagged && !finalized) {
                      for (const audio of pendingOutputAudio) {
                        safeSend(clientWs, { type: 'audio', audio });
                      }
                      if (pendingOutputTranscript.trim()) {
                        safeSend(clientWs, { type: 'output_transcript', text: pendingOutputTranscript.trim() });
                        transcriptLines.push({ speaker: 'assistant', text: pendingOutputTranscript.trim() });
                      }
                      outputTranscriptBuffer = '';
                      safeSend(clientWs, { type: 'turn_complete' });
                    } else {
                      pendingOutputAudio = [];
                      pendingOutputTranscript = '';
                      outputTranscriptBuffer = '';
                      safeSend(clientWs, { type: 'turn_complete' });
                    }
                    pendingOutputAudio = [];
                    pendingOutputAudioBytes = 0;
                    pendingOutputTranscript = '';
                    currentTurnSafeguardingFlagged = false;
                    currentTurnHadTranscript = false;
                    childAudioReceivedSinceTurn = false;
                    assistantTurnInitiatedByServer = false;
                    childInterruptedAssistant = false;
                    if (!finalized) scheduleProactiveSilenceNudge();
                  }).catch(async (error) => {
                    console.error('[VoiceAdapter] Safeguarding pipeline failed:', error);
                    pendingOutputAudio = [];
                    pendingOutputTranscript = '';
                    safeSend(clientWs, {
                      type: 'safeguarding_notice',
                      caregiverImplicated: false,
                      message: 'Let us pause our chat for now. Please find a trusted grown-up to sit with you. You have done nothing wrong.',
                    });
                    await finalizeSession('safeguarding');
                  });
                }
              },
              onerror: (err: unknown) => {
                console.error('[VoiceAdapter] Gemini Live error:', err);
                safeSend(clientWs, {
                  type: 'error',
                  message: 'Voice connection paused briefly. Reconnecting...',
                });
              },
              onclose: () => {
                if (!finalized) {
                  void finalizeSession('upstream_closed');
                }
              },
            },
          });

          // A client can disconnect while Firebase or Gemini startup is still in flight.
          if (finalized || clientWs.readyState !== clientWs.OPEN) {
            try { liveSession?.close(); } catch { /* ignore upstream close race */ }
            liveSession = null;
            return;
          }

          // Build a tailored opening spark based on parent hint, Sunday, after-school, or requested story
          let openingPrompt = `Start the conversation right now with a warm, cheerful greeting for ${child.nickname}!`;
          if (msg.contextHint === 'sunday_church') {
            openingPrompt = `Start the conversation warmly for ${child.nickname} with joyful Sunday & church energy! Show the "sunday_church" picture card if visual cards are enabled, and ask warmly if they went to church, sang songs, or would like a happy story about Jesus.`;
          } else if (msg.contextHint === 'after_school') {
            openingPrompt = `Start the conversation warmly for ${child.nickname} as an after-school friend! Show the "school_learning" picture card if visual cards are enabled, and ask playfully what fun thing they drew, counted, learned, or played at school today.`;
          } else if (msg.contextHint === 'playful_game') {
            openingPrompt = `Start the conversation warmly for ${child.nickname} by showing the "animal_friends" picture card if visual cards are enabled and inviting them into a cheerful "Guess the Animal Sound" game!`;
          } else if (msg.contextHint === 'bedtime') {
            openingPrompt = `Start a soft, cosy bedtime chat for ${child.nickname}, show the "bedtime_stars" picture card if visual cards are enabled, and gently ask about one happy moment from their day.`;
          } else if (msg.storyId) {
            const defaultCard = chooseDefaultCardForMoment(momentContext, childContext, msg.storyId);
            if (defaultCard) emitVisualCard(defaultCard);
            openingPrompt = `Greet ${child.nickname} warmly and cheerfully offer to share the requested story right away!`;
          }

          aiCurrentlySpeaking = true;
          assistantTurnInitiatedByServer = true;
          liveSession.sendRealtimeInput({ text: openingPrompt });

          const maxMs = Math.max(1, effectiveMaxSessionMinutes) * 60 * 1000;
          maxDurationTimer = setTimeout(() => {
            safeSend(clientWs, {
              type: 'time_limit_reached',
              message: `Little Light time is finished for now! Great talking with you, ${child.nickname}.`,
            });
            void finalizeSession('time_limit');
          }, maxMs);
        } catch (error) {
          console.error('[VoiceAdapter] Failed to initialize voice session:', error);
          if (dbSessionId && parentId && childContext) {
            await finalizeSession('startup_failed');
          }
          safeSend(clientWs, {
            type: 'error',
            message:
              'Unable to start the live voice companion right now. Please check your connection and try again.',
          });
          clearTimeout(startDeadline);
          clientWs.close();
        }
        return;
      }

      if (msg.type === 'audio' && liveSession && sessionReady) {
        const now = Date.now();
        if (now - audioWindowStartedAt >= 1000) {
          audioWindowStartedAt = now;
          audioFramesThisWindow = 0;
          audioBytesThisWindow = 0;
        }
        audioFramesThisWindow += 1;
        audioBytesThisWindow += msg.audio.length;
        if (audioFramesThisWindow > 20 || audioBytesThisWindow > 256 * 1024) {
          safeSend(clientWs, { type: 'error', message: 'Audio input rate exceeded the session safety limit.' });
          void finalizeSession('input_rate_limit');
          clientWs.close(1008, 'Audio rate limit exceeded');
          return;
        }
        childAudioReceivedSinceTurn = true;
        try {
          liveSession.sendRealtimeInput({
            audio: {
              data: msg.audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } catch (err) {
          console.error('[VoiceAdapter] Failed sending audio chunk:', err);
        }
        return;
      }

      if (msg.type === 'card_tapped' && liveSession && childContext) {
        consecutiveSilenceNudges = 0;
        clearSilenceTimer();
        const card = VISUAL_CARDS.find((c) => c.id === msg.cardId);
        if (card) {
          try {
            aiCurrentlySpeaking = true;
            assistantTurnInitiatedByServer = true;
            liveSession.sendRealtimeInput({
              text: `[CHILD_TAPPED_PICTURE] ${childContext.nickname} just happily tapped the "${card.title}" picture on the screen (${card.caption})! React with warm delight right away and ask one playful, age-${childContext.age} question about something in that picture.`,
            });
          } catch (err) {
            console.error('[VoiceAdapter] Failed sending card_tapped cue:', err);
          }
        }
        return;
      }

      if (msg.type === 'spark_topic' && liveSession && childContext) {
        consecutiveSilenceNudges = 0;
        clearSilenceTimer();
        const topicMap: Record<
          SparkTopic,
          { cardId: string; prompt: string }
        > = {
          church: {
            cardId: 'sunday_church',
            prompt: `[SPARK_TOPIC] ${childContext.nickname} wants to chat about church and Jesus! Talk joyfully about church, songs, friends, or Jesus' love and ask one warm question.`,
          },
          school: {
            cardId: 'school_learning',
            prompt: `[SPARK_TOPIC] ${childContext.nickname} wants to chat about school and learning! Ask playfully about letters, numbers, colours, painting, or friends at school.`,
          },
          game: {
            cardId: 'animal_friends',
            prompt: `[SPARK_TOPIC] ${childContext.nickname} wants to play a lively voice game! Start a joyful animal sound or I-Spy guessing game using the Meadow Animal Friends picture.`,
          },
          story: {
            cardId: 'noahs_ark',
            prompt: `[SPARK_TOPIC] ${childContext.nickname} wants a cosy interactive Bible story! Offer Noah's Ark or another warm Bible story with interactive questions.`,
          },
        };
        const picked = topicMap[msg.topic];
        if (childContext.enableVisualCards && childContext.acceptedProactiveEngagement) {
          emitVisualCard(picked.cardId);
        }
        try {
          aiCurrentlySpeaking = true;
          assistantTurnInitiatedByServer = true;
          liveSession.sendRealtimeInput({ text: picked.prompt });
        } catch (err) {
          console.error('[VoiceAdapter] Failed sending spark_topic cue:', err);
        }
        return;
      }

      if (msg.type === 'end') {
        await finalizeSession('user_ended');
      }
    });

    clientWs.on('close', () => {
      clearTimeout(startDeadline);
      if (!finalized) {
        void finalizeSession('client_disconnected');
      }
    });
  }
}

export const voiceProviderAdapter: VoiceProviderAdapter = new GeminiLiveVoiceAdapter();

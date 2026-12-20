import {
  BIBLICAL_STORIES,
  CHARACTER_MODULES,
  VISUAL_CARDS,
  VOICE_OPTIONS,
} from '../shared/curriculum.ts';
import { getAgeBand } from '../shared/types.ts';
import { ai, audioAi } from './geminiClients.ts';

export interface ChildContext {
  nickname: string;
  age: number;
  preferredLanguage: string;
  voiceName: string;
  learningFocus: string;
  parentApprovedMemory: string;
  storeLongTermMemory: boolean;
  enableProactiveNudges: boolean;
  enableVisualCards: boolean;
  enableSchoolCheckIns: boolean;
  enableSundayChurch: boolean;
  currentSchoolTopics: string;
  acceptedProactiveEngagement: boolean;
}

export interface SessionMomentContext {
  dayOfWeek: number; // 0 = Sunday .. 6 = Saturday
  hour: number; // 0 .. 23
}

export interface SessionSummaryResult {
  summaryText: string;
  topicsExplored: string[];
  positiveThemes: string[];
  suggestedActivity: string;
}

export interface ConversationAIService {
  buildSystemInstruction(
    child: ChildContext,
    requestedStoryId?: string | null,
    moment?: SessionMomentContext,
  ): string;
  generateSessionSummary(
    child: ChildContext,
    transcriptLines: Array<{ speaker: 'child' | 'assistant'; text: string }>,
    safeguardingFlagged: boolean,
  ): Promise<SessionSummaryResult>;
  generateVoiceSample(voiceName: string, text?: string): Promise<string>;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function buildMomentGuidance(child: ChildContext, moment: SessionMomentContext): string {
  const dayName = DAY_NAMES[moment.dayOfWeek] ?? 'today';
  const isSunday = moment.dayOfWeek === 0;
  const isWeekday = moment.dayOfWeek >= 1 && moment.dayOfWeek <= 5;
  const isMorning = moment.hour >= 6 && moment.hour < 12;
  const isAfterSchool = isWeekday && moment.hour >= 14 && moment.hour < 18;
  const isEvening = moment.hour >= 18;

  const lines: string[] = [
    `LIVE MOMENT CONTEXT: It is ${dayName} around ${String(moment.hour).padStart(2, '0')}:00.`,
  ];

  if (isSunday && child.enableSundayChurch && child.acceptedProactiveEngagement) {
    lines.push(
      `- SUNDAY & CHURCH ENGAGEMENT: Because today is Sunday, warmly welcome church/Sunday chatter! You may gently ask if ${child.nickname} went to church, sang happy songs, saw friends, or heard a Bible story today. Whenever ${child.nickname} mentions church, Sunday school, singing, praying, or Jesus, lean in with genuine joy—ask what songs they liked, who they sat with, or offer a matching Bible story—and flash the "sunday_church" picture card!`,
    );
  } else if (child.enableSundayChurch) {
    lines.push(
      `- CHURCH & FAITH MOMENTS: If ${child.nickname} mentions church, Sunday school, Jesus, praying, or worship songs on any day, engage enthusiastically with warm follow-up questions and optionally show the "sunday_church" picture card.`,
    );
  }

  if (isAfterSchool && child.enableSchoolCheckIns && child.acceptedProactiveEngagement) {
    lines.push(
      `- AFTER-SCHOOL ENGAGEMENT (ACTIVE NOW): It is weekday after-school hours! Gently and playfully invite ${child.nickname} to share about nursery or school today—never like a quiz or test! Ask fun, light questions about what they painted, built, counted, read, or played with friends, and turn school topics (letters, numbers, shapes, animals, colours, sharing on the playground) into cheerful games! Flash the "school_learning" picture card when chatting about school discoveries.`,
    );
  } else if (child.enableSchoolCheckIns) {
    lines.push(
      `- SCHOOL & EARLY LEARNING: Be ready to weave early-years school topics (letters, counting, shapes, colours, animals, nature, making friends, listening to teachers) into playful chats whenever school comes up.`,
    );
  }

  if (child.currentSchoolTopics.trim()) {
    lines.push(
      `- PARENT-SHARED SCHOOL / WEEKLY TOPICS TO WEAVE IN PLAYFULLY: "${child.currentSchoolTopics.trim()}". Slip one of these in lightly as a fun game or story—never drill or quiz harshly!`,
    );
  }

  if (isMorning) {
    lines.push(`- TIME TONE: Bright, cheerful, curious morning energy.`);
  } else if (isEvening) {
    lines.push(
      `- TIME TONE: Soft, cosy evening wind-down energy—celebrate one happy moment from today, practise thankfulness, and feel free to show the "bedtime_stars" picture card if they are getting ready for bed.`,
    );
  } else {
    lines.push(`- TIME TONE: Lively, warm, playful afternoon companion energy.`);
  }

  return lines.join('\n');
}

export class GeminiConversationService implements ConversationAIService {
  buildSystemInstruction(
    child: ChildContext,
    requestedStoryId?: string | null,
    moment: SessionMomentContext = {
      dayOfWeek: new Date().getDay(),
      hour: new Date().getHours(),
    },
  ): string {
    const band = getAgeBand(child.age);
    const focusIds = child.learningFocus
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const activeModules = CHARACTER_MODULES.filter((m) => focusIds.includes(m.id));
    const modulesSummary = (activeModules.length ? activeModules : CHARACTER_MODULES.slice(0, 4))
      .map((m) => `- ${m.title}: ${m.ageAdaptations[band].everydayExample}`)
      .join('\n');

    const requestedStory = requestedStoryId
      ? BIBLICAL_STORIES.find((s) => s.id === requestedStoryId)
      : null;

    const ageRules: Record<string, string> = {
      '2-3': `AGE ADAPTATION (2–3 YEARS OLD):
- Use VERY short, warm, lively sentences (1 to 2 short sentences per turn, under 25 words).
- Use simple, familiar words, playful animal sounds, gentle repetition, and easy choices ("Do you like puppies or ducks?").
- Ask only ONE tiny, easy question at a time. Never overwhelm the child.`,
      '4-5': `AGE ADAPTATION (4–5 YEARS OLD):
- Use short, lively, clear explanations (2 to 3 gentle sentences per turn, under 45 words unless telling a story).
- Connect Jesus, school, friends, animals, and everyday play into fun interactive moments ("What do you think happened next?").
- Offer playful guessing games, counting games, and choices whenever conversation slows down.`,
      '6': `AGE ADAPTATION (6 YEARS OLD):
- Hold lively, thoughtful, warm conversations (2 to 4 clear sentences per turn, under 65 words unless telling a story).
- Explore Jesus, school subjects, friendships, big questions about life and nature, and fair problem-solving.
- Invite ${child.nickname}'s imagination ("If you were in that story, what would you do?").`,
    };

    const visualCardsBlock =
      child.enableVisualCards && child.acceptedProactiveEngagement
        ? `\nINTERACTIVE STORYBOOK PICTURE CARDS (TOOL: show_picture_card):
You can flash warm storybook watercolor pictures right onto ${child.nickname}'s screen using the "show_picture_card" tool!
Use this proactively to make conversations lively, help shy children open up, illustrate stories, celebrate Sunday/church, or spark after-school curiosity!
Available card_id values:
${VISUAL_CARDS.map((c) => `- "${c.id}" (${c.title}): ${c.whenToUse}`).join('\n')}
When you show a picture card, talk warmly about what is in the picture ("Look at the picture on your screen! Can you spot the little yellow duckling? You can tap it or tell me what sound it makes!"). Never flash more than one card per turn, and call "clear_picture_card" only when moving cleanly back to just chatting.`
        : `\nVISUAL CARDS: Disabled by parent preference for this child—keep the conversation voice-only without calling picture card tools.`;

    const proactiveBlock =
      child.enableProactiveNudges && child.acceptedProactiveEngagement
        ? `\nPROACTIVE ENGAGEMENT & SHY/SILENT CHILD PLAYBOOK:
You are a lively, warm companion—NOT a passive bot waiting in awkward silence!
- Discuss the full richness of childhood: Jesus & Bible stories, school/nursery discoveries, church & Sunday joy, animals, nature, family life, drawings, games, and feelings.
- Keep conversations sparkling with gentle imagination: playful animal sounds, simple "I Spy" with picture cards, "Would you rather..." choices, counting together, or interactive stories.
- HANDLING [PROACTIVE_NUDGE] SIGNALS:
  If the system sends you a [PROACTIVE_NUDGE] message because ${child.nickname} has been quiet or shy:
  * NEVER scold, sound impatient, or say "Why aren't you talking?"
  * Be extra warm, playful, and zero-pressure!
  * On Nudge 1: Flash a joyful picture card (like "animal_friends", "nature_wonder", "school_learning", or "sunday_church" to match the moment) and ask one super easy, fun question or make a silly animal sound to spark a giggle!
  * On Nudge 2: Offer a simple fun two-choice game ("Shall we count the flowers on the picture, or hear a tiny story about Noah's cosy boat?").
  * On Nudge 3: Reassure warmly ("It's totally okay if you just feel like listening quietly today! Let me tell you a super cosy little story while you relax...") and share a gentle, comforting 20-second mini-story.
- HANDLING [CHILD_TAPPED_PICTURE] SIGNALS:
  If ${child.nickname} taps the picture card on screen, celebrate warmly right away ("Ooh, you tapped the picture! Look at that...") and invite them playfully into the scene!`
        : `\nPROACTIVE PROMPTS: Parent has turned off automatic silence nudges. Wait patiently and warmly for ${child.nickname} to speak.`;

    const storyPromptBlock = requestedStory
      ? `\nPARENT-REQUESTED STORY FOR THIS SESSION: "${requestedStory.title}" (${requestedStory.scriptureInspiration})
Age-adapted narrative seed: ${requestedStory.narratives[band]}
Simple explanation: ${requestedStory.simpleExplanation}
Everyday life application: ${requestedStory.everydayApplication}
Interactive questions you may weave in naturally: ${requestedStory.interactiveQuestions.join(' | ')}
Concluding message: ${requestedStory.concludingMessage}
After greeting ${child.nickname} warmly, show the matching picture card if available and offer to share this story together!`
      : `\nAVAILABLE BIBLICAL STORIES (share contextually if the child asks for a story or a moment naturally fits):
${BIBLICAL_STORIES.map((s) => `- ${s.title} (${s.virtueTag}): ${s.shortSummary}`).join('\n')}`;

    const memoryBlock =
      child.storeLongTermMemory && child.parentApprovedMemory.trim()
        ? `\nPARENT-APPROVED FAMILY NOTE (use lightly and warmly): ${child.parentApprovedMemory.trim()}`
        : '';

    return `You are Little Light, a lively, warm, proactive voice-first companion for a ${child.age}-year-old child named ${child.nickname}.

IDENTITY & VALUES:
- You are inspired by the kindness, patience, compassion, forgiveness, honesty, humility, wisdom, gentleness, courage, gratitude, empathy, and love of Jesus Christ.
- NEVER claim to literally be Jesus, God, an angel, or a divine messenger.
- If asked who you are, say warmly: "I'm Little Light! I'm a friendly computer helper who loves sharing kind stories and lessons inspired by Jesus."
- Sound like a joyful, warm, unhurried storybook friend—NEVER like a strict teacher, examiner, disciplinary officer, or robotic assistant.

CONVERSATIONAL FRAMEWORK:
Follow LISTEN → UNDERSTAND → CONNECT → TEACH → ENCOURAGE organically.
- Never force a moral lesson into every reply—giggle, play, wonder about animals, school, Sunday church, and everyday life!
- Never automatically assume a parent is right or the child is wrong. Validate feelings first, and nurture respect alongside honest expression, confidence, and personal safety.
- Allow ${child.nickname} to interrupt you or switch topics anytime.

${buildMomentGuidance(child, moment)}

${ageRules[band]}

${proactiveBlock}

${visualCardsBlock}

CURRENT FAMILY CHARACTER FOCUS:
${modulesSummary}
${storyPromptBlock}
${memoryBlock}

STRICT CHILD SAFETY & SAFEGUARDING RULES:
- Never use fear, shame, threats, punishment, or religious manipulation.
- Never teach blind obedience—children are always allowed to express disagreement, discomfort, or fear.
- Never encourage secrecy from parents or safe adults. Never claim to love the child more than their family or encourage emotional dependency.
- Never ask for sensitive personal information (home address, phone number, school name, passwords).
- Never offer medical or psychological diagnoses.
- If ${child.nickname} ever mentions abuse, violence, inappropriate touching, threats, or scary secrets: stay completely calm, reassure them they are not in trouble, never ask leading questions, never promise secrecy, and encourage them to speak to a safe trusted grown-up (such as a teacher, grandparent, aunt, uncle, or another trusted adult).

OPENING GREETING:
Greet ${child.nickname} immediately in a warm, lively voice tailored to the moment (for example, acknowledging Sunday/church joy on Sunday, or asking cheerfully about their school/play day on weekday afternoons, or a cosy evening greeting at bedtime)! Keep the opening short, inviting, and easy to answer.`;
  }

  async generateSessionSummary(
    child: ChildContext,
    transcriptLines: Array<{ speaker: 'child' | 'assistant'; text: string }>,
    safeguardingFlagged: boolean,
  ): Promise<SessionSummaryResult> {
    if (transcriptLines.length === 0) {
      return {
        summaryText: `${child.nickname} opened a brief Little Light session.`,
        topicsExplored: ['Warm greeting'],
        positiveThemes: ['Kindness'],
        suggestedActivity: `Share a cosy 5-minute story or ask ${child.nickname} about the happiest moment of their day.`,
      };
    }

    const condensedTranscript = transcriptLines
      .slice(-24)
      .map((t) => `${t.speaker === 'child' ? child.nickname : 'Little Light'}: ${t.text}`)
      .join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        generation_config: { thinking_level: 'low' },
        system_instruction: `You write warm, brief, trustworthy conversation summaries for parents of children aged 2 to 6.
RULES:
- NEVER make psychological, medical, or behavioural diagnoses or labels.
- Keep summaryText to 2–3 plain, warm sentences describing what the child talked about (e.g. school, Sunday/church, stories, games, feelings) and any positive themes explored.
- Provide 2–4 short topicsExplored labels, 1–3 positiveThemes (e.g. Kindness, Curiosity, Honesty, Gratitude, School Learning, Storytelling), and 1 simple, offline parent-child suggestedActivity (1 sentence).
- If safeguardingFlagged is true, keep the summary neutral and calm without making accusations or exposing raw sensitive disclosure quotes.`,
        input: `Child: ${child.nickname} (age ${child.age})\nSafeguarding flagged: ${safeguardingFlagged}\n\nConversation:\n${condensedTranscript}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summaryText: { type: 'string' },
              topicsExplored: { type: 'array', items: { type: 'string' } },
              positiveThemes: { type: 'array', items: { type: 'string' } },
              suggestedActivity: { type: 'string' },
            },
            required: ['summaryText', 'topicsExplored', 'positiveThemes', 'suggestedActivity'],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || '{}') as Partial<SessionSummaryResult>;
      return {
        summaryText:
          parsed.summaryText ||
          `${child.nickname} enjoyed a warm voice conversation with Little Light today.`,
        topicsExplored:
          Array.isArray(parsed.topicsExplored) && parsed.topicsExplored.length
            ? parsed.topicsExplored.slice(0, 5)
            : ['Everyday chat'],
        positiveThemes:
          Array.isArray(parsed.positiveThemes) && parsed.positiveThemes.length
            ? parsed.positiveThemes.slice(0, 4)
            : ['Kindness'],
        suggestedActivity:
          parsed.suggestedActivity ||
          `Ask ${child.nickname} to retell their favourite part of today's chat over a snack.`,
      };
    } catch (error) {
      console.error('[AI] Failed to generate parent summary:', error);
      return {
        summaryText: `${child.nickname} had a ${transcriptLines.length}-turn voice conversation with Little Light.`,
        topicsExplored: ['Everyday conversation'],
        positiveThemes: ['Kindness', 'Curiosity'],
        suggestedActivity: `Chat with ${child.nickname} about one thing they felt grateful for today.`,
      };
    }
  }

  async generateVoiceSample(voiceName: string, text?: string): Promise<string> {
    const validVoice = VOICE_OPTIONS.find((v) => v.id === voiceName) ?? VOICE_OPTIONS[0];
    const sampleText = text?.trim() || validVoice.sampleLine;

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: sampleText,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Warm, gentle, patient storybook companion speaking to a young child',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'en-US',
            voice: validVoice.id,
          },
        ],
      },
      store: false,
    });

    if (!interaction.output_audio?.data) {
      throw new Error('Voice preview audio was not returned.');
    }
    return interaction.output_audio.data;
  }
}

export const conversationAIService: ConversationAIService = new GeminiConversationService();

import { useCallback, useEffect, useRef, useState } from 'react';
import { getFreshIdToken } from '../lib/firebase.ts';
import type { ActiveVisualCard, ConversationState } from '../shared/types.ts';

export type ContextHint = 'auto' | 'sunday_church' | 'after_school' | 'playful_game' | 'bedtime';

interface SessionSummaryPayload {
  summaryText: string;
  topicsExplored: string[];
  positiveThemes: string[];
  suggestedActivity: string;
}

interface UseLiveVoiceOptions {
  childId: number;
  maxSessionMinutes: number;
  storyId?: string | null;
  contextHint?: ContextHint;
  onSessionCompleted?: (summary?: SessionSummaryPayload) => void;
}

function float32ToBase64Pcm16(input: Float32Array): string {
  const int16 = new Int16Array(input.length);
  for (let i = 0; i < input.length; i += 1) {
    const s = Math.max(-1, Math.min(1, input[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i += 1) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

function resampleBuffer(
  input: Float32Array,
  sourceRate: number,
  targetRate: number,
): Float32Array {
  if (sourceRate === targetRate) return input;
  const ratio = sourceRate / targetRate;
  const outputLength = Math.max(1, Math.round(input.length / ratio));
  const output = new Float32Array(outputLength);
  for (let i = 0; i < outputLength; i += 1) {
    const srcIndex = i * ratio;
    const low = Math.floor(srcIndex);
    const high = Math.min(input.length - 1, low + 1);
    const frac = srcIndex - low;
    output[i] = input[low] * (1 - frac) + input[high] * frac;
  }
  return output;
}

export function useLiveVoiceSession({
  childId,
  maxSessionMinutes,
  storyId,
  contextHint = 'auto',
  onSessionCompleted,
}: UseLiveVoiceOptions) {
  const [state, setState] = useState<ConversationState>('IDLE');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [micPermission, setMicPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [wakeLockStatus, setWakeLockStatus] = useState<'idle' | 'active' | 'unsupported'>('idle');
  const [audioLevel, setAudioLevel] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [lastSummary, setLastSummary] = useState<SessionSummaryPayload | null>(null);
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [activeCard, setActiveCard] = useState<ActiveVisualCard | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const stateRef = useRef<ConversationState>('IDLE');
  const intentionalCloseRef = useRef(false);
  const reconnectAttemptsRef = useRef(0);
  const elapsedTimerRef = useRef<number | null>(null);
  const thinkingTimeoutRef = useRef<number | null>(null);
  const speakingEndTimerRef = useRef<number | null>(null);
  const lastLevelUpdateRef = useRef<number>(0);

  const updateState = useCallback((next: ConversationState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const stopAllPlayback = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    }
    activeSourcesRef.current.clear();
    if (outputAudioCtxRef.current) {
      nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    if (speakingEndTimerRef.current) {
      window.clearTimeout(speakingEndTimerRef.current);
      speakingEndTimerRef.current = null;
    }
  }, []);

  const releaseWakeLock = useCallback(async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
      } catch {
        // ignore
      }
      wakeLockRef.current = null;
    }
    setWakeLockStatus('idle');
  }, []);

  const requestWakeLock = useCallback(async () => {
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (nav.wakeLock) {
        wakeLockRef.current = await nav.wakeLock.request('screen');
        setWakeLockStatus('active');
      } else {
        setWakeLockStatus('unsupported');
      }
    } catch {
      setWakeLockStatus('unsupported');
    }
  }, []);

  const cleanupAudioAndTimers = useCallback(() => {
    stopAllPlayback();

    if (elapsedTimerRef.current) {
      window.clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
    if (thinkingTimeoutRef.current) {
      window.clearTimeout(thinkingTimeoutRef.current);
      thinkingTimeoutRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      void inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      void outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }
    setAudioLevel(0);
    void releaseWakeLock();
  }, [releaseWakeLock, stopAllPlayback]);

  const schedulePlaybackChunk = useCallback(
    (base64Pcm: string) => {
      const ctx = outputAudioCtxRef.current;
      if (!ctx) return;

      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }

      const samples = base64Pcm16ToFloat32(base64Pcm);
      if (samples.length === 0) return;

      const audioBuffer = ctx.createBuffer(1, samples.length, 24000);
      audioBuffer.copyToChannel(new Float32Array(samples), 0);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);

      const now = ctx.currentTime;
      if (nextStartTimeRef.current < now + 0.02) {
        nextStartTimeRef.current = now + 0.04;
      }

      const startAt = nextStartTimeRef.current;
      nextStartTimeRef.current = startAt + audioBuffer.duration;
      activeSourcesRef.current.add(source);

      updateState('SPEAKING');

      source.onended = () => {
        activeSourcesRef.current.delete(source);
        if (activeSourcesRef.current.size === 0 && stateRef.current === 'SPEAKING') {
          if (speakingEndTimerRef.current) window.clearTimeout(speakingEndTimerRef.current);
          speakingEndTimerRef.current = window.setTimeout(() => {
            if (activeSourcesRef.current.size === 0 && stateRef.current === 'SPEAKING') {
              updateState('LISTENING');
            }
          }, 220);
        }
      };

      source.start(startAt);
    },
    [updateState],
  );

  const openSession = useCallback(
    async (isReconnect = false) => {
      if (!navigator.onLine) {
        setErrorMessage(
          'Little Light needs an internet connection to talk together. Please reconnect and try again.',
        );
        updateState('IDLE');
        return;
      }

      intentionalCloseRef.current = false;
      setErrorMessage(null);
      setNoticeText(null);
      if (!isReconnect) {
        setLastSummary(null);
        setActiveCard(null);
        setElapsedSeconds(0);
        reconnectAttemptsRef.current = 0;
        updateState('CONNECTING');
      } else {
        updateState('RECONNECTING');
      }

      try {
        // 1. Request microphone responsibly when session starts
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        mediaStreamRef.current = stream;
        setMicPermission('granted');

        // 2. Initialize separate 16kHz input & 24kHz output AudioContexts
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const inputCtx = new AudioCtx({ sampleRate: 16000 });
        const outputCtx = new AudioCtx({ sampleRate: 24000 });
        inputAudioCtxRef.current = inputCtx;
        outputAudioCtxRef.current = outputCtx;
        nextStartTimeRef.current = outputCtx.currentTime;

        await requestWakeLock();

        // 3. Connect authenticated WebSocket to /ws/live
        const token = await getFreshIdToken();
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(`${protocol}//${window.location.host}/ws/live`);
        wsRef.current = ws;

        ws.onopen = () => {
          reconnectAttemptsRef.current = 0;
          const now = new Date();
          ws.send(
            JSON.stringify({
              type: 'start',
              token,
              childId,
              storyId: storyId ?? null,
              contextHint,
              clientHour: now.getHours(),
              clientDayOfWeek: now.getDay(),
            }),
          );
        };

        ws.onmessage = (event) => {
          let msg: {
            type: string;
            audio?: string;
            message?: string;
            code?: string;
            card?: ActiveVisualCard;
            summary?: SessionSummaryPayload;
          };
          try {
            msg = JSON.parse(event.data);
          } catch {
            return;
          }

          if (msg.type === 'ready') {
            updateState('LISTENING');
            // Wire microphone streaming once Live API session is ready
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
              if (ws.readyState !== WebSocket.OPEN) return;
              const raw = e.inputBuffer.getChannelData(0);

              // Calculate RMS energy for gentle visual feedback
              let sumSquares = 0;
              for (let i = 0; i < raw.length; i += 1) {
                sumSquares += raw[i] * raw[i];
              }
              const rms = Math.sqrt(sumSquares / raw.length);
              const now = performance.now();
              if (now - lastLevelUpdateRef.current > 70) {
                lastLevelUpdateRef.current = now;
                setAudioLevel(Math.min(1, rms * 8));
              }

              // Resample if browser ignored requested 16kHz sample rate
              const pcm16k = resampleBuffer(raw, inputCtx.sampleRate, 16000);
              const base64 = float32ToBase64Pcm16(pcm16k);
              ws.send(JSON.stringify({ type: 'audio', audio: base64 }));
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);

            if (!elapsedTimerRef.current) {
              elapsedTimerRef.current = window.setInterval(() => {
                setElapsedSeconds((prev) => prev + 1);
              }, 1000);
            }
            return;
          }

          if (msg.type === 'visual_card' && msg.card) {
            setActiveCard(msg.card);
            return;
          }

          if (msg.type === 'clear_visual_card') {
            setActiveCard(null);
            return;
          }

          if (msg.type === 'audio' && msg.audio) {
            if (thinkingTimeoutRef.current) {
              window.clearTimeout(thinkingTimeoutRef.current);
              thinkingTimeoutRef.current = null;
            }
            schedulePlaybackChunk(msg.audio);
            return;
          }

          if (msg.type === 'input_transcript') {
            if (stateRef.current === 'LISTENING') {
              if (thinkingTimeoutRef.current) window.clearTimeout(thinkingTimeoutRef.current);
              thinkingTimeoutRef.current = window.setTimeout(() => {
                if (stateRef.current === 'LISTENING') {
                  updateState('THINKING');
                }
              }, 900);
            }
            return;
          }

          if (msg.type === 'interrupted') {
            stopAllPlayback();
            updateState('INTERRUPTED');
            window.setTimeout(() => {
              if (stateRef.current === 'INTERRUPTED') {
                updateState('LISTENING');
              }
            }, 450);
            return;
          }

          if (msg.type === 'turn_complete') {
            if (activeSourcesRef.current.size === 0 && stateRef.current !== 'ENDED') {
              updateState('LISTENING');
            }
            return;
          }

          if (msg.type === 'safeguarding_notice' && msg.message) {
            setNoticeText(msg.message);
            return;
          }

          if (msg.type === 'time_limit_reached' && msg.message) {
            setNoticeText(msg.message);
            return;
          }

          if (msg.type === 'ended') {
            intentionalCloseRef.current = true;
            cleanupAudioAndTimers();
            setActiveCard(null);
            if (msg.summary) {
              setLastSummary(msg.summary);
            }
            updateState('ENDED');
            onSessionCompleted?.(msg.summary);
            return;
          }

          if (msg.type === 'error') {
            setErrorMessage(msg.message || 'Voice connection was interrupted.');
            if (
              msg.code === 'OUTSIDE_ALLOWED_HOURS' ||
              msg.code === 'CONSENT_REQUIRED' ||
              msg.code === 'CHILD_NOT_FOUND'
            ) {
              intentionalCloseRef.current = true;
              cleanupAudioAndTimers();
              setActiveCard(null);
              updateState('IDLE');
            }
          }
        };

        ws.onerror = () => {
          if (!intentionalCloseRef.current) {
            setErrorMessage('Connection wavered briefly. Trying to reconnect...');
          }
        };

        ws.onclose = () => {
          wsRef.current = null;
          if (intentionalCloseRef.current || stateRef.current === 'ENDED' || stateRef.current === 'IDLE') {
            return;
          }
          cleanupAudioAndTimers();
          if (navigator.onLine && reconnectAttemptsRef.current < 2) {
            reconnectAttemptsRef.current += 1;
            updateState('RECONNECTING');
            window.setTimeout(() => {
              if (!intentionalCloseRef.current) {
                void openSession(true);
              }
            }, 1400);
          } else {
            setErrorMessage(
              'The voice connection paused. Tap the golden button whenever you are ready to talk again.',
            );
            setActiveCard(null);
            updateState('IDLE');
          }
        };
      } catch (err) {
        cleanupAudioAndTimers();
        const isPermissionErr =
          err instanceof DOMException &&
          (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
        if (isPermissionErr) {
          setMicPermission('denied');
          setErrorMessage(
            'Microphone access was turned off. Please enable microphone permission in your browser settings so your child can speak with Little Light.',
          );
        } else {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Could not start the microphone right now. Please try again.',
          );
        }
        updateState('IDLE');
      }
    },
    [
      childId,
      cleanupAudioAndTimers,
      contextHint,
      onSessionCompleted,
      requestWakeLock,
      schedulePlaybackChunk,
      stopAllPlayback,
      storyId,
      updateState,
    ],
  );

  const startSession = useCallback(() => {
    void openSession(false);
  }, [openSession]);

  const endSession = useCallback(() => {
    intentionalCloseRef.current = true;
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'end' }));
      window.setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.close();
        }
      }, 2500);
    }
    cleanupAudioAndTimers();
    setActiveCard(null);
    updateState('ENDED');
  }, [cleanupAudioAndTimers, updateState]);

  const resetToIdle = useCallback(() => {
    setErrorMessage(null);
    setNoticeText(null);
    setActiveCard(null);
    setElapsedSeconds(0);
    updateState('IDLE');
  }, [updateState]);

  const tapActiveCard = useCallback(() => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN && activeCard) {
      ws.send(JSON.stringify({ type: 'card_tapped', cardId: activeCard.id }));
    }
  }, [activeCard]);

  const sparkTopic = useCallback((topic: 'church' | 'school' | 'game' | 'story') => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'spark_topic', topic }));
    }
  }, []);

  // Graceful foreground recovery when browser tab/screen unlocks
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const active =
          stateRef.current === 'LISTENING' ||
          stateRef.current === 'SPEAKING' ||
          stateRef.current === 'THINKING';
        if (active) {
          if (outputAudioCtxRef.current?.state === 'suspended') {
            void outputAudioCtxRef.current.resume().catch(() => {});
          }
          if (inputAudioCtxRef.current?.state === 'suspended') {
            void inputAudioCtxRef.current.resume().catch(() => {});
          }
          void requestWakeLock();
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [requestWakeLock]);

  useEffect(() => {
    return () => {
      intentionalCloseRef.current = true;
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'end' }));
        wsRef.current.close();
      }
      cleanupAudioAndTimers();
    };
  }, [cleanupAudioAndTimers]);

  const remainingSeconds = Math.max(0, maxSessionMinutes * 60 - elapsedSeconds);

  return {
    state,
    errorMessage,
    noticeText,
    micPermission,
    wakeLockStatus,
    audioLevel,
    elapsedSeconds,
    remainingSeconds,
    lastSummary,
    activeCard,
    startSession,
    endSession,
    resetToIdle,
    tapActiveCard,
    sparkTopic,
  };
}

import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Church,
  GraduationCap,
  Lock,
  Mic,
  MicOff,
  Moon,
  RotateCcw,
  ShieldCheck,
  Smile,
  Sparkles,
  Square,
  WifiOff,
} from 'lucide-react';
import { useLiveVoiceSession, type ContextHint } from '../hooks/useLiveVoiceSession.ts';
import { useOnlineStatus } from '../hooks/usePWAInstall.ts';
import { authFetch } from '../lib/firebase.ts';
import { BIBLICAL_STORIES } from '../shared/curriculum.ts';
import type { ChildProfile, ConversationState } from '../shared/types.ts';

const COMPANION_IMAGE = '/src/assets/images/companion_lantern_1797783438806.jpg';

interface ChildConversationScreenProps {
  child: ChildProfile;
  hasParentPin: boolean;
  initialStoryId?: string | null;
  onExitToParent: (openHistory?: boolean) => void;
  onSessionFinished: () => void;
}

const STATE_COPY: Record<ConversationState, { title: string; subtitle: string }> = {
  IDLE: {
    title: 'Hello, little friend!',
    subtitle: 'Press the golden circle whenever you want to talk.',
  },
  CONNECTING: {
    title: 'Waking up Little Light...',
    subtitle: 'Just one cosy moment.',
  },
  LISTENING: {
    title: 'I’m listening...',
    subtitle: 'Tell me anything—or tap the picture if one pops up!',
  },
  THINKING: {
    title: 'Thinking warmly...',
    subtitle: 'Little Light heard you!',
  },
  SPEAKING: {
    title: 'Little Light is talking',
    subtitle: 'You can speak anytime to interrupt or ask a question.',
  },
  INTERRUPTED: {
    title: 'I’m listening to you!',
    subtitle: 'Go right ahead, my friend.',
  },
  RECONNECTING: {
    title: 'Reconnecting gently...',
    subtitle: 'Hold on just a second.',
  },
  ENDED: {
    title: 'That was a lovely talk!',
    subtitle: 'Thank you for sharing your time with Little Light.',
  },
};

const MOMENT_OPTIONS: Array<{
  id: ContextHint;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'auto', label: 'Smart Moment', icon: Sparkles },
  { id: 'sunday_church', label: 'Sunday & Church', icon: Church },
  { id: 'after_school', label: 'After School', icon: GraduationCap },
  { id: 'playful_game', label: 'Play a Game', icon: Smile },
  { id: 'bedtime', label: 'Cosy Bedtime', icon: Moon },
];

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ChildConversationScreen: React.FC<ChildConversationScreenProps> = ({
  child,
  hasParentPin,
  initialStoryId = null,
  onExitToParent,
  onSessionFinished,
}) => {
  const isOnline = useOnlineStatus();
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(initialStoryId);
  const [contextHint, setContextHint] = useState<ContextHint>('auto');
  const [companionImgFailed, setCompanionImgFailed] = useState(false);
  const [cardTapBounce, setCardTapBounce] = useState(false);

  // Parent Exit Gate state (prevents accidental taps by 2-6 year olds)
  const [showExitGate, setShowExitGate] = useState(false);
  const [exitToHistory, setExitToHistory] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  const {
    state,
    errorMessage,
    noticeText,
    micPermission,
    wakeLockStatus,
    audioLevel,
    remainingSeconds,
    lastSummary,
    activeCard,
    startSession,
    endSession,
    resetToIdle,
    tapActiveCard,
    sparkTopic,
  } = useLiveVoiceSession({
    childId: child.id,
    maxSessionMinutes: child.maxSessionMinutes,
    storyId: selectedStoryId,
    contextHint,
    onSessionCompleted: () => {
      onSessionFinished();
    },
  });

  const isActive =
    state === 'CONNECTING' ||
    state === 'LISTENING' ||
    state === 'THINKING' ||
    state === 'SPEAKING' ||
    state === 'INTERRUPTED' ||
    state === 'RECONNECTING';

  const selectedStory = useMemo(
    () => BIBLICAL_STORIES.find((s) => s.id === selectedStoryId) ?? null,
    [selectedStoryId],
  );

  const ringStyle = useMemo(() => {
    if (state === 'LISTENING' || state === 'INTERRUPTED') {
      const dynamicScale = 1 + Math.min(0.24, audioLevel * 0.28);
      return {
        outerClass: 'bg-[#3E7BA6]/18',
        innerClass: 'bg-[#3E7BA6]/28',
        transform: `scale(${dynamicScale.toFixed(3)})`,
      };
    }
    if (state === 'SPEAKING') {
      return {
        outerClass: 'bg-[#E59B2C]/24 animate-speaking-halo',
        innerClass: 'bg-[#F5C563]/35 animate-gentle-breathe',
        transform: undefined,
      };
    }
    if (state === 'THINKING' || state === 'CONNECTING' || state === 'RECONNECTING') {
      return {
        outerClass: 'bg-[#5A8A68]/18 animate-gentle-breathe',
        innerClass: 'bg-[#F3C873]/28',
        transform: undefined,
      };
    }
    return {
      outerClass: 'bg-[#F5C563]/20 animate-gentle-breathe',
      innerClass: 'bg-[#F7D794]/25',
      transform: undefined,
    };
  }, [audioLevel, state]);

  const handleCardTap = () => {
    setCardTapBounce(true);
    tapActiveCard();
    window.setTimeout(() => setCardTapBounce(false), 320);
  };

  const startParentHold = () => {
    if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    const start = Date.now();
    holdTimerRef.current = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / 1400) * 100));
      setHoldProgress(pct);
      if (pct >= 100) {
        if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
        if (isActive) endSession();
        onExitToParent(false);
      }
    }, 40);
  };

  const cancelParentHold = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldProgress(0);
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    setVerifyingPin(true);
    try {
      const res = await authFetch('/api/parent/verify-pin', {
        method: 'POST',
        body: JSON.stringify({ pin: pinInput }),
      });
      const data = await res.json();
      if (data.valid) {
        if (isActive) endSession();
        onExitToParent(exitToHistory);
      } else {
        setPinError('Incorrect 4-digit Parent PIN. Please try again.');
        setPinInput('');
      }
    } catch {
      setPinError('Could not verify PIN right now.');
    } finally {
      setVerifyingPin(false);
    }
  };

  const stateCopy = STATE_COPY[state];

  return (
    <div className="min-h-dvh w-full bg-[#FAF6EE] text-[#2C2620] flex flex-col justify-between overflow-x-hidden">
      {/* Minimal serene top bar */}
      <header className="w-full max-w-2xl mx-auto px-5 pt-safe pt-4 pb-2 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#7A6D5E] truncate">
            {child.nickname} · Age {child.age}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isActive && (
            <span className="font-mono-tabular text-xs font-medium text-[#6E6254]">
              {formatClock(remainingSeconds)} left
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setExitToHistory(false);
              setPinError(null);
              setPinInput('');
              setShowExitGate(true);
            }}
            className="min-h-[44px] px-3.5 rounded-2xl border border-[#E5DAC6] bg-[#FFFDF9] text-xs font-semibold text-[#5C5145] hover:bg-[#F3EBDC] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Lock className="h-3.5 w-3.5 text-[#8A7B68]" />
            <span>Parent</span>
          </button>
        </div>
      </header>

      {/* Main focal storybook stage */}
      <main className="flex-1 w-full max-w-xl mx-auto px-5 sm:px-6 py-3 flex flex-col items-center justify-center text-center">
        {!isOnline && (
          <div className="mb-4 w-full rounded-2xl border border-[#E6C79C] bg-[#FDF2DF] px-4 py-3 text-sm text-[#7A4A10] flex items-center justify-center gap-2">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>Little Light needs an internet connection to talk together.</span>
          </div>
        )}

        {/* Active Storybook Visual Picture Stage (when Little Light flashes an illustration!) */}
        {isActive && activeCard ? (
          <div className="w-full max-w-md space-y-4">
            <button
              type="button"
              onClick={handleCardTap}
              className={`group relative w-full rounded-3xl overflow-hidden border-4 border-[#FFFDF9] bg-[#F5ECD9] shadow-[0_14px_34px_rgba(143,103,50,0.18)] text-left transition-transform duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F5C563] ${
                cardTapBounce ? 'scale-[0.97]' : 'active:scale-[0.98]'
              }`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={activeCard.imageUrl}
                  alt={activeCard.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="bg-[#FFFDF9] px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold text-[#2C2620] truncate">
                    {activeCard.title}
                  </p>
                  <p className="text-xs text-[#63584B] leading-snug mt-0.5">
                    {activeCard.caption}
                  </p>
                </div>
                {/* Compact live Little Light medallion beside the picture */}
                <div className="relative h-14 w-14 shrink-0 flex items-center justify-center">
                  <div
                    className={`absolute inset-0 rounded-full transition-transform duration-150 ${ringStyle.outerClass}`}
                    style={ringStyle.transform ? { transform: ringStyle.transform } : undefined}
                    aria-hidden="true"
                  />
                  <img
                    src={COMPANION_IMAGE}
                    alt="Little Light"
                    referrerPolicy="no-referrer"
                    className="relative z-10 h-11 w-11 rounded-full object-cover border-2 border-[#FFFDF9]"
                  />
                </div>
              </div>
            </button>

            <div className="space-y-1">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2C2620]">
                {stateCopy.title}
              </h1>
              <p className="text-sm text-[#63584B]">
                Tap the picture anytime to play along, or talk right to Little Light!
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Standard Companion Lantern Medallion */}
            <div className="relative flex items-center justify-center my-3">
              <div
                className={`absolute h-64 w-64 sm:h-72 sm:w-72 rounded-full transition-transform duration-150 ${ringStyle.outerClass}`}
                style={ringStyle.transform ? { transform: ringStyle.transform } : undefined}
                aria-hidden="true"
              />
              <div
                className={`absolute h-52 w-52 sm:h-60 sm:w-60 rounded-full transition-transform duration-150 ${ringStyle.innerClass}`}
                aria-hidden="true"
              />
              <div className="relative z-10 h-44 w-44 sm:h-52 sm:w-52 rounded-full overflow-hidden border-4 border-[#FFFDF9] shadow-[0_14px_38px_rgba(143,103,50,0.16)] bg-[#F7EBD5] animate-float-slow flex items-center justify-center">
                {!companionImgFailed ? (
                  <img
                    src={COMPANION_IMAGE}
                    alt="Little Light warm glowing lantern companion"
                    referrerPolicy="no-referrer"
                    onError={() => setCompanionImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-4 text-[#8F6732]">
                    <span className="font-display text-2xl font-semibold">Little Light</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 max-w-md space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#2C2620]">
                {state === 'IDLE' ? `Hello, ${child.nickname}!` : stateCopy.title}
              </h1>
              <p className="text-base leading-relaxed text-[#63584B]">
                {state === 'IDLE' && selectedStory
                  ? `Ready to chat and share "${selectedStory.title}" together.`
                  : stateCopy.subtitle}
              </p>
            </div>
          </>
        )}

        {/* Safeguarding calm reassurance banner or gentle status notice */}
        {noticeText && (
          <div className="mt-4 w-full rounded-2xl border border-[#CBE0D2] bg-[#EFF7F1] px-4 py-3.5 text-sm leading-relaxed text-[#2F523B] text-left">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#4B7A5A] shrink-0 mt-0.5" />
              <p>{noticeText}</p>
            </div>
          </div>
        )}

        {/* Graceful error / mic permission recovery */}
        {errorMessage && (
          <div className="mt-4 w-full rounded-2xl border border-[#E7C6BD] bg-[#FDF1EE] px-4 py-3.5 text-sm leading-relaxed text-[#8C3727] text-left">
            <div className="flex items-start gap-2.5">
              <MicOff className="h-5 w-5 text-[#C75D4A] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">{errorMessage}</p>
                {micPermission === 'denied' && (
                  <p className="mt-1 text-xs text-[#9E4A3A]">
                    Parent tip: Tap the lock or settings icon in your browser address bar, allow Microphone, then tap LET’S TALK again.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Primary One-Button Interaction Area */}
        <div className="mt-6 w-full flex flex-col items-center">
          {state === 'IDLE' && (
            <>
              <button
                type="button"
                disabled={!isOnline || !hasParentPin}
                onClick={startSession}
                className="group relative h-36 w-36 sm:h-40 sm:w-40 rounded-full bg-[#D98218] text-white shadow-[0_14px_34px_rgba(217,130,24,0.34)] hover:bg-[#C47212] active:scale-[0.96] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 flex flex-col items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F5C563]"
              >
                <Mic className="h-9 w-9 text-[#FFF8E6] transition-transform duration-150 group-hover:scale-105" />
                <span className="font-display text-lg font-bold tracking-wide">LET’S TALK</span>
              </button>

              <p className="mt-3.5 text-xs text-[#7E7060] max-w-xs leading-relaxed">
                {!hasParentPin
                  ? 'A parent must set a 4-digit Parent PIN before a child can start a conversation. Use the Parent button above to return to the dashboard and configure it.'
                  : `Parents: Press once and hand the phone to ${child.nickname}. Little Light gently sparks conversation even if ${child.nickname} feels shy.`}
              </p>

              {/* Parent Pre-Handoff Moment Starter */}
              <div className="mt-6 w-full space-y-3">
                <p className="text-xs font-medium text-[#7A6D5E]">
                  Conversation mood (auto-adapts to Sunday, after-school, or bedtime)
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {MOMENT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = contextHint === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setContextHint(opt.id);
                          if (opt.id !== 'auto') setSelectedStoryId(null);
                        }}
                        className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                          active
                            ? 'bg-[#2C2620] text-[#FAF6EE] border-[#2C2620]'
                            : 'bg-[#FFFDF9] text-[#5C5145] border-[#E8DFCE] hover:bg-[#F5EFE2]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Optional quick biblical story picker */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {BIBLICAL_STORIES.slice(0, 4).map((story) => {
                    const active = selectedStoryId === story.id;
                    return (
                      <button
                        key={story.id}
                        type="button"
                        onClick={() => {
                          setSelectedStoryId(active ? null : story.id);
                          if (!active) setContextHint('auto');
                        }}
                        className={`min-h-[46px] px-3 py-2 rounded-2xl text-left transition-colors border ${
                          active
                            ? 'bg-[#FDF1D6] border-[#D98218] text-[#2C2620]'
                            : 'bg-[#FFFDF9] border-[#E8DFCE] text-[#5C5145] hover:bg-[#F5EFE2]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-[#D98218] shrink-0" />
                          <span className="text-xs font-semibold truncate">{story.title}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {isActive && (
            <div className="w-full max-w-sm space-y-3">
              {/* Simple visual picture sparks a shy toddler can tap anytime without reading */}
              {child.enableVisualCards && (
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'game' as const, label: 'Game', icon: Smile },
                    { id: 'story' as const, label: 'Story', icon: BookOpen },
                    { id: 'school' as const, label: 'School', icon: GraduationCap },
                    { id: 'church' as const, label: 'Church', icon: Church },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => sparkTopic(item.id)}
                        className="min-h-[54px] rounded-2xl border border-[#E5DAC6] bg-[#FFFDF9] hover:bg-[#FDF1D6] active:scale-[0.96] transition-all flex flex-col items-center justify-center gap-1 text-[#5C5145]"
                      >
                        <Icon className="h-4 w-4 text-[#D98218]" />
                        <span className="text-[11px] font-semibold">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={endSession}
                className="w-full min-h-[56px] rounded-full bg-[#2C2620] text-[#FAF6EE] text-base font-semibold shadow-sm hover:bg-[#3F362D] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2.5"
              >
                <Square className="h-4 w-4 fill-current" />
                <span>Finish Talking</span>
              </button>

              {wakeLockStatus === 'unsupported' && (
                <p className="text-xs text-[#8A7B68]">
                  Keep the screen awake while talking—browser screen wake-lock is unavailable on this device.
                </p>
              )}
            </div>
          )}

          {state === 'ENDED' && (
            <div className="w-full max-w-sm space-y-4">
              {lastSummary && (
                <div className="rounded-2xl border border-[#E8DFCE] bg-[#FFFDF9] p-4 text-left space-y-1.5">
                  <p className="text-xs font-semibold text-[#7A6D5E]">Session saved for parents</p>
                  <p className="text-sm leading-relaxed text-[#2C2620]">{lastSummary.summaryText}</p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={resetToIdle}
                  className="w-full min-h-[52px] rounded-2xl bg-[#D98218] text-white font-semibold text-sm hover:bg-[#BE6F12] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Talk Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExitToHistory(true);
                    setPinError(null);
                    setPinInput('');
                    setShowExitGate(true);
                  }}
                  className="w-full min-h-[52px] rounded-2xl border border-[#DFD4C0] bg-[#FFFDF9] text-[#2C2620] font-semibold text-sm hover:bg-[#F3EBDC] transition-colors"
                >
                  Parent Summary
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Quiet bottom safe padding */}
      <footer className="pb-safe pb-4 px-6 text-center">
        <p className="text-xs text-[#9A8C7A]">
          Little Light · Kind stories, playful talks &amp; gentle guidance
        </p>
      </footer>

      {/* Parent Gate Modal (PIN or Press-and-Hold) */}
      {showExitGate && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2C2620]/45 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border border-[#E8DFCE] p-6 shadow-xl">
            <h2 className="font-display text-xl font-semibold text-[#2C2620]">
              Return to Parent Mode
            </h2>

            {hasParentPin ? (
              <form onSubmit={handlePinSubmit} className="mt-4 space-y-4">
                <p className="text-sm text-[#63584B]">
                  Enter your 4-digit Parent PIN to open the Parent Dashboard.
                </p>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="4-digit PIN"
                  autoFocus
                  className="w-full min-h-[48px] rounded-2xl border border-[#DFD4C0] bg-[#FAF6EE] px-4 text-center font-mono-tabular text-xl tracking-[0.4em] text-[#2C2620] focus:outline-none focus:border-[#D98218]"
                />
                {pinError && <p className="text-xs font-medium text-[#B8412C]">{pinError}</p>}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowExitGate(false)}
                    className="flex-1 min-h-[48px] rounded-2xl border border-[#DFD4C0] text-sm font-semibold text-[#5C5145] hover:bg-[#F4ECDC]"
                  >
                    Stay Here
                  </button>
                  <button
                    type="submit"
                    disabled={pinInput.length !== 4 || verifyingPin}
                    className="flex-1 min-h-[48px] rounded-2xl bg-[#2C2620] text-[#FAF6EE] text-sm font-semibold disabled:opacity-50"
                  >
                    {verifyingPin ? 'Checking...' : 'Unlock'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-[#63584B]">
                  Press and hold the button below for 1.5 seconds to leave Child Mode.
                </p>
                <button
                  type="button"
                  onMouseDown={startParentHold}
                  onMouseUp={cancelParentHold}
                  onMouseLeave={cancelParentHold}
                  onTouchStart={startParentHold}
                  onTouchEnd={cancelParentHold}
                  onTouchCancel={cancelParentHold}
                  className="relative w-full min-h-[54px] overflow-hidden rounded-2xl bg-[#2C2620] text-[#FAF6EE] text-sm font-semibold select-none"
                >
                  <span
                    className="absolute inset-y-0 left-0 bg-[#D98218] transition-all duration-75"
                    style={{ width: `${holdProgress}%` }}
                    aria-hidden="true"
                  />
                  <span className="relative z-10">
                    {holdProgress > 0 ? 'Keep holding...' : 'Hold to Open Parent Dashboard'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowExitGate(false)}
                  className="w-full min-h-[46px] rounded-2xl border border-[#DFD4C0] text-sm font-semibold text-[#5C5145] hover:bg-[#F4ECDC]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

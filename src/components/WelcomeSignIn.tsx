import React, { useState } from 'react';
import { BookHeart, Mic, ShieldCheck } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase.ts';
import { PWAInstallButton } from './PWAInstallButton.tsx';

const HERO_IMAGE = '/src/assets/images/parent_welcome_hero_1797783442835.jpg';

export const WelcomeSignIn: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [heroFailed, setHeroFailed] = useState(false);

  const handleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Sign-in failed:', err);
      setError('Sign-in could not be completed. Please allow the sign-in window and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAF6EE] text-[#2C2620] flex flex-col">
      {/* Clean 3-zone top bar */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-8 border-b border-[#EAE1D0]">
        <span className="font-display text-xl font-bold tracking-tight text-[#2C2620] whitespace-nowrap shrink-0">
          Little Light
        </span>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#63584B]">
          <a href="#how-it-works" className="hover:text-[#2C2620] transition-colors whitespace-nowrap shrink-0">
            How It Works
          </a>
          <a href="#safeguarding" className="hover:text-[#2C2620] transition-colors whitespace-nowrap shrink-0">
            Safeguarding
          </a>
          <a href="#values" className="hover:text-[#2C2620] transition-colors whitespace-nowrap shrink-0">
            Character &amp; Stories
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={handleSignIn}
            disabled={loading}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2C2620] text-[#FAF6EE] text-xs font-semibold hover:bg-[#3F362D] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? 'Signing in...' : 'Parent Sign In'}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        {/* Balanced 2-column hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-semibold text-[#9A6316]">
              Voice-First Companion · Ages 2–6
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.12] text-[#2C2620]">
              One warm button for kind, gentle voice conversations.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#5C5145] max-w-xl">
              Press one golden button, hand your phone to your child, and let Little Light listen,
              encourage, and share gentle stories inspired by the teachings and compassion of Jesus.
            </p>

            {error && (
              <div className="rounded-2xl border border-[#E7C6BD] bg-[#FDF1EE] px-4 py-3 text-sm text-[#8C3727]">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleSignIn}
                disabled={loading}
                className="min-h-[52px] px-6 py-3 rounded-2xl bg-[#D98218] text-white text-sm font-semibold shadow-sm hover:bg-[#BE6F12] active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
              >
                {loading ? 'Opening Google Sign-In...' : 'Continue with Google'}
              </button>
              <PWAInstallButton />
            </div>

            <p className="text-xs text-[#7E7060] leading-relaxed">
              Parent account required · Verifiable parental consent · Zero ads · Zero raw audio saved
            </p>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-3xl overflow-hidden border border-[#E8DFCE] bg-[#F4EAD8] shadow-sm min-h-[260px] lg:h-full">
              {!heroFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Parent and young child smiling together in a warm sunlit living room with a glowing golden lantern"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[260px] flex items-center justify-center p-8 text-center">
                  <span className="font-display text-2xl text-[#8F6732]">Little Light</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Three calm editorial pillars */}
        <section
          id="how-it-works"
          className="mt-14 pt-10 border-t border-[#EAE1D0] grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          <div className="space-y-2.5">
            <div className="h-10 w-10 rounded-2xl bg-[#F8E7C2] text-[#A8620F] flex items-center justify-center">
              <Mic className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#2C2620]">
              Natural Voice, Zero Typing
            </h2>
            <p className="text-sm leading-relaxed text-[#5C5145]">
              Children aged 2 to 6 speak freely, interrupt naturally, and switch topics without reading menus or typing a single word.
            </p>
          </div>

          <div id="values" className="space-y-2.5">
            <div className="h-10 w-10 rounded-2xl bg-[#E3EFE6] text-[#3F6E4E] flex items-center justify-center">
              <BookHeart className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#2C2620]">
              Age-Adaptive Character &amp; Stories
            </h2>
            <p className="text-sm leading-relaxed text-[#5C5145]">
              Vocabulary and stories adapt gently across ages 2–3, 4–5, and 6—nurturing honesty, patience, forgiveness, gratitude, and courage.
            </p>
          </div>

          <div id="safeguarding" className="space-y-2.5">
            <div className="h-10 w-10 rounded-2xl bg-[#DFECF5] text-[#2F648A] flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#2C2620]">
              Independent Safeguarding First
            </h2>
            <p className="text-sm leading-relaxed text-[#5C5145]">
              A dedicated safeguarding layer runs separately from the AI personality, paired with parent session timers, quiet hours, and full deletion controls.
            </p>
          </div>
        </section>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 border-t border-[#EAE1D0] text-xs text-[#7E7060] flex flex-wrap items-center justify-between gap-4">
        <span>Little Light · Progressive Web Application</span>
        <span>Active voice conversations require an internet connection</span>
      </footer>
    </div>
  );
};

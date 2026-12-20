import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { WifiOff } from 'lucide-react';
import { ChildConversationScreen } from './components/ChildConversationScreen.tsx';
import { ParentalConsentFlow } from './components/ParentalConsentFlow.tsx';
import { ParentDashboard, type DashboardTab } from './components/ParentDashboard.tsx';
import { WelcomeSignIn } from './components/WelcomeSignIn.tsx';
import { useOnlineStatus } from './hooks/usePWAInstall.ts';
import { auth, authFetch, logOut } from './lib/firebase.ts';
import type { BootstrapPayload, ChildProfile } from './shared/types.ts';

export default function App() {
  const isOnline = useOnlineStatus();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [bootstrap, setBootstrap] = useState<BootstrapPayload | null>(null);
  const [loadingBootstrap, setLoadingBootstrap] = useState(false);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);

  const [mode, setMode] = useState<'parent' | 'child'>('parent');
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [childSessionStoryId, setChildSessionStoryId] = useState<string | null>(null);

  const loadBootstrap = useCallback(async () => {
    setLoadingBootstrap(true);
    setBootstrapError(null);
    try {
      const res = await authFetch('/api/bootstrap');
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.error || 'Could not load your Little Light family account.');
      }
      const payload = body as BootstrapPayload;
      setBootstrap(payload);
      setSelectedChildId((prev) => {
        if (prev && payload.children.some((c) => c.id === prev)) return prev;
        return payload.children[0]?.id ?? null;
      });
    } catch (err) {
      setBootstrapError(
        err instanceof Error ? err.message : 'Unable to connect right now. Please retry.',
      );
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        void loadBootstrap();
      } else {
        setBootstrap(null);
        setMode('parent');
      }
    });
    return () => unsub();
  }, [loadBootstrap]);

  const handleSignOut = async () => {
    await logOut();
    setBootstrap(null);
    setMode('parent');
  };

  const handleLaunchChildMode = (child: ChildProfile, storyId?: string | null) => {
    setSelectedChildId(child.id);
    setChildSessionStoryId(storyId ?? null);
    setMode('child');
  };

  const activeChild =
    bootstrap?.children.find((c) => c.id === selectedChildId) ??
    bootstrap?.children[0] ??
    null;

  if (!authReady) {
    return (
      <div className="min-h-dvh bg-[#FAF6EE] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-display text-2xl font-semibold text-[#2C2620]">Little Light</p>
          <p className="text-sm text-[#7A6D5E]">Warming up...</p>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <>
        <WelcomeSignIn />
        {!isOnline && (
          <div className="fixed bottom-4 left-4 z-50 rounded-xl bg-[#2C2620] text-[#FAF6EE] px-3.5 py-2 text-xs font-medium shadow-lg inline-flex items-center gap-2">
            <WifiOff className="h-3.5 w-3.5 text-[#F5C563]" />
            <span>Offline — reconnect to sign in and talk with Little Light.</span>
          </div>
        )}
      </>
    );
  }

  if (loadingBootstrap && !bootstrap) {
    return (
      <div className="min-h-dvh bg-[#FAF6EE] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-display text-2xl font-semibold text-[#2C2620]">Little Light</p>
          <p className="text-sm text-[#7A6D5E]">Loading your family space...</p>
        </div>
      </div>
    );
  }

  if (bootstrapError && !bootstrap) {
    return (
      <div className="min-h-dvh bg-[#FAF6EE] flex items-center justify-center p-6">
        <div className="max-w-sm w-full rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 text-center space-y-4">
          <h1 className="font-display text-xl font-semibold text-[#2C2620]">
            Could not open Little Light
          </h1>
          <p className="text-sm text-[#63584B]">{bootstrapError}</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => void loadBootstrap()}
              className="flex-1 min-h-[46px] rounded-2xl bg-[#D98218] text-white text-sm font-semibold"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="flex-1 min-h-[46px] rounded-2xl border border-[#DFD4C0] text-sm font-semibold text-[#5C5145]"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!bootstrap) return null;

  // Mandatory Verifiable Parental Consent Gate
  if (!bootstrap.consent || bootstrap.consent.consentVersion !== '1.2') {
    return (
      <ParentalConsentFlow
        defaultName={firebaseUser.displayName || ''}
        email={firebaseUser.email || ''}
        onConsentRecorded={loadBootstrap}
        onSignOut={() => void handleSignOut()}
      />
    );
  }

  // Child Mode (One-Button Voice Companion)
  if (mode === 'child' && activeChild) {
    return (
      <ChildConversationScreen
        child={activeChild}
        hasParentPin={bootstrap.parent.hasParentPin}
        initialStoryId={childSessionStoryId}
        onExitToParent={(openHistory) => {
          setMode('parent');
          if (openHistory) setActiveTab('history');
          void loadBootstrap();
        }}
        onSessionFinished={() => {
          void loadBootstrap();
        }}
      />
    );
  }

  // Parent Mode (Full 8-Section Dashboard)
  return (
    <>
      <ParentDashboard
        data={bootstrap}
        activeTab={activeTab}
        selectedChildId={selectedChildId}
        onSelectChild={setSelectedChildId}
        onTabChange={setActiveTab}
        onLaunchChildMode={handleLaunchChildMode}
        onRefresh={loadBootstrap}
        onSignOut={() => void handleSignOut()}
      />
      {!isOnline && (
        <div className="fixed bottom-20 lg:bottom-4 left-4 z-50 rounded-xl bg-[#2C2620] text-[#FAF6EE] px-3.5 py-2 text-xs font-medium shadow-lg inline-flex items-center gap-2">
          <WifiOff className="h-3.5 w-3.5 text-[#F5C563]" />
          <span>Offline — active voice conversations require an internet connection.</span>
        </div>
      )}
    </>
  );
}

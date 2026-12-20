import React, { useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  Clock,
  History,
  Home,
  Lock,
  LogOut,
  Menu,
  Mic,
  Plus,
  ShieldCheck,
  Sliders,
  Trash2,
  User,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import {
  CHARACTER_MODULES,
  LANGUAGE_OPTIONS,
  VOICE_OPTIONS,
} from '../shared/curriculum.ts';
import {
  getAgeBand,
  type BootstrapPayload,
  type ChildProfile,
} from '../shared/types.ts';
import { LearningLibrarySection } from './LearningLibrarySection.tsx';
import { CurriculumMapSection } from './CurriculumMapSection.tsx';
import { GuidedJourneysSection } from './GuidedJourneysSection.tsx';
import { getDailyDiscovery } from '../shared/dailyDiscovery.ts';
import { PWAInstallButton } from './PWAInstallButton.tsx';
import { SafeguardingSection } from './SafeguardingSection.tsx';

export type DashboardTab =
  | 'overview'
  | 'children'
  | 'history'
  | 'library'
  | 'settings'
  | 'safeguarding'
  | 'privacy'
  | 'account';

interface ParentDashboardProps {
  data: BootstrapPayload;
  activeTab: DashboardTab;
  selectedChildId: number | null;
  onSelectChild: (id: number) => void;
  onTabChange: (tab: DashboardTab) => void;
  onLaunchChildMode: (child: ChildProfile, storyId?: string | null) => void;
  onRefresh: () => Promise<void>;
  onSignOut: () => void;
}

const COMPANION_THUMB = '/src/assets/images/companion_lantern_1797783438806.jpg';

const NAV_ITEMS: Array<{ id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'children', label: 'Child Profiles', icon: Users },
  { id: 'history', label: 'History', icon: History },
  { id: 'library', label: 'Themes & Stories', icon: BookOpen },
  { id: 'settings', label: 'Session Settings', icon: Sliders },
  { id: 'safeguarding', label: 'Safeguarding', icon: ShieldCheck },
  { id: 'privacy', label: 'Privacy & Data', icon: Lock },
  { id: 'account', label: 'Account', icon: User },
];

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  data,
  activeTab,
  selectedChildId,
  onSelectChild,
  onTabChange,
  onLaunchChildMode,
  onRefresh,
  onSignOut,
}) => {
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Child form state
  const [editingChildId, setEditingChildId] = useState<number | null>(null);
  const [showChildForm, setShowChildForm] = useState(data.children.length === 0);
  const [nickname, setNickname] = useState('');
  const [age, setAge] = useState(4);
  const [preferredLanguage, setPreferredLanguage] = useState('en-GB');
  const [voiceName, setVoiceName] = useState('Zephyr');
  const [maxSessionMinutes, setMaxSessionMinutes] = useState(15);
  const [allowedStartHour, setAllowedStartHour] = useState(7);
  const [allowedEndHour, setAllowedEndHour] = useState(20);
  const [selectedFocusIds, setSelectedFocusIds] = useState<string[]>([
    'kindness',
    'honesty',
    'gratitude',
  ]);
  const [parentApprovedMemory, setParentApprovedMemory] = useState('');
  const [enableProactiveNudges, setEnableProactiveNudges] = useState(true);
  const [enableVisualCards, setEnableVisualCards] = useState(true);
  const [enableSchoolCheckIns, setEnableSchoolCheckIns] = useState(true);
  const [enableSundayChurch, setEnableSundayChurch] = useState(true);
  const [currentSchoolTopics, setCurrentSchoolTopics] = useState('');
  const [savingChild, setSavingChild] = useState(false);

  // Voice preview state
  const [previewingVoice, setPreviewingVoice] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // Parent settings & privacy state
  const [retentionDays, setRetentionDays] = useState(data.parent.dataRetentionDays);
  const [storeMemory, setStoreMemory] = useState(data.parent.storeLongTermMemory);
  const [pushEnabled, setPushEnabled] = useState(data.parent.pushNotificationsEnabled);
  const [pinDraft, setPinDraft] = useState('');
  const [timezoneDraft, setTimezoneDraft] = useState(data.parent.timezone || 'Africa/Lagos');
  const [savingSettings, setSavingSettings] = useState(false);
  const [confirmPurge, setConfirmPurge] = useState(false);
  const [confirmConsentWithdrawal, setConfirmConsentWithdrawal] = useState(false);
  const [exportingData, setExportingData] = useState(false);
  const [confirmAccountDeletion, setConfirmAccountDeletion] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const selectedChild = useMemo(
    () =>
      data.children.find((c) => c.id === selectedChildId) ??
      data.children[0] ??
      null,
    [data.children, selectedChildId],
  );

  const dailyDiscovery = getDailyDiscovery();


  const flashNotice = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 4000);
  };

  const openNewChildForm = () => {
    setEditingChildId(null);
    setNickname('');
    setAge(4);
    setPreferredLanguage('en-GB');
    setVoiceName('Zephyr');
    setMaxSessionMinutes(15);
    setAllowedStartHour(7);
    setAllowedEndHour(20);
    setSelectedFocusIds(['kindness', 'honesty', 'gratitude']);
    setParentApprovedMemory('');
    setEnableProactiveNudges(true);
    setEnableVisualCards(true);
    setEnableSchoolCheckIns(true);
    setEnableSundayChurch(true);
    setCurrentSchoolTopics('');
    setShowChildForm(true);
    onTabChange('children');
  };

  const openEditChildForm = (child: ChildProfile) => {
    setEditingChildId(child.id);
    setNickname(child.nickname);
    setAge(child.age);
    setPreferredLanguage(child.preferredLanguage);
    setVoiceName(child.voiceName);
    setMaxSessionMinutes(child.maxSessionMinutes);
    setAllowedStartHour(child.allowedStartHour);
    setAllowedEndHour(child.allowedEndHour);
    setSelectedFocusIds(
      child.learningFocus
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    );
    setParentApprovedMemory(child.parentApprovedMemory);
    setEnableProactiveNudges(child.enableProactiveNudges ?? true);
    setEnableVisualCards(child.enableVisualCards ?? true);
    setEnableSchoolCheckIns(child.enableSchoolCheckIns ?? true);
    setEnableSundayChurch(child.enableSundayChurch ?? true);
    setCurrentSchoolTopics(child.currentSchoolTopics ?? '');
    setShowChildForm(true);
    onTabChange('children');
  };

  const toggleFocus = (id: string) => {
    setSelectedFocusIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev.slice(-5), id],
    );
  };

  const handleSaveChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    setSavingChild(true);
    setErrorMessage(null);
    try {
      const payload = {
        nickname: nickname.trim(),
        age,
        preferredLanguage,
        voiceName,
        maxSessionMinutes,
        allowedStartHour,
        allowedEndHour,
        learningFocus: selectedFocusIds.join(',') || 'kindness,honesty,gratitude',
        parentApprovedMemory: parentApprovedMemory.trim(),
        enableProactiveNudges,
        enableVisualCards,
        enableSchoolCheckIns,
        enableSundayChurch,
        currentSchoolTopics: currentSchoolTopics.trim(),
        avatarAccent: 'amber' as const,
      };
      const url = editingChildId ? `/api/children/${editingChildId}` : '/api/children';
      const method = editingChildId ? 'PATCH' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(payload) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not save child profile.');
      await onRefresh();
      if (body.child?.id) onSelectChild(body.child.id);
      setShowChildForm(false);
      setEditingChildId(null);
      flashNotice(editingChildId ? 'Child profile updated.' : `${payload.nickname}’s profile is ready!`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save child profile.');
    } finally {
      setSavingChild(false);
    }
  };

  const handleDeleteChild = async (child: ChildProfile) => {
    setErrorMessage(null);
    try {
      const res = await authFetch(`/api/children/${child.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Unable to delete child profile.');
      await onRefresh();
      flashNotice(`Deleted ${child.nickname}’s profile and conversation history.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to delete child profile.');
    }
  };

  const handlePreviewVoice = async (voiceId: string) => {
    setPreviewingVoice(voiceId);
    setErrorMessage(null);
    try {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
      const res = await authFetch('/api/voices/preview', {
        method: 'POST',
        body: JSON.stringify({ voiceName: voiceId }),
      });
      const body = await res.json();
      if (!res.ok || !body.audioBase64) {
        throw new Error(body.error || 'Unable to preview voice.');
      }
      const audio = new Audio(`data:audio/wav;base64,${body.audioBase64}`);
      previewAudioRef.current = audio;
      await audio.play();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Voice preview unavailable right now.');
    } finally {
      setPreviewingVoice(null);
    }
  };

  const handleUpdateParentSettings = async (patch: Record<string, unknown>, message: string) => {
    setSavingSettings(true);
    setErrorMessage(null);
    try {
      const res = await authFetch('/api/parent/settings', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not update settings.');
      await onRefresh();
      flashNotice(message);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not update settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTogglePushNotifications = async () => {
    if (!pushEnabled && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setErrorMessage('Browser notification permission was not granted.');
        return;
      }
    }
    const next = !pushEnabled;
    setPushEnabled(next);
    await handleUpdateParentSettings(
      { pushNotificationsEnabled: next },
      next ? 'Parent summary notifications enabled.' : 'Notifications paused.',
    );
  };

  const handleDeleteSession = async (sessionId: number) => {
    try {
      const res = await authFetch(`/api/sessions/${sessionId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Unable to delete session.');
      await onRefresh();
      flashNotice('Conversation summary deleted.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to delete session.');
    }
  };

  const handlePurgeAllHistory = async () => {
    try {
      const res = await authFetch('/api/sessions/purge', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error('Unable to delete conversation history.');
      setConfirmPurge(false);
      await onRefresh();
      flashNotice('All conversation history permanently deleted.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to delete conversation history.');
    }
  };

  const handleWithdrawConsent = async () => {
    try {
      const res = await authFetch('/api/consent/withdraw', { method: 'POST' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Unable to withdraw parental consent.');
      }
      setConfirmConsentWithdrawal(false);
      await onRefresh();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to withdraw parental consent.');
    }
  };

  const handleExportData = async () => {
    setExportingData(true);
    try {
      const res = await authFetch('/api/parent/export');
      if (!res.ok) throw new Error('Unable to export family data.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `little-light-family-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to export family data.');
    } finally {
      setExportingData(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    setErrorMessage(null);
    try {
      const res = await authFetch('/api/parent/delete-account', { method: 'POST' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Unable to delete parent account.');
      setConfirmAccountDeletion(false);
      onSignOut();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to delete parent account.');
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAF6EE] text-[#2C2620] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-[#EAE1D0] bg-[#FFFDF9] p-5 sticky top-0 h-dvh">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <img
              src={COMPANION_THUMB}
              alt="Little Light"
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-full object-cover border border-[#E5DAC6]"
            />
            <span className="font-display text-xl font-bold text-[#2C2620]">Little Light</span>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#FDF1D6] text-[#2C2620] font-semibold'
                      : 'text-[#63584B] hover:bg-[#F5EFE2] hover:text-[#2C2620]'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#D98218]' : 'text-[#8A7B68]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#EFE7D7]">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onSignOut}
            className="w-full min-h-[42px] px-3.5 rounded-xl text-xs font-semibold text-[#6E6254] hover:bg-[#F4ECDC] flex items-center gap-2.5 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top App Bar (<= 56px) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#FAF6EE]/95 backdrop-blur-md border-b border-[#EAE1D0] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={COMPANION_THUMB}
            alt="Little Light"
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-full object-cover border border-[#E5DAC6] shrink-0"
          />
          <span className="font-display text-lg font-bold text-[#2C2620] truncate">
            Little Light
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectedChild && (
            <button
              type="button"
              onClick={() => onLaunchChildMode(selectedChild, null)}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#D98218] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>Child Mode</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Responsive Content Canvas */}
      <main className="flex-1 min-w-0 px-5 sm:px-8 py-6 pb-24 lg:pb-12 max-w-5xl w-full mx-auto space-y-6">
        {statusMessage && (
          <div className="rounded-2xl border border-[#C9DFCF] bg-[#EFF7F1] px-4 py-3 text-sm font-medium text-[#2F523B]">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="rounded-2xl border border-[#E7C6BD] bg-[#FDF1EE] px-4 py-3 text-sm font-medium text-[#8C3727]">
            {errorMessage}
          </div>
        )}

        {/* 1. OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Primary One-Button Child Handoff Card */}
            <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-lg">
                <p className="text-xs font-semibold text-[#9A6316]">Parent Dashboard · Ready to Talk</p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2C2620]">
                  {selectedChild
                    ? `Start a conversation for ${selectedChild.nickname}`
                    : 'Create your first child profile'}
                </h1>
                <p className="text-sm leading-relaxed text-[#5C5145]">
                  {selectedChild
                    ? `Age ${selectedChild.age} · ${selectedChild.maxSessionMinutes}-minute limit · Allowed ${String(selectedChild.allowedStartHour).padStart(2, '0')}:00–${String(selectedChild.allowedEndHour).padStart(2, '0')}:00. Press the button and hand the phone to ${selectedChild.nickname}.`
                    : 'Add your child’s nickname and age (2–6) so Little Light adapts its voice, vocabulary, and gentle stories.'}
                </p>

                {data.children.length > 1 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {data.children.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onSelectChild(c.id)}
                        className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                          selectedChild?.id === c.id
                            ? 'bg-[#2C2620] text-[#FAF6EE] border-[#2C2620]'
                            : 'bg-[#FAF6EE] text-[#5C5145] border-[#DFD4C0]'
                        }`}
                      >
                        {c.nickname} ({c.age})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="shrink-0 w-full md:w-auto flex flex-col items-center">
                {selectedChild ? (
                  <button
                    type="button"
                    onClick={() => onLaunchChildMode(selectedChild, null)}
                    className="h-32 w-32 rounded-full bg-[#D98218] text-white shadow-[0_12px_28px_rgba(217,130,24,0.3)] hover:bg-[#BE6F12] active:scale-[0.97] transition-all flex flex-col items-center justify-center gap-1.5"
                  >
                    <Mic className="h-7 w-7" />
                    <span className="font-display text-base font-bold">LET’S TALK</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={openNewChildForm}
                    className="w-full md:w-auto min-h-[52px] px-6 rounded-2xl bg-[#D98218] text-white text-sm font-semibold hover:bg-[#BE6F12] inline-flex items-center justify-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Child Profile</span>
                  </button>
                )}
              </div>
            </section>

            {selectedChild && (
              <section className="rounded-3xl border border-[#D9E6D8] bg-[#F5FAF4] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#47704F]">Today's Little Discovery</p>
                    <p className="mt-1 text-xs text-[#627565]">A simple activity with clear steps you can follow together</p>
                  </div>
                  <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#47704F]">
                    {dailyDiscovery.durationMinutes} minutes
                  </span>
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#2C2620]">{dailyDiscovery.title}</h2>
                  <p className="text-xs font-medium text-[#47704F]">{dailyDiscovery.pillar} · {dailyDiscovery.skill}</p>
                </div>
                <div className="rounded-2xl bg-white/85 p-4 sm:p-5 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#47704F]">What we're learning</p>
                  <p className="text-sm leading-relaxed text-[#2C2620]">{dailyDiscovery.outcome}</p>
                  <p className="text-xs leading-relaxed text-[#627565]"><strong>What you need:</strong> {dailyDiscovery.materials.join(', ')}</p>
                </div>
                <div className="rounded-2xl bg-white/85 p-4 sm:p-5 space-y-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#47704F]">Tell your child</p>
                    <p className="text-sm leading-relaxed text-[#2C2620]">{dailyDiscovery.childIntro}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#47704F]">Words you can use</p>
                    <ul className="list-disc pl-5 space-y-1">
                      {dailyDiscovery.parentScript.map((line, index) => (
                        <li key={index} className="text-sm leading-relaxed text-[#4D5D4F]">{line}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="rounded-2xl bg-white/85 p-4 sm:p-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#47704F]">Let's do it together</p>
                  <ol className="list-decimal pl-5 space-y-2">
                    {dailyDiscovery.steps.map((step, index) => (
                      <li key={index} className="text-sm leading-relaxed text-[#4D5D4F]">{step}</li>
                    ))}
                  </ol>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white/80 p-4 space-y-2">
                    <p className="text-xs font-semibold text-[#2C2620]">Example</p>
                    <p className="text-sm leading-relaxed text-[#4D5D4F]">{dailyDiscovery.example}</p>
                    <p className="text-xs leading-relaxed text-[#47704F]"><strong>For {selectedChild.nickname}'s age:</strong> {dailyDiscovery.ageAdaptations[getAgeBand(selectedChild.age)]}</p>
                  </div>
                  <div className="rounded-2xl bg-white/80 p-4 space-y-2">
                    <p className="text-xs font-semibold text-[#2C2620]">A little parent guide</p>
                    <p className="text-sm leading-relaxed text-[#4D5D4F]">{dailyDiscovery.parentGuide}</p>
                    <p className="text-xs leading-relaxed text-[#8A5B32]"><strong>Safety note:</strong> {dailyDiscovery.safetyNote}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] text-[#627565]">No AI conversation is needed. There is no test and no perfect answer. Stop whenever your child is ready.</p>
                  <button type="button" onClick={() => onTabChange('library')}
                    className="min-h-[42px] px-4 rounded-xl bg-[#47704F] text-white text-xs font-semibold hover:bg-[#385A3F]">
                    Explore more learning
                  </button>
                </div>
              </section>
            )}

            {/* Clean Unboxed Overview Metrics */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-[#E8DFCE] bg-[#FFFDF9] p-4 space-y-1">
                <p className="text-xs text-[#7A6D5E]">Total Sessions</p>
                <p className="font-mono-tabular text-2xl font-semibold text-[#2C2620]">
                  {data.overview.totalSessions}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8DFCE] bg-[#FFFDF9] p-4 space-y-1">
                <p className="text-xs text-[#7A6D5E]">Conversation Time</p>
                <p className="font-mono-tabular text-2xl font-semibold text-[#2C2620]">
                  {data.overview.totalMinutes} min
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8DFCE] bg-[#FFFDF9] p-4 space-y-1">
                <p className="text-xs text-[#7A6D5E]">Child Profiles</p>
                <p className="font-mono-tabular text-2xl font-semibold text-[#2C2620]">
                  {data.children.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8DFCE] bg-[#FFFDF9] p-4 space-y-1">
                <p className="text-xs text-[#7A6D5E]">Raw Audio Stored</p>
                <p className="font-mono-tabular text-2xl font-semibold text-[#3F6E4E]">0 files</p>
              </div>
            </section>

            {/* Positive Themes + Suggested Parent-Child Activities */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#2C2620]">
                  Recent Conversations
                </h2>
                {data.sessions.length === 0 ? (
                  <p className="text-sm text-[#6E6254] leading-relaxed">
                    Once your child finishes a voice chat with Little Light, a brief warm summary will appear here—never clinical labels or overwhelming transcripts.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFE7D7]">
                    {data.sessions.slice(0, 4).map((s) => (
                      <div key={s.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#7A6D5E]">
                          <span>
                            {s.childNickname} · {Math.max(1, Math.round(s.durationSeconds / 60))} min
                          </span>
                          <span className="font-mono-tabular">
                            {new Date(s.startedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-[#2C2620]">
                          {s.summaryText || 'Short voice session completed.'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-5">
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-semibold text-[#2C2620]">
                    Themes &amp; Family Activities
                  </h2>
                  <p className="text-xs text-[#7A6D5E]">
                    {data.overview.topThemes.length > 0
                      ? `Positive themes explored: ${data.overview.topThemes.join(' · ')}`
                      : 'Themes explored: Kindness · Honesty · Gratitude'}
                  </p>
                </div>

                <div className="space-y-3">
                  {data.overview.suggestedActivities.length > 0 ? (
                    data.overview.suggestedActivities.map((item, idx) => (
                      <div key={idx} className="rounded-2xl bg-[#FAF6EE] p-4 space-y-1">
                        <p className="text-xs font-semibold text-[#8C6126]">
                          Idea with {item.childNickname}
                        </p>
                        <p className="text-sm leading-relaxed text-[#433A31]">{item.activity}</p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl bg-[#FAF6EE] p-4 space-y-1">
                      <p className="text-xs font-semibold text-[#8C6126]">Cosy table-talk idea</p>
                      <p className="text-sm leading-relaxed text-[#433A31]">
                        Before bedtime tonight, take turns naming one kind thing you noticed today and one thing you feel thankful for.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* 2. CHILD PROFILES */}
        {activeTab === 'children' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#2C2620]">Child Profiles</h2>
                <p className="mt-1 text-sm text-[#63584B]">
                  Store only a parent-approved nickname, age, voice, and optional learning preferences.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewChildForm}
                className="min-h-[44px] px-4 rounded-xl bg-[#2C2620] text-[#FAF6EE] text-xs font-semibold hover:bg-[#3F362D] inline-flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Child</span>
              </button>
            </div>

            {data.children.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.children.map((child) => {
                  const voice = VOICE_OPTIONS.find((v) => v.id === child.voiceName);
                  return (
                    <div
                      key={child.id}
                      className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-xl font-semibold text-[#2C2620]">
                            {child.nickname}
                          </h3>
                          <p className="text-xs text-[#7A6D5E] mt-0.5">
                            Age {child.age} (Band {getAgeBand(child.age)}) · Voice: {voice?.label ?? child.voiceName} · {child.preferredLanguage}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onLaunchChildMode(child, null)}
                          className="min-h-[40px] px-3.5 rounded-xl bg-[#D98218] text-white text-xs font-semibold hover:bg-[#BE6F12] inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Mic className="h-3.5 w-3.5" />
                          <span>Talk</span>
                        </button>
                      </div>

                      <p className="text-xs text-[#5C5145]">
                        Limit: {child.maxSessionMinutes} min · Hours: {String(child.allowedStartHour).padStart(2, '0')}:00–{String(child.allowedEndHour).padStart(2, '0')}:00
                      </p>
                      <p className="text-xs text-[#6E6254]">
                        {[
                          child.enableProactiveNudges ? 'Proactive prompts' : null,
                          child.enableVisualCards ? 'Picture cards' : null,
                          child.enableSchoolCheckIns ? 'After-school chats' : null,
                          child.enableSundayChurch ? 'Sunday & church' : null,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Voice listening only'}
                      </p>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFE7D7]">
                        <button
                          type="button"
                          onClick={() => openEditChildForm(child)}
                          className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[#2C2620] hover:bg-[#F3EBDC]"
                        >
                          Edit Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteChild(child)}
                          className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[#B8412C] hover:bg-[#FDF1EE] inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {showChildForm && (
              <form
                onSubmit={handleSaveChild}
                className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-[#2C2620]">
                    {editingChildId ? 'Edit Child Profile' : 'Create Child Profile'}
                  </h3>
                  {data.children.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowChildForm(false)}
                      className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#6E6254] hover:bg-[#F4ECDC]"
                      aria-label="Close child form"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#5C5145] mb-1.5">
                      Parent-Approved Nickname
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="e.g. Zuri or Toby"
                      className="w-full min-h-[46px] rounded-2xl border border-[#DFD4C0] bg-[#FAF6EE] px-4 text-sm text-[#2C2620] focus:outline-none focus:border-[#D98218]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C5145] mb-1.5">
                      Child’s Age (2–6)
                    </label>
                    <div className="flex items-center gap-2">
                      {[2, 3, 4, 5, 6].map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setAge(yr)}
                          className={`flex-1 min-h-[46px] rounded-2xl border text-sm font-semibold transition-colors ${
                            age === yr
                              ? 'bg-[#2C2620] text-[#FAF6EE] border-[#2C2620]'
                              : 'bg-[#FAF6EE] text-[#5C5145] border-[#DFD4C0]'
                          }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 text-xs text-[#7A6D5E]">
                      {age <= 3
                        ? 'Ages 2–3 mode: Very short sentences, familiar words, gentle repetition.'
                        : age <= 5
                        ? 'Ages 4–5 mode: Short explanations, interactive stories, simple problem-solving.'
                        : 'Age 6 mode: Thoughtful conversations, independent reflection, fuller stories.'}
                    </p>
                  </div>
                </div>

                {/* Language Selection (honest availability) */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#5C5145]">
                    Preferred Language
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        disabled={!lang.supportedNow}
                        onClick={() => lang.supportedNow && setPreferredLanguage(lang.code)}
                        className={`p-3 rounded-2xl border text-left transition-colors ${
                          preferredLanguage === lang.code
                            ? 'bg-[#FDF1D6] border-[#D98218]'
                            : lang.supportedNow
                            ? 'bg-[#FAF6EE] border-[#E4D9C5] hover:bg-[#F3EBDC]'
                            : 'bg-[#F6F1E7] border-[#EBE3D4] opacity-65 cursor-not-allowed'
                        }`}
                      >
                        <p className="text-xs font-semibold text-[#2C2620]">{lang.label}</p>
                        <p className="text-[11px] text-[#7A6D5E] mt-0.5">{lang.region}</p>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-[#7A6D5E]">
                    Yorùbá, Igbo, Hausa, and Nigerian Pidgin are architected into the voice adapter and will unlock once child speech accuracy meets our safety standards.
                  </p>
                </div>

                {/* Voice Selection with Live Gemini TTS Preview */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#5C5145]">
                    Little Light Companion Voice
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {VOICE_OPTIONS.map((v) => (
                      <div
                        key={v.id}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                          voiceName === v.id
                            ? 'bg-[#FDF1D6] border-[#D98218]'
                            : 'bg-[#FAF6EE] border-[#E4D9C5]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setVoiceName(v.id)}
                          className="text-left flex-1 min-w-0"
                        >
                          <p className="text-sm font-semibold text-[#2C2620]">
                            {v.label} <span className="font-normal text-xs text-[#7A6D5E]">· {v.tone}</span>
                          </p>
                          <p className="text-xs text-[#63584B] mt-0.5 line-clamp-1">{v.description}</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handlePreviewVoice(v.id)}
                          disabled={previewingVoice === v.id}
                          className="min-h-[40px] min-w-[40px] rounded-xl border border-[#DFD4C0] bg-[#FFFDF9] flex items-center justify-center text-[#8C6126] hover:bg-[#F5E9D0] shrink-0"
                          aria-label={`Preview ${v.label} voice`}
                        >
                          <Volume2 className={`h-4 w-4 ${previewingVoice === v.id ? 'animate-pulse' : ''}`} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Session Duration & Allowed Hours */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#5C5145] mb-1.5">
                      Max Session Length (minutes)
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={45}
                      value={maxSessionMinutes}
                      onChange={(e) => setMaxSessionMinutes(Number(e.target.value) || 15)}
                      className="w-full min-h-[46px] rounded-2xl border border-[#DFD4C0] bg-[#FAF6EE] px-4 font-mono-tabular text-sm text-[#2C2620]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5C5145] mb-1.5">
                      Allowed Start Hour (0–23)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={23}
                      value={allowedStartHour}
                      onChange={(e) => setAllowedStartHour(Number(e.target.value))}
                      className="w-full min-h-[46px] rounded-2xl border border-[#DFD4C0] bg-[#FAF6EE] px-4 font-mono-tabular text-sm text-[#2C2620]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5C5145] mb-1.5">
                      Allowed End Hour (1–23)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={23}
                      value={allowedEndHour}
                      onChange={(e) => setAllowedEndHour(Number(e.target.value))}
                      className="w-full min-h-[46px] rounded-2xl border border-[#DFD4C0] bg-[#FAF6EE] px-4 font-mono-tabular text-sm text-[#2C2620]"
                    />
                  </div>
                </div>

                {/* Learning Focus Topics */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#5C5145]">
                    Gentle Character Focus (choose up to 6)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CHARACTER_MODULES.slice(0, 12).map((mod) => {
                      const active = selectedFocusIds.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => toggleFocus(mod.id)}
                          className={`min-h-[38px] px-3 rounded-xl text-xs font-medium border transition-colors ${
                            active
                              ? 'bg-[#E3EFE6] border-[#4B7A5A] text-[#264D34]'
                              : 'bg-[#FAF6EE] border-[#E4D9C5] text-[#5C5145]'
                          }`}
                        >
                          {mod.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Proactive Companion & Visual Cards Controls */}
                <div className="rounded-2xl bg-[#FAF6EE] border border-[#EAE1D0] p-4 space-y-3.5">
                  <div>
                    <p className="text-xs font-semibold text-[#2C2620]">
                      Proactive Engagement &amp; Storybook Picture Cards
                    </p>
                    <p className="text-xs text-[#6E6254] mt-0.5">
                      Choose how actively Little Light engages {nickname || 'your child'} across Jesus, school, Sunday church, and playful games.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enableProactiveNudges}
                        onChange={(e) => setEnableProactiveNudges(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#D98218] shrink-0"
                      />
                      <span className="text-xs leading-relaxed text-[#433A31]">
                        <strong className="text-[#2C2620]">Gentle prompts when quiet:</strong> Playfully invites shy children with easy questions, animal sounds, or a cosy mini-story.
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enableVisualCards}
                        onChange={(e) => setEnableVisualCards(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#D98218] shrink-0"
                      />
                      <span className="text-xs leading-relaxed text-[#433A31]">
                        <strong className="text-[#2C2620]">Storybook picture cards:</strong> Flashes calm watercolor illustrations on screen that children can tap to play along.
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enableSchoolCheckIns}
                        onChange={(e) => setEnableSchoolCheckIns(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#D98218] shrink-0"
                      />
                      <span className="text-xs leading-relaxed text-[#433A31]">
                        <strong className="text-[#2C2620]">After-school learning chats:</strong> Playfully asks about letters, numbers, drawings, and friends during weekday afternoons.
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enableSundayChurch}
                        onChange={(e) => setEnableSundayChurch(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#D98218] shrink-0"
                      />
                      <span className="text-xs leading-relaxed text-[#433A31]">
                        <strong className="text-[#2C2620]">Sunday &amp; church engagement:</strong> Warmly engages on Sundays and whenever church, songs, or Bible stories come up.
                      </span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C5145] mb-1.5">
                      This Week’s School / Life Topics (optional)
                    </label>
                    <input
                      type="text"
                      maxLength={280}
                      value={currentSchoolTopics}
                      onChange={(e) => setCurrentSchoolTopics(e.target.value)}
                      placeholder="e.g. Learning shapes, counting to 10, farm animals, sharing at nursery"
                      className="w-full min-h-[44px] rounded-xl border border-[#DFD4C0] bg-[#FFFDF9] px-3.5 text-xs text-[#2C2620]"
                    />
                  </div>
                </div>

                {/* Parent-approved memory note */}
                <div>
                  <label className="block text-xs font-semibold text-[#5C5145] mb-1.5">
                    Optional Parent-Approved Note (used only when long-term memory is enabled)
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={parentApprovedMemory}
                    onChange={(e) => setParentApprovedMemory(e.target.value)}
                    placeholder="e.g. Loves elephants and just welcomed a baby brother."
                    className="w-full min-h-[46px] rounded-2xl border border-[#DFD4C0] bg-[#FAF6EE] px-4 text-sm text-[#2C2620]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingChild}
                  className="min-h-[50px] px-6 rounded-2xl bg-[#D98218] text-white text-sm font-semibold hover:bg-[#BE6F12] disabled:opacity-50"
                >
                  {savingChild ? 'Saving...' : editingChildId ? 'Save Changes' : 'Create Profile'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* 3. CONVERSATION HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#2C2620]">
                Conversation History
              </h2>
              <p className="mt-1 text-sm text-[#63584B]">
                Helpful summaries of recent conversations without raw audio recordings or clinical assessments.
              </p>
            </div>

            {data.sessions.length === 0 ? (
              <div className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-8 text-center space-y-3">
                <p className="font-display text-xl text-[#2C2620]">No conversations yet</p>
                <p className="text-sm text-[#6E6254]">
                  Start a voice session in Child Mode to see warm summaries and parent-child activity ideas here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {data.sessions.map((session) => (
                  <article
                    key={session.id}
                    className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A6D5E]">
                      <span>
                        <strong className="text-[#2C2620]">{session.childNickname}</strong> ·{' '}
                        {Math.max(1, Math.round(session.durationSeconds / 60))} min ·{' '}
                        {session.turnCount} turns
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tabular">
                          {new Date(session.startedAt).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDeleteSession(session.id)}
                          className="min-h-[36px] px-2.5 rounded-lg text-[#B8412C] hover:bg-[#FDF1EE] inline-flex items-center gap-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-[#2C2620]">
                      {session.summaryText || 'Conversation completed.'}
                    </p>

                    {(session.topicsExplored || session.positiveThemes) && (
                      <p className="text-xs text-[#63584B]">
                        {[session.topicsExplored, session.positiveThemes]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}

                    {session.suggestedActivity && (
                      <div className="rounded-2xl bg-[#FAF6EE] px-4 py-3 text-xs leading-relaxed text-[#433A31]">
                        <strong className="text-[#8C6126]">Parent-child idea: </strong>
                        {session.suggestedActivity}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. LEARNING THEMES & BIBLICAL STORIES */}
        {activeTab === 'library' && (
          <div className="space-y-8">
            <CurriculumMapSection ageBand={selectedChild ? getAgeBand(selectedChild.age) : '4-5'} />
            <GuidedJourneysSection ageBand={selectedChild ? getAgeBand(selectedChild.age) : '4-5'} />
            <LearningLibrarySection
              defaultAgeBand={selectedChild ? getAgeBand(selectedChild.age) : '4-5'}
              canLaunchStory={Boolean(selectedChild)}
              onLaunchStory={(storyId) => {
                if (selectedChild) {
                  onLaunchChildMode(selectedChild, storyId);
                }
              }}
            />
          </div>
        )}

        {/* 5. SESSION SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#2C2620]">
                Session Settings &amp; Controls
              </h2>
              <p className="mt-1 text-sm text-[#63584B]">
                Manage Child Mode guardrails, parent PIN lock, and parent summary notifications.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#2C2620]">
                  <Lock className="h-4 w-4 text-[#D98218]" />
                  <span>Parent Gate PIN</span>
                </div>
                <p className="text-xs leading-relaxed text-[#63584B]">
                  {data.parent.hasParentPin
                    ? 'A 4-digit Parent PIN is active. Returning from Child Mode requires entering your PIN.'
                    : 'A 4-digit PIN is required before a child can start a voice conversation.'}
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinDraft}
                    onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="New 4-digit PIN"
                    className="flex-1 min-h-[46px] rounded-2xl border border-[#DFD4C0] bg-[#FAF6EE] px-4 font-mono-tabular text-sm"
                  />
                  <button
                    type="button"
                    disabled={pinDraft.length !== 4 || savingSettings}
                    onClick={() => {
                      const nextPin = pinDraft;
                      setPinDraft('');
                      void handleUpdateParentSettings({ parentPin: nextPin }, 'Parent PIN saved securely.');
                    }}
                    className="min-h-[46px] px-4 rounded-2xl bg-[#2C2620] text-[#FAF6EE] text-xs font-semibold disabled:opacity-45"
                  >
                    Save PIN
                  </button>
                </div>

              </section>

              <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#2C2620]">
                  <Clock className="h-4 w-4 text-[#D98218]" />
                  <span>Family Timezone</span>
                </div>
                <p className="text-xs leading-relaxed text-[#63584B]">
                  Little Light uses this timezone on the server to enforce your child’s allowed conversation hours.
                </p>
                <input
                  type="text"
                  value={timezoneDraft}
                  onChange={(e) => setTimezoneDraft(e.target.value)}
                  placeholder="Africa/Lagos"
                  maxLength={64}
                  className="w-full min-h-[46px] rounded-2xl border border-[#DFD4C0] bg-[#FAF6EE] px-4 text-sm"
                />
                <button
                  type="button"
                  disabled={!timezoneDraft.trim() || savingSettings}
                  onClick={() => void handleUpdateParentSettings({ timezone: timezoneDraft.trim() }, 'Family timezone updated.')}
                  className="min-h-[44px] px-4 rounded-2xl bg-[#2C2620] text-[#FAF6EE] text-xs font-semibold disabled:opacity-45"
                >
                  Save Timezone
                </button>
                <p className="text-[11px] text-[#7A6D5E]">Use an IANA name, such as Africa/Lagos, Europe/London, or America/New_York.</p>
              </section>

              <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#2C2620]">
                  <Bell className="h-4 w-4 text-[#D98218]" />
                  <span>Parent Notifications</span>
                </div>
                <p className="text-xs leading-relaxed text-[#63584B]">
                  Receive gentle browser notifications when a child’s conversation summary is ready or session limits are reached.
                </p>
                <button
                  type="button"
                  onClick={() => void handleTogglePushNotifications()}
                  className={`min-h-[46px] px-4 rounded-2xl text-xs font-semibold border transition-colors ${
                    pushEnabled
                      ? 'bg-[#E3EFE6] border-[#4B7A5A] text-[#264D34]'
                      : 'bg-[#FAF6EE] border-[#DFD4C0] text-[#2C2620]'
                  }`}
                >
                  {pushEnabled ? 'Notifications Enabled — Tap to Pause' : 'Enable Parent Notifications'}
                </button>
              </section>
            </div>

            {selectedChild && (
              <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#2C2620]">
                    <Clock className="h-4 w-4 text-[#D98218]" />
                    <span>Active Limits for {selectedChild.nickname}</span>
                  </div>
                  <p className="text-xs text-[#63584B]">
                    Max {selectedChild.maxSessionMinutes} minutes per session · Allowed hours{' '}
                    {String(selectedChild.allowedStartHour).padStart(2, '0')}:00 to{' '}
                    {String(selectedChild.allowedEndHour).padStart(2, '0')}:00.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openEditChildForm(selectedChild)}
                  className="min-h-[44px] px-4 rounded-xl border border-[#DFD4C0] text-xs font-semibold text-[#2C2620] hover:bg-[#F3EBDC]"
                >
                  Adjust Hours &amp; Duration
                </button>
              </section>
            )}
          </div>
        )}

        {/* 6. SAFEGUARDING */}
        {activeTab === 'safeguarding' && (
          <SafeguardingSection events={data.safeguardingEvents} onRefresh={onRefresh} />
        )}

        {/* 7. PRIVACY & DATA RETENTION */}
        {activeTab === 'privacy' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#2C2620]">
                Privacy, Consent &amp; Data Controls
              </h2>
              <p className="mt-1 text-sm text-[#63584B]">
                Raw audio is never stored. You hold complete control over summary retention, optional memory, and immediate deletion.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-4">
                <h3 className="font-display text-lg font-semibold text-[#2C2620]">
                  Retention &amp; Memory Preferences
                </h3>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#5C5145]">
                    Summary retention period
                  </label>
                  <div className="flex gap-2">
                    {[7, 30, 90].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => {
                          setRetentionDays(days);
                          void handleUpdateParentSettings(
                            { dataRetentionDays: days },
                            `Summary retention updated to ${days} days.`,
                          );
                        }}
                        className={`flex-1 min-h-[42px] rounded-xl border text-xs font-semibold ${
                          retentionDays === days
                            ? 'bg-[#2C2620] text-[#FAF6EE] border-[#2C2620]'
                            : 'bg-[#FAF6EE] text-[#5C5145] border-[#DFD4C0]'
                        }`}
                      >
                        {days} days
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-start gap-3 pt-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={storeMemory}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setStoreMemory(next);
                      void handleUpdateParentSettings(
                        { storeLongTermMemory: next },
                        next
                          ? 'Parent-approved memory notes enabled for sessions.'
                          : 'Long-term memory notes disabled.',
                      );
                    }}
                    className="mt-0.5 h-5 w-5 accent-[#D98218]"
                  />
                  <span className="text-xs leading-relaxed text-[#433A31]">
                    Allow Little Light to reference the short parent-approved note saved on each child’s profile (off by default).
                  </span>
                </label>
              </section>

              <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-4">
                <h3 className="font-display text-lg font-semibold text-[#2C2620]">
                  Parental Consent Record
                </h3>
                {data.consent ? (
                  <div className="space-y-1.5 text-xs text-[#5C5145]">
                    <p>
                      <strong className="text-[#2C2620]">Signed by:</strong> {data.consent.parentFullName}
                    </p>
                    <p>
                      <strong className="text-[#2C2620]">Policy version:</strong> {data.consent.consentVersion}
                    </p>
                    <p className="font-mono-tabular">
                      <strong className="font-sans text-[#2C2620]">Date:</strong>{' '}
                      {new Date(data.consent.acceptedAt).toLocaleString()}
                    </p>
                  </div>
                ) : null}

                <div className="pt-3 border-t border-[#EFE7D7] space-y-2.5">
                  <p className="text-xs font-semibold text-[#2C2620]">Export Family Data</p>
                  <p className="text-xs leading-relaxed text-[#63584B]">
                    Download your parent settings, child profiles, consent history, conversation summaries, safeguarding records, voice usage, and retention audit history.
                  </p>
                  <button
                    type="button"
                    disabled={exportingData}
                    onClick={() => void handleExportData()}
                    className="min-h-[44px] px-4 rounded-xl border border-[#DFD4C0] bg-[#FAF6EE] text-xs font-semibold text-[#5C5145] disabled:opacity-45"
                  >
                    {exportingData ? 'Preparing Export…' : 'Download My Family Data'}
                  </button>
                </div>

                <div className="pt-3 border-t border-[#EFE7D7] space-y-2.5">
                  <p className="text-xs font-semibold text-[#8C3727]">Withdraw Parental Consent</p>
                  <p className="text-xs leading-relaxed text-[#63584B]">
                    Withdrawing consent immediately blocks new child sessions, closes active sessions, and deletes child profiles and conversation summaries. A limited 90-day voice-usage record (no audio or transcript) is retained for security and cost accounting. Safeguarding records may be retained separately where legally permitted; their final retention schedule must be published before production.
                  </p>
                  {!confirmConsentWithdrawal ? (
                    <button
                      type="button"
                      onClick={() => setConfirmConsentWithdrawal(true)}
                      className="min-h-[44px] px-4 rounded-xl border border-[#E7C6BD] bg-[#FDF1EE] text-xs font-semibold text-[#B8412C]"
                    >
                      Withdraw Consent &amp; Stop Child Sessions
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleWithdrawConsent()}
                        className="min-h-[44px] px-4 rounded-xl bg-[#B8412C] text-white text-xs font-semibold"
                      >
                        Confirm Withdrawal
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmConsentWithdrawal(false)}
                        className="min-h-[44px] px-4 rounded-xl border border-[#DFD4C0] text-xs font-semibold text-[#5C5145]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#EFE7D7] space-y-2.5">
                  <p className="text-xs font-semibold text-[#8C3727]">Delete Conversation History</p>
                  {!confirmPurge ? (
                    <button
                      type="button"
                      onClick={() => setConfirmPurge(true)}
                      className="min-h-[44px] px-4 rounded-xl border border-[#E7C6BD] bg-[#FDF1EE] text-xs font-semibold text-[#B8412C] hover:bg-[#F9E3DD]"
                    >
                      Delete All Conversation Summaries
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handlePurgeAllHistory()}
                        className="min-h-[44px] px-4 rounded-xl bg-[#B8412C] text-white text-xs font-semibold"
                      >
                        Confirm Permanent Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmPurge(false)}
                        className="min-h-[44px] px-4 rounded-xl border border-[#DFD4C0] text-xs font-semibold text-[#5C5145]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </div>

            <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold text-[#2C2620]">
                Privacy &amp; Deletion Audit Trail
              </h3>
              {data.retentionLogs.length === 0 ? (
                <p className="text-xs text-[#6E6254]">No privacy or deletion actions logged yet.</p>
              ) : (
                <div className="divide-y divide-[#EFE7D7]">
                  {data.retentionLogs.map((log) => (
                    <div key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[#433A31]">{log.targetDescription}</span>
                      <span className="font-mono-tabular text-[#7A6D5E]">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* 8. ACCOUNT SETTINGS */}
        {activeTab === 'account' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#2C2620]">
                Parent Account &amp; App Install
              </h2>
              <p className="mt-1 text-sm text-[#63584B]">
                Manage your authenticated parent account and install Little Light onto your Android or iOS home screen.
              </p>
            </div>

            <div className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-5">
              <div className="space-y-1">
                <p className="text-xs text-[#7A6D5E]">Authenticated Parent</p>
                <p className="font-display text-xl font-semibold text-[#2C2620]">
                  {data.parent.displayName || data.parent.email}
                </p>
                <p className="text-sm text-[#63584B]">{data.parent.email}</p>
              </div>

              <div className="pt-4 border-t border-[#EFE7D7] space-y-3">
                <p className="text-xs font-semibold text-[#B8412C]">Permanently Delete Parent Account</p>
                <p className="text-xs leading-relaxed text-[#63584B]">
                  This permanently deletes your parent account, child profiles, consent records, conversation summaries, safeguarding records, and voice-usage history. A minimal pseudonymous deletion receipt may be retained for up to 365 days. You must have signed in again within the last five minutes to confirm.
                </p>
                {!confirmAccountDeletion ? (
                  <button
                    type="button"
                    onClick={() => setConfirmAccountDeletion(true)}
                    className="min-h-[44px] px-4 rounded-xl border border-[#E7C6BD] bg-[#FDF1EE] text-xs font-semibold text-[#B8412C]"
                  >
                    Delete Parent Account &amp; Family Data
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={deletingAccount}
                      onClick={() => void handleDeleteAccount()}
                      className="min-h-[44px] px-4 rounded-xl bg-[#B8412C] text-white text-xs font-semibold disabled:opacity-45"
                    >
                      {deletingAccount ? 'Deleting…' : 'Confirm Permanent Deletion'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmAccountDeletion(false)}
                      className="min-h-[44px] px-4 rounded-xl border border-[#DFD4C0] text-xs font-semibold text-[#5C5145]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#EFE7D7] flex flex-wrap items-center gap-3">
                <PWAInstallButton />
                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-[44px] px-4 rounded-xl border border-[#DFD4C0] text-sm font-semibold text-[#5C5145] hover:bg-[#F3EBDC] inline-flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (4 destinations + More sheet) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-[#EAE1D0] pb-safe">
        <div className="grid grid-cols-4 h-16 items-center">
          {[
            { id: 'overview' as DashboardTab, label: 'Overview', icon: Home },
            { id: 'children' as DashboardTab, label: 'Children', icon: Users },
            { id: 'library' as DashboardTab, label: 'Stories', icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  onTabChange(tab.id);
                }}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 ${
                  active ? 'text-[#D98218]' : 'text-[#7A6D5E]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-medium">{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMoreOpen(true)}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-1 ${
              ['history', 'settings', 'safeguarding', 'privacy', 'account'].includes(activeTab)
                ? 'text-[#D98218]'
                : 'text-[#7A6D5E]'
            }`}
          >
            <Menu className="h-5 w-5" />
            <span className="text-[11px] font-medium">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile Bottom Sheet for Remaining Parent Sections */}
      {mobileMoreOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#2C2620]/45 backdrop-blur-sm flex items-end"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-[#FFFDF9] border-t border-[#E8DFCE] p-5 pb-safe space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-[#DDD2BF] mx-auto mb-3" />
            {NAV_ITEMS.filter((i) =>
              ['history', 'settings', 'safeguarding', 'privacy', 'account'].includes(i.id),
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileMoreOpen(false);
                  }}
                  className="w-full min-h-[48px] px-4 rounded-2xl flex items-center gap-3 text-sm font-medium text-[#2C2620] hover:bg-[#F4ECDC]"
                >
                  <Icon className="h-4 w-4 text-[#D98218]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

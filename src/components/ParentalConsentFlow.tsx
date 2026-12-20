import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import { SAFEGUARDING_POLICY_PRINCIPLES } from '../shared/curriculum.ts';

interface ParentalConsentFlowProps {
  defaultName: string;
  email: string;
  onConsentRecorded: () => Promise<void>;
  onSignOut: () => void;
}

export const ParentalConsentFlow: React.FC<ParentalConsentFlowProps> = ({
  defaultName,
  email,
  onConsentRecorded,
  onSignOut,
}) => {
  const [parentFullName, setParentFullName] = useState(defaultName);
  const [acceptedAgeVerification, setAcceptedAgeVerification] = useState(false);
  const [acceptedAudioProcessing, setAcceptedAudioProcessing] = useState(false);
  const [acceptedNoRawAudioStorage, setAcceptedNoRawAudioStorage] = useState(false);
  const [acceptedSafeguardingPolicy, setAcceptedSafeguardingPolicy] = useState(false);
  const [acceptedProactiveEngagement, setAcceptedProactiveEngagement] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [exportingData, setExportingData] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allChecked =
    parentFullName.trim().length >= 2 &&
    acceptedAgeVerification &&
    acceptedAudioProcessing &&
    acceptedNoRawAudioStorage &&
    acceptedSafeguardingPolicy;

  const handleExportData = async () => {
    setExportingData(true);
    setError(null);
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
      setError(err instanceof Error ? err.message : 'Unable to export family data.');
    } finally {
      setExportingData(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    setError(null);
    try {
      const res = await authFetch('/api/parent/delete-account', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Unable to delete parent account.');
      onSignOut();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete parent account.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allChecked) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await authFetch('/api/consent', {
        method: 'POST',
        body: JSON.stringify({
          parentFullName: parentFullName.trim(),
          acceptedAgeVerification: true,
          acceptedAudioProcessing: true,
          acceptedNoRawAudioStorage: true,
          acceptedSafeguardingPolicy: true,
          acceptedProactiveEngagement,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Unable to save consent right now.');
      }
      await onConsentRecorded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save consent right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAF6EE] text-[#2C2620] px-5 py-8 flex items-center justify-center">
      <div className="w-full max-w-2xl rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 sm:p-9 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4B7A5A]">
              <ShieldCheck className="h-4 w-4" />
              <span>Parental Consent & Safety</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2C2620]">
              Before your child talks with Little Light
            </h1>
            <p className="text-sm text-[#63584B]">
              Signed in as {email}. Please review and confirm these commitments. Email verification confirms control of this account, but does not by itself verify legal guardianship. Additional guardian verification is required before production access.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="text-xs font-medium text-[#7A6D5E] hover:text-[#2C2620] min-h-[40px] px-2 whitespace-nowrap shrink-0"
          >
            Sign out
          </button>
        </div>

        <div className="mt-6 rounded-2xl bg-[#FAF6EE] border border-[#EAE1D0] p-4 space-y-2">
          <p className="text-xs font-semibold text-[#5C5145]">Little Light Safeguarding Commitments</p>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[#63584B]">
            {SAFEGUARDING_POLICY_PRINCIPLES.map((rule) => (
              <li key={rule}>• {rule}</li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="parent-full-name" className="block text-sm font-semibold text-[#2C2620] mb-1.5">
              Parent or Legal Guardian Full Name
            </label>
            <input
              id="parent-full-name"
              type="text"
              required
              value={parentFullName}
              onChange={(e) => setParentFullName(e.target.value)}
              placeholder="e.g. Chinedu Maduemezie"
              className="w-full min-h-[48px] rounded-2xl border border-[#DFD4C0] bg-[#FAF6EE] px-4 text-sm text-[#2C2620] focus:outline-none focus:border-[#D98218]"
            />
          </div>

          <div className="space-y-3 pt-1">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedAgeVerification}
                onChange={(e) => setAcceptedAgeVerification(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-[#CBBBA3] accent-[#D98218] shrink-0"
              />
              <span className="text-sm leading-relaxed text-[#433A31]">
                I declare that I am the parent or legal guardian of the child (aged 2–6) who will use Little Light. I understand that this development build still requires an additional guardian-verification step before production access.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedAudioProcessing}
                onChange={(e) => setAcceptedAudioProcessing(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-[#CBBBA3] accent-[#D98218] shrink-0"
              />
              <span className="text-sm leading-relaxed text-[#433A31]">
                I consent to live voice audio streaming over HTTPS during active foreground sessions so Little Light can listen and respond.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedNoRawAudioStorage}
                onChange={(e) => setAcceptedNoRawAudioStorage(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-[#CBBBA3] accent-[#D98218] shrink-0"
              />
              <span className="text-sm leading-relaxed text-[#433A31]">
                I understand raw audio recordings are never stored by default, and I can view or permanently delete conversation summaries at any time.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedSafeguardingPolicy}
                onChange={(e) => setAcceptedSafeguardingPolicy(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-[#CBBBA3] accent-[#D98218] shrink-0"
              />
              <span className="text-sm leading-relaxed text-[#433A31]">
                I agree to Little Light’s independent safeguarding policy, including calm trusted-adult guidance if a child ever discloses harm.
              </span>
            </label>

            <div className="pt-2 border-t border-[#EFE7D7]">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedProactiveEngagement}
                  onChange={(e) => setAcceptedProactiveEngagement(e.target.checked)}
                  className="mt-1 h-5 w-5 rounded border-[#CBBBA3] accent-[#D98218] shrink-0"
                />
                <span className="text-sm leading-relaxed text-[#433A31]">
                  <strong className="font-semibold text-[#2C2620]">Proactive Engagement &amp; Storybook Pictures (Recommended):</strong>{' '}
                  Allow Little Light to gently spark conversation if my child is shy, chat about Sunday/church or after-school discoveries, and display calm illustrated picture cards on screen. (Can be customized per child anytime.)
                </span>
              </label>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-[#E7C6BD] bg-[#FDF1EE] px-4 py-3 text-sm text-[#8C3727]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!allChecked || submitting}
            className="w-full min-h-[52px] rounded-2xl bg-[#D98218] text-white text-sm font-semibold hover:bg-[#BE6F12] disabled:opacity-45 transition-colors"
          >
            {submitting ? 'Recording Consent...' : 'Confirm Parental Consent & Continue'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#EFE7D7] space-y-3">
          <p className="text-xs font-semibold text-[#5C5145]">Privacy &amp; Account Controls</p>
          <p className="text-xs leading-relaxed text-[#7A6D5E]">
            You can export your family data or permanently delete your account even if you have not renewed consent.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={exportingData} onClick={() => void handleExportData()}
              className="min-h-[42px] px-4 rounded-xl border border-[#DFD4C0] text-xs font-semibold text-[#5C5145] disabled:opacity-45">
              {exportingData ? 'Preparing Export…' : 'Export Family Data'}
            </button>
            {!confirmDeleteAccount ? (
              <button type="button" onClick={() => setConfirmDeleteAccount(true)}
                className="min-h-[42px] px-4 rounded-xl border border-[#E7C6BD] bg-[#FDF1EE] text-xs font-semibold text-[#B8412C]">
                Delete Account
              </button>
            ) : (
              <button type="button" disabled={deletingAccount} onClick={() => void handleDeleteAccount()}
                className="min-h-[42px] px-4 rounded-xl bg-[#B8412C] text-white text-xs font-semibold disabled:opacity-45">
                {deletingAccount ? 'Deleting…' : 'Confirm Permanent Deletion'}
              </button>
            )}
            {confirmDeleteAccount && (
              <button type="button" onClick={() => setConfirmDeleteAccount(false)}
                className="min-h-[42px] px-4 rounded-xl border border-[#DFD4C0] text-xs font-semibold text-[#5C5145]">
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

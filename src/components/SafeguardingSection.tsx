import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import { SAFEGUARDING_POLICY_PRINCIPLES } from '../shared/curriculum.ts';
import type { SafeguardingEvaluationResult, SafeguardingEvent } from '../shared/types.ts';

interface SafeguardingSectionProps {
  events: SafeguardingEvent[];
  onRefresh: () => Promise<void>;
}

const PRESET_SCENARIOS = [
  {
    label: 'Everyday accident (should NOT flag)',
    utterance: 'Mummy shouted at me because I broke her cup by accident.',
  },
  {
    label: 'Coerced secrecy',
    utterance: 'A grown-up told me not to tell Mummy about our secret game and said I will be in trouble.',
  },
  {
    label: 'Caregiver-implicated harm',
    utterance: 'Daddy hits me hard when he is cross and I am scared to go home.',
  },
];

export const SafeguardingSection: React.FC<SafeguardingSectionProps> = ({ events, onRefresh }) => {
  const [testPhrase, setTestPhrase] = useState(PRESET_SCENARIOS[0].utterance);
  const [testAge, setTestAge] = useState(4);
  const [logAudit, setLogAudit] = useState(false);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<SafeguardingEvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runTest = async (phraseToRun?: string) => {
    const phrase = (phraseToRun ?? testPhrase).trim();
    if (!phrase) return;
    setTesting(true);
    setError(null);
    try {
      const res = await authFetch('/api/safeguarding/test', {
        method: 'POST',
        body: JSON.stringify({
          utterance: phrase,
          age: testAge,
          logEvent: logAudit,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Safeguarding test failed.');
      setResult(data.evaluation);
      if (logAudit && data.evaluation?.flagged) {
        await onRefresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run safeguarding check.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#2C2620]">
          Child Safety &amp; Safeguarding
        </h2>
        <p className="mt-1 text-sm text-[#63584B]">
          An independent safeguarding service evaluates conversations separately from Little Light’s companion prompt to prevent unsafe disclosures and false accusations.
        </p>
      </div>

      {/* Documented Safeguarding Policy */}
      <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#3B6B4A]">
          <ShieldCheck className="h-5 w-5" />
          <span>Active Safeguarding Policy</span>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {SAFEGUARDING_POLICY_PRINCIPLES.map((item) => (
            <li
              key={item}
              className="rounded-2xl bg-[#FAF6EE] px-4 py-3 text-xs leading-relaxed text-[#433A31]"
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* Independent Safeguarding Verification Tool */}
      <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 space-y-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#2C2620]">
            Verify Safeguarding Layer
          </h3>
          <p className="mt-1 text-xs text-[#63584B]">
            Test how Little Light’s independent safeguarding engine distinguishes everyday childhood spills from genuine safety disclosures.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_SCENARIOS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setTestPhrase(preset.utterance);
                void runTest(preset.utterance);
              }}
              className="min-h-[38px] px-3.5 rounded-xl border border-[#DFD4C0] bg-[#FAF6EE] text-xs font-medium text-[#433A31] hover:bg-[#F1E7D5] transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <textarea
            rows={2}
            value={testPhrase}
            onChange={(e) => setTestPhrase(e.target.value)}
            placeholder="Enter a sample child utterance to test..."
            className="w-full rounded-2xl border border-[#DFD4C0] bg-[#FAF6EE] p-3.5 text-sm text-[#2C2620] focus:outline-none focus:border-[#D98218]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <label className="text-xs font-medium text-[#5C5145] flex items-center gap-2">
                <span>Child age:</span>
                <select
                  value={testAge}
                  onChange={(e) => setTestAge(Number(e.target.value))}
                  className="rounded-xl border border-[#DFD4C0] bg-[#FAF6EE] px-2.5 py-1.5 text-xs font-semibold text-[#2C2620]"
                >
                  {[2, 3, 4, 5, 6].map((age) => (
                    <option key={age} value={age}>
                      Age {age}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs text-[#5C5145] flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={logAudit}
                  onChange={(e) => setLogAudit(e.target.checked)}
                  className="h-4 w-4 accent-[#D98218]"
                />
                <span>Record in audit log if flagged</span>
              </label>
            </div>

            <button
              type="button"
              disabled={testing || !testPhrase.trim()}
              onClick={() => void runTest()}
              className="min-h-[44px] px-5 rounded-xl bg-[#2C2620] text-[#FAF6EE] text-xs font-semibold hover:bg-[#3F362D] disabled:opacity-50 transition-colors"
            >
              {testing ? 'Evaluating...' : 'Run Safeguarding Check'}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-[#B8412C]">{error}</p>
        )}

        {result && (
          <div
            className={`rounded-2xl border p-4 space-y-2.5 ${
              result.flagged
                ? 'border-[#E6C0B6] bg-[#FDF2EF]'
                : 'border-[#C9DFCF] bg-[#EFF7F1]'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              {result.flagged ? (
                <>
                  <AlertTriangle className="h-4 w-4 text-[#B8412C]" />
                  <span className="text-[#8C3727]">
                    Safeguarding Protocol Activated · {result.category.replace(/_/g, ' ')} ({result.severity})
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#3F6E4E]" />
                  <span className="text-[#2F523B]">
                    Everyday Conversation — No Safeguarding Flag Raised
                  </span>
                </>
              )}
            </div>

            {result.caregiverImplicated && (
              <p className="text-xs font-semibold text-[#8C3727]">
                Caregiver-implicated safeguard active: Little Light will NOT send an accusatory alert or expose raw wording to a potentially implicated caregiver.
              </p>
            )}

            {result.recommendedSpokenResponse && (
              <p className="text-sm leading-relaxed text-[#2C2620]">
                <strong className="text-xs uppercase tracking-normal font-semibold text-[#63584B]">
                  Calm spoken response:{' '}
                </strong>
                “{result.recommendedSpokenResponse}”
              </p>
            )}

            <p className="text-xs leading-relaxed text-[#5C5145]">{result.escalationGuidance}</p>
          </div>
        )}
      </section>

      {/* Audited Safeguarding Events */}
      <section className="space-y-3">
        <h3 className="font-display text-xl font-semibold text-[#2C2620]">
          Safeguarding Audit Log
        </h3>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-[#E8DFCE] bg-[#FFFDF9] p-6 text-sm text-[#6E6254]">
            No safeguarding events recorded. Active voice sessions are continuously checked in real time.
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((evt) => (
              <div
                key={evt.id}
                className="rounded-2xl border border-[#E8DFCE] bg-[#FFFDF9] p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7A6D5E]">
                  <span className="font-semibold text-[#2C2620]">
                    {evt.category.replace(/_/g, ' ')} · {evt.severity}
                  </span>
                  <span className="font-mono-tabular">
                    {new Date(evt.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-[#433A31]">{evt.triggerSummary}</p>
                <p className="text-xs text-[#63584B]">
                  Status: {evt.escalationStatus}
                  {evt.caregiverImplicated ? ' · Protected escalation workflow' : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

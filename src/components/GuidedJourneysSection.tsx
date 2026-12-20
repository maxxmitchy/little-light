import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Clock3, PauseCircle, Sparkles } from 'lucide-react';
import { listGuidedLearningJourneys } from '../shared/guidedLearningJourneys.ts';
import type { AgeBand } from '../shared/types.ts';

interface GuidedJourneysSectionProps {
  ageBand: AgeBand;
}

export const GuidedJourneysSection: React.FC<GuidedJourneysSectionProps> = ({ ageBand }) => {
  const journeys = listGuidedLearningJourneys();
  const [expandedId, setExpandedId] = useState<string | null>(journeys[0]?.id ?? null);

  return (
    <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-5 sm:p-6 space-y-4">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#8C6126]">
          <Sparkles className="h-4 w-4" /> Guided learning
        </div>
        <h2 className="mt-2 font-display text-2xl font-semibold text-[#2C2620]">Little learning journeys</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#63584B]">
          Short, parent-led sessions that combine several activities into one gentle learning experience. Each segment has a natural stopping point—children never need to finish a whole journey at once.
        </p>
      </div>
      <div className="space-y-3">
        {journeys.map((journey) => {
          const expanded = expandedId === journey.id;
          return (
            <article key={journey.id} className="rounded-2xl border border-[#EAE1D0] overflow-hidden">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpandedId(expanded ? null : journey.id)}
                className="w-full min-h-[72px] p-4 flex items-center justify-between gap-3 text-left hover:bg-[#FBF7EF]"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#2C2620]">{journey.title}</span>
                  <span className="mt-1 block text-xs text-[#766A5C]">{journey.subtitle}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#8C6126]"><Clock3 className="h-3 w-3" /> {journey.durationMinutes} minutes · {journey.segments.length} short activities</span>
                </span>
                {expanded ? <ChevronUp className="h-4 w-4 shrink-0 text-[#8A7B68]" /> : <ChevronDown className="h-4 w-4 shrink-0 text-[#8A7B68]" />}
              </button>
              {expanded && (
                <div className="border-t border-[#EFE7D7] p-4 space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {journey.pillars.map((pillar) => <span key={pillar} className="rounded-full bg-[#F3EBDC] px-2.5 py-1 text-[10px] font-medium text-[#6A5944]">{pillar}</span>)}
                  </div>
                  <p className="text-sm leading-relaxed text-[#5C5145]">{journey.ageAdaptations[ageBand]}</p>
                  <ol className="space-y-3">
                    {journey.segments.map((segment, index) => (
                      <li key={segment.id} className="rounded-xl bg-[#FAF6EE] p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#2C2620]">{index + 1}. {segment.title}</span>
                          <span className="shrink-0 text-[10px] text-[#766A5C]">{segment.durationMinutes} min</span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#63584B]"><strong>Parent cue:</strong> {segment.parentCue}</p>
                        <p className="text-xs leading-relaxed text-[#63584B]"><strong>Ask or invite:</strong> {segment.childPrompt}</p>
                        <p className="flex items-start gap-1.5 text-xs leading-relaxed text-[#47704F]"><PauseCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" /><span><strong>Natural stopping point:</strong> {segment.naturalStop}</span></p>
                      </li>
                    ))}
                  </ol>
                  <p className="rounded-xl border border-[#D9E6D8] bg-[#F5FAF4] p-3 text-xs leading-relaxed text-[#47704F]">{journey.parentNote}</p>
                  <p className="text-[11px] text-[#766A5C]">Activities are available as deterministic content. AI can add narration or conversation, but is not required to complete the learning journey.</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

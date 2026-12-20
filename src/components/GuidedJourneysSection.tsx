import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Clock3, PauseCircle, Sparkles } from 'lucide-react';
import { listGuidedLearningJourneys } from '../shared/guidedLearningJourneys.ts';
import type { AgeBand } from '../shared/types.ts';

interface GuidedJourneysSectionProps { ageBand: AgeBand; }

const JOURNEY_ART: Record<string, { emoji: string; colour: string; steps: string[] }> = {
  'listen-imagine-tell': { emoji: '📚', colour: 'bg-[#F8EBD7]', steps: ['👂', '💭', '🗣️'] },
  'our-little-market': { emoji: '🧺', colour: 'bg-[#F6E9D8]', steps: ['🍎', '🎨', '🔢'] },
  'feelings-friendship': { emoji: '💛', colour: 'bg-[#F7E6E8]', steps: ['🙂', '🫶', '🤝'] },
  'little-nature-detectives': { emoji: '🌿', colour: 'bg-[#E7F0E4]', steps: ['🔍', '🍃', '🦋'] },
  'rhythm-numbers-thankfulness': { emoji: '🥁', colour: 'bg-[#E8ECF8]', steps: ['🎵', '🔢', '🙏'] },
};

export const GuidedJourneysSection: React.FC<GuidedJourneysSectionProps> = ({ ageBand }) => {
  const journeys = listGuidedLearningJourneys();
  const [expandedId, setExpandedId] = useState<string | null>(journeys[0]?.id ?? null);
  const [showParentDetails, setShowParentDetails] = useState<Record<string, boolean>>({});
  return (
    <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-5 sm:p-6 space-y-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#8C6126]"><Sparkles className="h-4 w-4" /> Guided learning</div>
      <div className="flex items-center gap-3">
        <div className="h-14 w-14 rounded-2xl bg-[#F3EBDC] flex items-center justify-center text-3xl" aria-hidden="true">🗺️</div>
        <div><h2 className="font-display text-2xl font-semibold text-[#2C2620]">Little learning journeys</h2><p className="text-xs text-[#63584B]">Pick a picture. Explore together.</p></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {journeys.map((journey) => {
          const expanded = expandedId === journey.id;
          const art = JOURNEY_ART[journey.id] ?? { emoji: '🌟', colour: 'bg-[#F3EBDC]', steps: ['👀', '🤲', '✨'] };
          const showDetails = Boolean(showParentDetails[journey.id]);
          return (
            <article key={journey.id} className="rounded-2xl border border-[#EAE1D0] overflow-hidden bg-white">
              <button type="button" aria-expanded={expanded} onClick={() => setExpandedId(expanded ? null : journey.id)} className="w-full p-4 flex items-center gap-3 text-left hover:bg-[#FBF7EF]">
                <span className={`h-16 w-16 shrink-0 rounded-2xl ${art.colour} flex items-center justify-center text-4xl`} aria-hidden="true">{art.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#2C2620]">{journey.title}</span>
                  <span className="mt-1 block text-xs text-[#766A5C]">{journey.subtitle}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#8C6126]"><Clock3 className="h-3 w-3" /> {journey.durationMinutes} min · {journey.segments.length} activities</span>
                </span>
                {expanded ? <ChevronUp className="h-4 w-4 shrink-0 text-[#8A7B68]" /> : <ChevronDown className="h-4 w-4 shrink-0 text-[#8A7B68]" />}
              </button>
              {expanded && (
                <div className="border-t border-[#EFE7D7] p-4 space-y-4">
                  <div className="flex flex-wrap gap-1.5">{journey.pillars.map((pillar) => <span key={pillar} className="rounded-full bg-[#F3EBDC] px-2.5 py-1 text-[10px] font-medium text-[#6A5944]">{pillar}</span>)}</div>
                  <p className="text-xs text-[#63584B]">{journey.ageAdaptations[ageBand]}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {journey.segments.map((segment, index) => (
                      <div key={segment.id} className="rounded-xl bg-[#FAF6EE] p-3 text-center min-h-[100px]">
                        <span className="text-3xl" aria-hidden="true">{art.steps[index % art.steps.length]}</span>
                        <p className="mt-2 text-[11px] font-semibold text-[#2C2620]">{segment.title}</p>
                        <p className="mt-1 text-[10px] text-[#766A5C]">{segment.durationMinutes} min</p>
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={() => setShowParentDetails((prev) => ({ ...prev, [journey.id]: !prev[journey.id] }))} aria-expanded={showDetails} className="w-full min-h-[42px] rounded-xl bg-[#F5FAF4] px-3 flex items-center justify-between text-xs font-semibold text-[#47704F]">
                    <span>Parent prompts & activity steps</span>{showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {showDetails && <ol className="space-y-3">
                    {journey.segments.map((segment, index) => (
                      <li key={segment.id} className="rounded-xl bg-[#FAF6EE] p-3 space-y-2">
                        <p className="text-xs font-semibold text-[#2C2620]">{index + 1}. {segment.title}</p>
                        <p className="text-xs leading-relaxed text-[#63584B]"><strong>Say:</strong> {segment.parentCue}</p>
                        <p className="text-xs leading-relaxed text-[#63584B]"><strong>Invite:</strong> {segment.childPrompt}</p>
                        <p className="flex items-start gap-1.5 text-xs leading-relaxed text-[#47704F]"><PauseCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" /><span><strong>Pause here:</strong> {segment.naturalStop}</span></p>
                      </li>
                    ))}
                    <p className="rounded-xl border border-[#D9E6D8] bg-[#F5FAF4] p-3 text-xs leading-relaxed text-[#47704F]">{journey.parentNote}</p>
                  </ol>}
                  <p className="text-[10px] text-[#766A5C]">Stop whenever your child is ready. AI is not needed.</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

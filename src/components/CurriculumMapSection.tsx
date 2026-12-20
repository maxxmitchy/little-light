import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Sparkles } from 'lucide-react';
import { listCurriculumPillars, type CurriculumPillar } from '../shared/curriculumMap.ts';
import type { AgeBand } from '../shared/types.ts';

interface CurriculumMapSectionProps {
  ageBand: AgeBand;
}

export const CurriculumMapSection: React.FC<CurriculumMapSectionProps> = ({ ageBand }) => {
  const pillars = useMemo(() => listCurriculumPillars(), []);
  const [expandedPillars, setExpandedPillars] = useState<string[]>(['early-literacy', 'early-numeracy', 'social-emotional']);
  const skillsCount = pillars.reduce((total, pillar) => total + pillar.skills.length, 0);
  const linkedCount = pillars.reduce((total, pillar) => total + pillar.skills.filter((skill) => skill.activityIds.length > 0).length, 0);

  const togglePillar = (id: string) => {
    setExpandedPillars((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  return (
    <section className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#8C6126]">
            <Compass className="h-4 w-4" /> Learning programme
          </div>
          <h2 className="mt-2 font-display text-2xl font-semibold text-[#2C2620]">What your child is learning</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#63584B]">
            A broad early-childhood programme with clear skills, age-appropriate expectations and practical activities. Little Light’s AI is an extra companion—not the curriculum itself.
          </p>
        </div>
        <div className="shrink-0 rounded-xl bg-[#F5FAF4] px-3 py-2 text-xs text-[#47704F]">
          <strong>{pillars.length} learning areas</strong><br />
          {skillsCount} mapped skills
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="rounded-xl bg-[#FAF6EE] p-3">
          <p className="text-lg font-semibold text-[#2C2620]">{pillars.length}</p>
          <p className="text-xs text-[#63584B]">Learning pillars</p>
        </div>
        <div className="rounded-xl bg-[#FAF6EE] p-3">
          <p className="text-lg font-semibold text-[#2C2620]">{skillsCount}</p>
          <p className="text-xs text-[#63584B]">Defined skills</p>
        </div>
        <div className="rounded-xl bg-[#FAF6EE] p-3">
          <p className="text-lg font-semibold text-[#2C2620]">{linkedCount}</p>
          <p className="text-xs text-[#63584B]">Skills with activities</p>
        </div>
      </div>

      <div className="space-y-2">
        {pillars.map((pillar) => {
          const expanded = expandedPillars.includes(pillar.id);
          return (
            <article key={pillar.id} className="rounded-2xl border border-[#EAE1D0] overflow-hidden">
              <button
                type="button"
                onClick={() => togglePillar(pillar.id)}
                aria-expanded={expanded}
                className="w-full min-h-[64px] flex items-center justify-between gap-3 p-4 text-left hover:bg-[#FBF7EF]"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#2C2620]">{pillar.title}</span>
                  <span className="mt-0.5 block text-xs text-[#766A5C]">{pillar.skills.length} skills{pillar.familyOptional ? ' · Family-selected' : ''}</span>
                </span>
                {expanded ? <ChevronUp className="h-4 w-4 shrink-0 text-[#8A7B68]" /> : <ChevronDown className="h-4 w-4 shrink-0 text-[#8A7B68]" />}
              </button>
              {expanded && (
                <div className="border-t border-[#EFE7D7] p-4 space-y-4">
                  <p className="text-sm leading-relaxed text-[#63584B]">{pillar.description}</p>
                  {pillar.familyOptional && (
                    <p className="rounded-xl bg-[#FDF4E4] p-3 text-xs leading-relaxed text-[#79551F]">
                      This pathway is optional and parent-controlled. It is never required to use the wider learning programme.
                    </p>
                  )}
                  <div className="space-y-3">
                    {pillar.skills.map((skill) => (
                      <div key={skill.id} className="rounded-xl bg-[#FAF6EE] p-3 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-[#2C2620]">{skill.title}</h3>
                          {skill.activityIds.length > 0 && (
                            <span className="rounded-full bg-[#E7F1E8] px-2 py-0.5 text-[10px] font-semibold text-[#47704F]">Activity available</span>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-[#5C5145]">{skill.objective}</p>
                        <div>
                          <p className="text-[11px] font-semibold text-[#8C6126]">Age {ageBand === '6' ? '6' : ageBand} expectation</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#63584B]">{skill.ageExpectations[ageBand]}</p>
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold text-[#47704F]">What a parent can notice</p>
                          <ul className="mt-1 list-disc pl-4 space-y-0.5">
                            {skill.observableEvidence.map((evidence) => <li key={evidence} className="text-xs text-[#63584B]">{evidence}</li>)}
                          </ul>
                        </div>
                        {skill.prerequisites.length > 0 && (
                          <p className="text-[11px] text-[#766A5C]">Builds on: {skill.prerequisites.join(', ').replaceAll('-', ' ')}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
      <p className="flex items-start gap-2 text-xs leading-relaxed text-[#766A5C]">
        <Sparkles className="h-4 w-4 shrink-0 text-[#D98218]" />
        These are learning opportunities, not diagnostic milestones. Children develop at different rates; progress should be encouraging, flexible and free from comparison.
      </p>
    </section>
  );
};

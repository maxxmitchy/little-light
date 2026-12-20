import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Heart, Lightbulb, ShieldCheck } from 'lucide-react';
import type { DailyDiscovery } from '../shared/dailyDiscovery.ts';
import { getAgeBand } from '../shared/types.ts';

interface DailyDiscoverySectionProps {
  discovery: DailyDiscovery;
  childNickname: string;
  childAge: number;
  onExplore: () => void;
}

const WEATHER = [
  { id: 'sunny', emoji: '☀️', feeling: 'Happy', colour: 'bg-[#FFF2C8]', text: 'text-[#8B641B]', description: 'Bright and warm' },
  { id: 'rainy', emoji: '🌧️', feeling: 'Sad', colour: 'bg-[#E5F0FA]', text: 'text-[#416987]', description: 'Rainy and soft' },
  { id: 'cloudy', emoji: '☁️', feeling: 'Unsure', colour: 'bg-[#ECECF0]', text: 'text-[#626477]', description: 'A little cloudy' },
  { id: 'stormy', emoji: '⛈️', feeling: 'Angry', colour: 'bg-[#E9E2F4]', text: 'text-[#68517F]', description: 'Big stormy feelings' },
];

const STEP_ART = ['🧺', '👀', '🤲', '🔎', '🎉', '💛'];

export const DailyDiscoverySection: React.FC<DailyDiscoverySectionProps> = ({
  discovery,
  childNickname,
  childAge,
  onExplore,
}) => {
  const [showParentGuide, setShowParentGuide] = useState(false);
  const ageBand = getAgeBand(childAge);
  const isFeelingsWeather = discovery.id === 'feelings-weather';

  return (
    <section className="overflow-hidden rounded-3xl border border-[#D9E6D8] bg-[#F5FAF4]">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6 pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#47704F]">Today's Little Discovery</p>
          <p className="mt-1 text-xs text-[#627565]">Look, play and learn together</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#47704F]">
          <Clock className="h-3.5 w-3.5" /> {discovery.durationMinutes} min
        </span>
      </div>

      <div className="px-5 sm:px-6 pb-5 space-y-5">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#2C2620]">{discovery.title}</h2>
          <p className="mt-1 text-xs font-medium text-[#47704F]">{discovery.pillar} · {discovery.skill}</p>
        </div>

        {isFeelingsWeather ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" aria-label="Four feelings weather pictures">
            {WEATHER.map((item) => (
              <div key={item.id} className={`rounded-2xl ${item.colour} p-3 sm:p-4 text-center min-h-[142px] flex flex-col items-center justify-center`}>
                <span className="text-5xl sm:text-6xl leading-none" role="img" aria-label={item.description}>{item.emoji}</span>
                <span className={`mt-3 text-sm font-bold ${item.text}`}>{item.feeling}</span>
                <span className={`mt-0.5 text-[10px] ${item.text} opacity-80`}>{item.description}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white/90 p-4 flex items-center gap-3">
            <span className="text-4xl" aria-hidden="true">🌱</span>
            <div>
              <p className="text-xs font-bold text-[#47704F]">Today we are practising</p>
              <p className="mt-1 text-sm text-[#2C2620]">{discovery.outcome}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/90 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-[#8A6A35]">Get ready</p>
            <p className="mt-1 text-sm text-[#433A31]">{discovery.materials.join(' ')}</p>
          </div>
          <div className="rounded-2xl bg-white/90 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-[#47704F]">Say together</p>
            <p className="mt-1 text-sm leading-relaxed text-[#2C2620]">{discovery.childIntro}</p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-bold text-[#2C2620]">Let's do it together</h3>
            <span className="text-[10px] text-[#718071]">{discovery.steps.length} little steps</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {discovery.steps.map((step, index) => (
              <article key={index} className="rounded-2xl bg-white/90 p-3 sm:p-4 min-h-[132px]">
                <div className="flex items-center justify-between">
                  <span className="text-3xl" aria-hidden="true">{isFeelingsWeather ? ['🌤️', '🙂', '🫶', '👆', '💬', '💛'][index] : STEP_ART[index % STEP_ART.length]}</span>
                  <span className="h-6 w-6 rounded-full bg-[#E7F0E5] text-[#47704F] text-xs font-bold flex items-center justify-center">{index + 1}</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#4D5D4F]">{step}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#E9F2E7] p-4 flex gap-3 items-start">
          <Heart className="h-5 w-5 shrink-0 text-[#47704F] mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#315D3C]">A little reminder</p>
            <p className="mt-1 text-xs leading-relaxed text-[#49634D]">{isFeelingsWeather ? 'Every feeling is okay. Your child can point, choose more than one, choose none or stop.' : 'Follow your child’s lead. Watching, pointing or taking a break are all ways to join in.'}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white/90 overflow-hidden">
          <button type="button" onClick={() => setShowParentGuide((value) => !value)} aria-expanded={showParentGuide}
            className="w-full min-h-[48px] px-4 flex items-center justify-between gap-3 text-left">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-[#47704F]"><Lightbulb className="h-4 w-4" /> Parent guide & safety</span>
            {showParentGuide ? <ChevronUp className="h-4 w-4 text-[#718071]" /> : <ChevronDown className="h-4 w-4 text-[#718071]" />}
          </button>
          {showParentGuide && (
            <div className="border-t border-[#E8EFE5] p-4 space-y-3">
              <p className="text-xs leading-relaxed text-[#4D5D4F]">{discovery.parentGuide}</p>
              <p className="text-xs leading-relaxed text-[#8A5B32] inline-flex items-start gap-2"><ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />{discovery.safetyNote}</p>
              <div className="rounded-xl bg-[#F5FAF4] p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#47704F]">For {childNickname}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#4D5D4F]">{discovery.ageAdaptations[ageBand]}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#47704F] mb-2">Words you can use</p>
                <div className="space-y-2">
                  {discovery.parentScript.map((line, index) => (
                    <p key={index} className="rounded-xl bg-[#F7F5EF] px-3 py-2 text-xs leading-relaxed text-[#4D5D4F]">{line}</p>
                  ))}
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#4D5D4F]"><strong>Try saying:</strong> {discovery.example}</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-[#627565]">No test. No perfect answer. Stop whenever your child is ready.</p>
          <button type="button" onClick={onExplore} className="min-h-[42px] px-4 rounded-xl bg-[#47704F] text-white text-xs font-semibold hover:bg-[#385A3F]">Explore more</button>
        </div>
      </div>
    </section>
  );
};

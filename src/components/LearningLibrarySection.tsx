import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, HeartHandshake, Play } from 'lucide-react';
import { BIBLICAL_STORIES, CHARACTER_MODULES, type BiblicalStory } from '../shared/curriculum.ts';
import type { AgeBand } from '../shared/types.ts';
import { getCharacterLearningGuide, getStoryLearningGuide } from '../shared/learningGuides.ts';

interface LearningLibrarySectionProps {
  defaultAgeBand: AgeBand;
  canLaunchStory: boolean;
  onLaunchStory: (storyId: string) => void;
}

const STORY_FALLBACK_BG: Record<BiblicalStory['accentTone'], string> = {
  amber: 'bg-[#F8ECD3] text-[#8F5914]',
  sky: 'bg-[#E2EFF7] text-[#2A5E82]',
  sage: 'bg-[#E3EFE6] text-[#366445]',
  ochre: 'bg-[#F3E6D3] text-[#855423]',
};

export const LearningLibrarySection: React.FC<LearningLibrarySectionProps> = ({
  defaultAgeBand,
  canLaunchStory,
  onLaunchStory,
}) => {
  const [view, setView] = useState<'stories' | 'modules'>('stories');
  const [ageBand, setAgeBand] = useState<AgeBand>(defaultAgeBand);
  const [expandedStoryId, setExpandedStoryId] = useState<string | null>(BIBLICAL_STORIES[0].id);
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(CHARACTER_MODULES[0].id);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [storyGuideOpen, setStoryGuideOpen] = useState<Record<string, boolean>>({});
  const [moduleGuideOpen, setModuleGuideOpen] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#2C2620]">
            Learning Themes &amp; Biblical Stories
          </h2>
          <p className="mt-1 text-sm text-[#63584B]">
            Little Light adapts vocabulary and storytelling naturally across ages 2–3, 4–5, and 6—never forcing lessons, always using gentle warmth.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#EFE7D7] p-1">
            <button
              type="button"
              onClick={() => setView('stories')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                view === 'stories' ? 'bg-[#FFFDF9] text-[#2C2620] shadow-xs' : 'text-[#63584B] hover:text-[#2C2620]'
              }`}
            >
              Biblical Stories ({BIBLICAL_STORIES.length})
            </button>
            <button
              type="button"
              onClick={() => setView('modules')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                view === 'modules' ? 'bg-[#FFFDF9] text-[#2C2620] shadow-xs' : 'text-[#63584B] hover:text-[#2C2620]'
              }`}
            >
              Character Modules ({CHARACTER_MODULES.length})
            </button>
          </div>
        </div>
      </div>

      {/* Age Band Preview Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#7A6D5E] mr-1">Preview age level:</span>
        {(['2-3', '4-5', '6'] as AgeBand[]).map((band) => (
          <button
            key={band}
            type="button"
            onClick={() => setAgeBand(band)}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
              ageBand === band
                ? 'bg-[#2C2620] text-[#FAF6EE] border-[#2C2620]'
                : 'bg-[#FFFDF9] text-[#5C5145] border-[#E4D9C5] hover:bg-[#F3EBDC]'
            }`}
          >
            {band === '6' ? 'Age 6' : `Ages ${band}`}
          </button>
        ))}
      </div>

      {view === 'stories' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {BIBLICAL_STORIES.map((story) => {
            const expanded = expandedStoryId === story.id;
            const showImage = Boolean(story.illustrationUrl) && !failedImages[story.id];
            const learningGuide = getStoryLearningGuide(story.id);
            return (
              <article
                key={story.id}
                className="rounded-3xl border border-[#E8DFCE] bg-[#FFFDF9] overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5ECD9] relative">
                  {showImage ? (
                    <img
                      src={story.illustrationUrl!}
                      alt={`Storybook watercolor illustration for ${story.title}`}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [story.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex flex-col items-center justify-center p-6 text-center ${STORY_FALLBACK_BG[story.accentTone]}`}
                    >
                      <BookOpen className="h-9 w-9 mb-3 opacity-80" />
                      <p className="font-display text-2xl font-semibold">{story.title}</p>
                      <p className="mt-1 text-xs opacity-80">{story.scriptureInspiration}</p>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs text-[#7A6D5E]">
                      {story.virtueTag} · {story.scriptureInspiration}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#2C2620]">
                      {story.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#5C5145]">{story.shortSummary}</p>
                  </div>

                  {expanded && (
                    <div className="pt-3 border-t border-[#EFE7D7] space-y-3 text-sm text-[#433A31]">
                      <div className="grid grid-cols-3 gap-2">
                        <div className="rounded-xl bg-[#F8ECD3] p-3 text-center"><span className="text-2xl">👀</span><p className="mt-1 text-[10px] font-semibold text-[#8F5914]">Look</p></div>
                        <div className="rounded-xl bg-[#E2EFF7] p-3 text-center"><span className="text-2xl">📖</span><p className="mt-1 text-[10px] font-semibold text-[#2A5E82]">Listen</p></div>
                        <div className="rounded-xl bg-[#E3EFE6] p-3 text-center"><span className="text-2xl">💬</span><p className="mt-1 text-[10px] font-semibold text-[#366445]">Talk together</p></div>
                      </div>
                      <button type="button" onClick={() => setStoryGuideOpen((prev) => ({ ...prev, [story.id]: !prev[story.id] }))} aria-expanded={Boolean(storyGuideOpen[story.id])} className="w-full min-h-[42px] rounded-xl bg-[#F5FAF4] px-3 flex items-center justify-between text-xs font-semibold text-[#47704F]">
                        <span>Story narration & parent guide</span>{storyGuideOpen[story.id] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                      {storyGuideOpen[story.id] && <>
                      <div>
                        <p className="text-xs font-semibold text-[#8C6126] mb-1">
                          Story narration ({ageBand === '6' ? 'Age 6' : `Ages ${ageBand}`})
                        </p>
                        <p className="leading-relaxed">{story.narratives[ageBand]}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#4B7A5A] mb-1">Everyday life application</p>
                        <p className="leading-relaxed">{story.everydayApplication}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#3E7BA6] mb-1">Interactive questions</p>
                        <ul className="space-y-1 text-xs leading-relaxed text-[#5C5145]">
                          {story.interactiveQuestions.map((q) => (
                            <li key={q}>• {q}</li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-xs italic text-[#7A6D5E]">{story.concludingMessage}</p>
                      {learningGuide && (
                        <div className="rounded-2xl bg-[#F5FAF4] border border-[#D9E6D8] p-4 space-y-3">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wide text-[#47704F]">Try this together</p>
                            <p className="mt-1 text-sm leading-relaxed">{learningGuide.childIntroduction}</p>
                          </div>
                          <p className="text-xs text-[#627565]"><strong>Get ready:</strong> {learningGuide.parentPreparation}</p>
                          <div>
                            <p className="text-xs font-semibold text-[#2C2620] mb-1">What you can say</p>
                            <ul className="list-disc pl-5 space-y-1">
                              {learningGuide.parentWords.map((line) => <li key={line} className="text-xs leading-relaxed">{line}</li>)}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-[#2C2620] mb-1">After the story</p>
                            <ol className="list-decimal pl-5 space-y-1">
                              {learningGuide.steps.map((step, index) => <li key={index} className="text-xs leading-relaxed">{step}</li>)}
                            </ol>
                          </div>
                          <p className="text-xs leading-relaxed"><strong>Example:</strong> {learningGuide.example}</p>
                          <p className="text-xs leading-relaxed"><strong>For this age:</strong> {learningGuide.ageAdaptations[ageBand]}</p>
                          <p className="text-xs leading-relaxed text-[#47704F]"><strong>What your child practises:</strong> {learningGuide.learningOutcome}</p>
                          <p className="text-xs leading-relaxed text-[#8A5B32]"><strong>Safety:</strong> {learningGuide.safetyNote}</p>
                        </div>
                      )}
                      </>}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setExpandedStoryId(expanded ? null : story.id)}
                      className="min-h-[42px] px-3 rounded-xl text-xs font-semibold text-[#5C5145] hover:bg-[#F3EBDC] inline-flex items-center gap-1.5"
                    >
                      <span>{expanded ? 'Hide details' : 'Preview story'}</span>
                      {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>

                    {canLaunchStory && (
                      <button
                        type="button"
                        onClick={() => onLaunchStory(story.id)}
                        className="min-h-[42px] px-4 rounded-xl bg-[#D98218] text-white text-xs font-semibold hover:bg-[#BE6F12] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Tell This Story</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CHARACTER_MODULES.map((mod) => {
            const expanded = expandedModuleId === mod.id;
            const adaptation = mod.ageAdaptations[ageBand];
            const learningGuide = getCharacterLearningGuide(mod.id);
            return (
              <div
                key={mod.id}
                className="rounded-2xl border border-[#E8DFCE] bg-[#FFFDF9] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs text-[#7A6D5E]">{mod.virtue}</p>
                    <h3 className="font-display text-lg font-semibold text-[#2C2620]">{mod.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedModuleId(expanded ? null : mod.id)}
                    className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#6E6254] hover:bg-[#F4ECDC]"
                    aria-label={expanded ? `Collapse ${mod.title}` : `Expand ${mod.title}`}
                  >
                    {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                </div>

                <p className="text-sm leading-relaxed text-[#5C5145]">{mod.shortDescription}</p>

                {expanded && (
                  <div className="pt-3 border-t border-[#EFE7D7] space-y-2.5 text-xs leading-relaxed text-[#4B4138]">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-xl bg-[#F8ECD3] p-2 text-center"><span className="text-2xl">🌱</span><p className="mt-1 text-[10px] font-semibold">Learn</p></div>
                      <div className="rounded-xl bg-[#E2EFF7] p-2 text-center"><span className="text-2xl">🧩</span><p className="mt-1 text-[10px] font-semibold">Practise</p></div>
                      <div className="rounded-xl bg-[#E3EFE6] p-2 text-center"><span className="text-2xl">💛</span><p className="mt-1 text-[10px] font-semibold">Grow</p></div>
                    </div>
                    <button type="button" onClick={() => setModuleGuideOpen((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))} aria-expanded={Boolean(moduleGuideOpen[mod.id])} className="w-full min-h-[40px] rounded-xl bg-[#F5FAF4] px-3 flex items-center justify-between text-xs font-semibold text-[#47704F]">
                      <span>Parent guide & activity</span>{moduleGuideOpen[mod.id] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                    {moduleGuideOpen[mod.id] && <>
                    <div>
                      <span className="font-semibold text-[#2C2620]">Learning goal: </span>
                      {mod.learningObjective}
                    </div>
                    <div>
                      <span className="font-semibold text-[#8C6126]">Story seed: </span>
                      {adaptation.storySeed}
                    </div>
                    <div>
                      <span className="font-semibold text-[#4B7A5A]">Everyday example: </span>
                      {adaptation.everydayExample}
                    </div>
                    <div className="rounded-xl bg-[#FAF6EE] p-3 flex items-start gap-2">
                      <HeartHandshake className="h-4 w-4 text-[#D98218] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#2C2620]">Conversation prompt:</strong> {adaptation.suggestedConversation}
                      </span>
                    </div>
                    {learningGuide && (
                      <div className="rounded-xl bg-[#F5FAF4] border border-[#D9E6D8] p-4 space-y-2.5">
                        <p className="text-xs font-bold uppercase tracking-wide text-[#47704F]">Try it in everyday life</p>
                        <p>{learningGuide.childIntroduction}</p>
                        <p><strong>Get ready:</strong> {learningGuide.parentPreparation}</p>
                        <ul className="list-disc pl-5 space-y-1">
                          {learningGuide.parentWords.map((line) => <li key={line}>{line}</li>)}
                        </ul>
                        <ol className="list-decimal pl-5 space-y-1">
                          {learningGuide.steps.map((step, index) => <li key={index}>{step}</li>)}
                        </ol>
                        <p><strong>Example:</strong> {learningGuide.example}</p>
                        <p><strong>For this age:</strong> {learningGuide.ageAdaptations[ageBand]}</p>
                        <p className="text-[#47704F]"><strong>What your child practises:</strong> {learningGuide.learningOutcome}</p>
                        <p className="text-[#8A5B32]"><strong>Safety:</strong> {learningGuide.safetyNote}</p>
                      </div>
                    )}
                    </>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

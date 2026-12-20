import assert from 'node:assert/strict';
import test from 'node:test';
import { BIBLICAL_STORIES, CHARACTER_MODULES } from '../../src/shared/curriculum.ts';
import {
  CHARACTER_LEARNING_GUIDES,
  STORY_LEARNING_GUIDES,
  getCharacterLearningGuide,
  getStoryLearningGuide,
} from '../../src/shared/learningGuides.ts';

function assertCompleteGuide(id: string, guide: (typeof STORY_LEARNING_GUIDES)[string]) {
  assert.ok(guide.parentPreparation.trim().length >= 15, `${id}: parent preparation missing`);
  assert.ok(guide.childIntroduction.trim().length >= 20, `${id}: child introduction missing`);
  assert.ok(guide.parentWords.length >= 2, `${id}: parent words missing`);
  assert.ok(guide.steps.length >= 4, `${id}: actionable steps missing`);
  assert.ok(guide.example.trim().length >= 20, `${id}: example missing`);
  assert.ok(guide.learningOutcome.trim().length >= 20, `${id}: learning outcome missing`);
  assert.ok(guide.safetyNote.trim().length >= 20, `${id}: safety note missing`);
  for (const age of ['2-3', '4-5', '6'] as const) {
    assert.ok(guide.ageAdaptations[age].trim().length >= 20, `${id}: age adaptation ${age} missing`);
  }
}

test('every published Bible story has a complete parent-led learning guide', () => {
  assert.equal(BIBLICAL_STORIES.length, 8);
  assert.equal(Object.keys(STORY_LEARNING_GUIDES).length, BIBLICAL_STORIES.length);
  for (const story of BIBLICAL_STORIES) {
    const guide = getStoryLearningGuide(story.id);
    assert.ok(guide, `Missing guide for story ${story.id}`);
    assertCompleteGuide(story.id, guide!);
  }
});

test('every character module has a practical age-adapted parent guide', () => {
  assert.equal(CHARACTER_MODULES.length, 18);
  assert.equal(Object.keys(CHARACTER_LEARNING_GUIDES).length, CHARACTER_MODULES.length);
  for (const module of CHARACTER_MODULES) {
    const guide = getCharacterLearningGuide(module.id);
    assert.ok(guide, `Missing guide for character module ${module.id}`);
    assertCompleteGuide(module.id, guide!);
  }
});

test('safety guidance protects boundaries and does not teach unquestioning obedience', () => {
  const allGuides = [...Object.values(STORY_LEARNING_GUIDES), ...Object.values(CHARACTER_LEARNING_GUIDES)];
  const safetyText = allGuides.map((guide) => guide.safetyNote.toLowerCase()).join(' ');
  assert.match(safetyText, /boundar|unsafe|trusted adult|trusted grown-up|consent|safety/);
  assert.match(safetyText, /never|do not|must not/);
  assert.ok(allGuides.some((guide) => /say no|no to touch|body belong|bodily autonomy/.test(guide.safetyNote.toLowerCase())));
});

test('learning guide lookups do not return a fallback for unknown content', () => {
  assert.equal(getStoryLearningGuide('not-a-story'), undefined);
  assert.equal(getCharacterLearningGuide('not-a-module'), undefined);
});

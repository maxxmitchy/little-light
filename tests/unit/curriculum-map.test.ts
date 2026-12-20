import assert from 'node:assert/strict';
import test from 'node:test';
import { listDailyDiscoveries } from '../../src/shared/dailyDiscovery.ts';
import { getCurriculumPillar, listCurriculumPillars, listCurriculumSkills } from '../../src/shared/curriculumMap.ts';

test('curriculum map covers the ten learning pillars', () => {
  const pillars = listCurriculumPillars();
  assert.equal(pillars.length, 10);
  assert.deepEqual(pillars.map((pillar) => pillar.id), [
    'early-literacy', 'early-numeracy', 'science-discovery', 'language-communication',
    'social-emotional', 'creativity', 'life-skills', 'faith-values', 'nigerian-culture', 'movement-play',
  ]);
});

test('every curriculum skill has age-specific expectations and observable evidence', () => {
  const skills = listCurriculumSkills();
  assert.ok(skills.length >= 20);
  for (const skill of skills) {
    assert.ok(skill.title.trim().length >= 4, `${skill.id} needs a title`);
    assert.ok(skill.objective.trim().length >= 20, `${skill.id} needs an objective`);
    assert.ok(skill.observableEvidence.length >= 2, `${skill.id} needs observable evidence`);
    for (const band of ['2-3', '4-5', '6'] as const) {
      assert.ok(skill.ageExpectations[band].trim().length >= 20, `${skill.id} needs age ${band} expectations`);
    }
  }
});

test('curriculum identifiers are unique and prerequisites resolve', () => {
  const skills = listCurriculumSkills();
  const ids = skills.map((skill) => skill.id);
  assert.equal(new Set(ids).size, ids.length);
  const known = new Set(ids);
  for (const skill of skills) {
    for (const prerequisite of skill.prerequisites) {
      assert.ok(known.has(prerequisite), `${skill.id} has unknown prerequisite ${prerequisite}`);
      assert.notEqual(skill.id, prerequisite);
    }
  }
});

test('every linked activity exists in the deterministic Daily Discovery library', () => {
  const activityIds = new Set(listDailyDiscoveries().map((activity) => activity.id));
  for (const skill of listCurriculumSkills()) {
    for (const activityId of skill.activityIds) {
      assert.ok(activityIds.has(activityId), `${skill.id} links to missing activity ${activityId}`);
    }
  }
});

test('all ten deterministic Daily Discovery activities are represented in the curriculum map', () => {
  const mappedIds = new Set(listCurriculumSkills().flatMap((skill) => skill.activityIds));
  for (const activity of listDailyDiscoveries()) {
    assert.ok(mappedIds.has(activity.id), `Unmapped Daily Discovery activity: ${activity.id}`);
  }
});

test('faith and values remains a clearly family-optional pathway', () => {
  const faith = getCurriculumPillar('faith-values');
  assert.ok(faith);
  assert.equal(faith!.familyOptional, true);
  assert.equal(getCurriculumPillar('early-literacy')!.familyOptional, undefined);
});

test('curriculum getters return copies so consumers cannot mutate source definitions', () => {
  const first = listCurriculumPillars();
  first[0].skills[0].activityIds.push('mutated');
  first[0].skills[0].ageExpectations['2-3'] = 'mutated';
  const second = listCurriculumPillars();
  assert.equal(second[0].skills[0].activityIds.includes('mutated'), false);
  assert.notEqual(second[0].skills[0].ageExpectations['2-3'], 'mutated');
});

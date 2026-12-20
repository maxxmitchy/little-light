import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getDailyDiscovery,
  getDailyDiscoveryAgeBand,
  listDailyDiscoveries,
} from '../../src/shared/dailyDiscovery.ts';

test('daily discovery selection is stable for a calendar date and changes the following day', () => {
  const date = new Date(2026, 11, 20, 12);
  const first = getDailyDiscovery(date);
  const repeat = getDailyDiscovery(new Date(2026, 11, 20, 8));
  const next = getDailyDiscovery(new Date(2026, 11, 21, 8));

  assert.equal(first.id, repeat.id);
  assert.notEqual(first.id, next.id);
});

test('daily discovery offers meaningful age-specific guidance for every supported age band', () => {
  const activities = listDailyDiscoveries();
  for (const activity of activities) {
    for (const band of ['2-3', '4-5', '6'] as const) {
      assert.ok(
        activity.ageAdaptations[band].trim().length >= 35,
        `${activity.id} needs actionable guidance for age band ${band}`,
      );
    }
  }
  assert.equal(getDailyDiscoveryAgeBand(2), '2-3');
  assert.equal(getDailyDiscoveryAgeBand(4), '4-5');
  assert.equal(getDailyDiscoveryAgeBand(6), '6');
});

test('every activity is a parent-led mini lesson with concrete instructions', () => {
  const activities = listDailyDiscoveries();
  assert.equal(activities.length, 10);

  for (const activity of activities) {
    assert.ok(activity.title.trim().length >= 8, `${activity.id} needs a clear title`);
    assert.ok(activity.childIntro.trim().length >= 35, `${activity.id} needs a child-friendly introduction`);
    assert.ok(activity.parentScript.length >= 3, `${activity.id} needs words the parent can use`);
    assert.ok(activity.steps.length >= 4, `${activity.id} needs at least four actionable steps`);
    assert.ok(activity.example.trim().length >= 35, `${activity.id} needs a concrete example`);
    assert.ok(activity.outcome.trim().length >= 35, `${activity.id} needs a clear learning outcome`);
    assert.ok(activity.materials.length > 0, `${activity.id} must state what is needed`);
    assert.ok(activity.parentGuide.trim().length >= 35, `${activity.id} needs useful parent guidance`);
    assert.ok(activity.safetyNote.trim().length >= 35, `${activity.id} needs a specific safety note`);
    assert.ok(activity.durationMinutes > 0);
  }
});

test('activities avoid the vague prompt that triggered the content rewrite', () => {
  const activities = listDailyDiscoveries();
  const vaguePhrases = [
    'ask what made the feeling appear',
    'choose a safe next step',
    'follow your child\'s interest',
  ];

  for (const activity of activities) {
    const searchable = [
      activity.title,
      activity.childIntro,
      ...activity.parentScript,
      ...activity.steps,
      activity.example,
      ...Object.values(activity.ageAdaptations),
      activity.outcome,
    ].join(' ').toLowerCase();

    for (const phrase of vaguePhrases) {
      assert.equal(searchable.includes(phrase), false, `${activity.id} contains vague wording: ${phrase}`);
    }
  }
});

test('activity list returns deep-enough copies rather than exposing mutable source arrays', () => {
  const first = listDailyDiscoveries();
  first[0].materials.push('mutated');
  first[0].parentScript.push('mutated');
  first[0].steps.push('mutated');
  const second = listDailyDiscoveries();
  assert.equal(second[0].materials.includes('mutated'), false);
  assert.equal(second[0].parentScript.includes('mutated'), false);
  assert.equal(second[0].steps.includes('mutated'), false);
});

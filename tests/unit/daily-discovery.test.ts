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

test('daily discovery offers age-appropriate guidance for every supported age band', () => {
  const discovery = getDailyDiscovery(new Date(2026, 11, 20));
  for (const band of ['2-3', '4-5', '6'] as const) {
    assert.ok(discovery.ageAdaptations[band].length > 10);
  }
  assert.equal(getDailyDiscoveryAgeBand(2), '2-3');
  assert.equal(getDailyDiscoveryAgeBand(4), '4-5');
  assert.equal(getDailyDiscoveryAgeBand(6), '6');
});

test('activity library has useful parent guidance and safety notes', () => {
  const activities = listDailyDiscoveries();
  assert.ok(activities.length >= 10);
  for (const activity of activities) {
    assert.ok(activity.title.length > 0);
    assert.ok(activity.parentGuide.length > 0);
    assert.ok(activity.safetyNote.length > 0);
    assert.ok(activity.durationMinutes > 0);
  }
});

test('activity list returns copies rather than exposing mutable source arrays', () => {
  const first = listDailyDiscoveries();
  first[0].materials.push('mutated');
  const second = listDailyDiscoveries();
  assert.equal(second[0].materials.includes('mutated'), false);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { listDailyDiscoveries } from '../../src/shared/dailyDiscovery.ts';
import { getGuidedLearningJourney, listGuidedLearningJourneys } from '../../src/shared/guidedLearningJourneys.ts';

test('guided journeys are short, age-adapted and have natural stopping points', () => {
  const journeys = listGuidedLearningJourneys();
  assert.equal(journeys.length, 5);
  for (const journey of journeys) {
    assert.ok(journey.durationMinutes >= 10 && journey.durationMinutes <= 15, `${journey.id} must fit a 10–15 minute window`);
    assert.ok(journey.segments.length >= 2, `${journey.id} needs multiple segments`);
    assert.ok(journey.parentNote.trim().length >= 20);
    for (const age of ['2-3', '4-5', '6'] as const) {
      assert.ok(journey.ageAdaptations[age].trim().length >= 30, `${journey.id} needs age ${age} adaptation`);
    }
    const segmentMinutes = journey.segments.reduce((total, segment) => total + segment.durationMinutes, 0);
    assert.equal(segmentMinutes, journey.durationMinutes, `${journey.id} segment times must add up to journey duration`);
    for (const segment of journey.segments) {
      assert.ok(segment.title.trim().length >= 4);
      assert.ok(segment.parentCue.trim().length >= 20);
      assert.ok(segment.childPrompt.trim().length >= 15);
      assert.ok(segment.naturalStop.trim().length >= 20);
    }
  }
});

test('every journey segment references a real deterministic learning activity', () => {
  const activityIds = new Set(listDailyDiscoveries().map((activity) => activity.id));
  for (const journey of listGuidedLearningJourneys()) {
    for (const segment of journey.segments) {
      assert.ok(activityIds.has(segment.activityId), `${journey.id} references missing activity ${segment.activityId}`);
    }
  }
});

test('journey lookup returns no fallback for unknown journeys', () => {
  assert.equal(getGuidedLearningJourney('unknown-journey'), undefined);
});

test('journey data is copied before being returned', () => {
  const first = listGuidedLearningJourneys();
  first[0].segments[0].title = 'mutated';
  first[0].pillars.push('mutated');
  const second = listGuidedLearningJourneys();
  assert.notEqual(second[0].segments[0].title, 'mutated');
  assert.equal(second[0].pillars.includes('mutated'), false);
});

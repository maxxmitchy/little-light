import assert from 'node:assert/strict';
import test from 'node:test';
import { classifierUnavailableResult } from '../../src/server/safeguardingResult.ts';

test('safeguarding classifier failure is never interpreted as safe', () => {
  const result = classifierUnavailableResult();
  assert.equal(result.flagged, true);
  assert.equal(result.severity, 'critical');
  assert.equal(result.category, 'classifier_unavailable');
  assert.equal(result.caregiverImplicated, false);
  assert.ok(result.recommendedSpokenResponse.length > 0);
});

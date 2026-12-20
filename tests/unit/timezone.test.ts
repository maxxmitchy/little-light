import assert from 'node:assert/strict';
import test from 'node:test';
import { getMomentInTimeZone, isWithinAllowedHours } from '../../src/server/timezone.ts';

test('family-local clock uses Africa/Lagos rather than the host timezone', () => {
  const moment = getMomentInTimeZone('Africa/Lagos', new Date('2026-12-20T12:00:00.000Z'));
  assert.deepEqual(moment, { dayOfWeek: 0, hour: 13 });
});

test('family-local clock supports international timezones', () => {
  const moment = getMomentInTimeZone('Europe/London', new Date('2026-12-20T12:00:00.000Z'));
  assert.deepEqual(moment, { dayOfWeek: 0, hour: 12 });
});

test('invalid IANA timezone names are rejected', () => {
  assert.throws(() => getMomentInTimeZone('Not/A_Timezone', new Date()));
});

test('allowed-hours policy supports normal and overnight windows', () => {
  assert.equal(isWithinAllowedHours(7, 7, 20), true);
  assert.equal(isWithinAllowedHours(19, 7, 20), true);
  assert.equal(isWithinAllowedHours(20, 7, 20), false);
  assert.equal(isWithinAllowedHours(23, 22, 6), true);
  assert.equal(isWithinAllowedHours(5, 22, 6), true);
  assert.equal(isWithinAllowedHours(6, 22, 6), false);
  assert.equal(isWithinAllowedHours(12, 22, 6), false);
  assert.equal(isWithinAllowedHours(24, 7, 20), false);
});

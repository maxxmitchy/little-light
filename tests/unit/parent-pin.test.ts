import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPin, verifyPin } from '../../src/db/repository.ts';

test('a missing parent PIN never verifies', () => {
  assert.equal(verifyPin('0000', null), false);
  assert.equal(verifyPin('', null), false);
});

test('a configured parent PIN verifies only against its salted hash', () => {
  const hash = hashPin('4826');
  assert.equal(verifyPin('4826', hash), true);
  assert.equal(verifyPin('4827', hash), false);
});

test('PIN verification rejects malformed input and malformed hashes', () => {
  const hash = hashPin('4826');
  assert.equal(verifyPin('482', hash), false);
  assert.equal(verifyPin('48260', hash), false);
  assert.equal(verifyPin('abcd', hash), false);
  assert.equal(verifyPin('4826', 'not-a-valid-hash'), false);
});

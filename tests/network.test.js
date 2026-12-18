import test from 'node:test';
import assert from 'node:assert/strict';
import { assertOnline } from '../src/lib/network.js';

test('offline writes are rejected before reaching Firestore', () => {
  assert.throws(() => assertOnline(false), { code: 'offline' });
});

test('online writes can proceed', () => {
  assert.doesNotThrow(() => assertOnline(true));
});

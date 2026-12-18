import test from 'node:test';
import assert from 'node:assert/strict';
import { validateNote, normalizeNote, filterNotes, formatDate } from '../src/lib/notes.js';

test('required fields and category are validated', () => {
  assert.deepEqual(Object.keys(validateNote({ title: ' ', content: '', category: '' })), ['title', 'content', 'category']);
  assert.deepEqual(validateNote({ title: '상태', content: 'useState', category: 'React' }), {});
});
test('length limits are validated', () => {
  assert.ok(validateNote({ title: 'a'.repeat(81), content: 'b'.repeat(5001), category: 'CSS' }).title);
  assert.ok(validateNote({ title: 'a', content: 'b'.repeat(5001), category: 'CSS' }).content);
});
test('normalization trims text', () => {
  assert.deepEqual(normalizeNote({ title: ' A ', content: ' B ', category: 'CSS' }), { title: 'A', content: 'B', category: 'CSS' });
});
test('search and category work together', () => {
  const notes = [{ title: 'React state', content: 'hooks', category: 'React' }, { title: 'CSS', content: 'state', category: 'CSS' }];
  assert.equal(filterNotes(notes, 'STATE', '전체').length, 2);
  assert.equal(filterNotes(notes, 'state', 'CSS').length, 1);
  assert.equal(filterNotes(notes, 'missing', '전체').length, 0);
});
test('pending timestamp is safe', () => assert.equal(formatDate(null), '저장 중'));

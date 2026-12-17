const test = require('node:test');
const assert = require('node:assert/strict');
const { isValidRoomName, normalizeUsername, normalizeChatMessage } = require('../lib/validation');

test('room names accept safe letters, digits, underscores and hyphens', () => {
  assert.equal(isValidRoomName('chess-room_12'), true);
  assert.equal(isValidRoomName('ab'), false);
  assert.equal(isValidRoomName('room name'), false);
  assert.equal(isValidRoomName('__proto__'), true);
  assert.equal(isValidRoomName('../etc/passwd'), false);
});

test('usernames are trimmed, normalized and bounded', () => {
  assert.equal(normalizeUsername('  Ali   Naqvi '), 'Ali Naqvi');
  assert.equal(normalizeUsername('<script>alert(1)</script>'), null);
  assert.equal(normalizeUsername('A'), null);
  assert.equal(normalizeUsername('x'.repeat(25)), null);
  assert.equal(normalizeUsername(null), null);
});

test('chat messages are trimmed and limited to 500 characters', () => {
  assert.equal(normalizeChatMessage('  hello  '), 'hello');
  assert.equal(normalizeChatMessage('   '), null);
  assert.equal(normalizeChatMessage('x'.repeat(501)), null);
  assert.equal(normalizeChatMessage({ text: 'hello' }), null);
});

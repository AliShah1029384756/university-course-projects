const ROOM_NAME_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
const USERNAME_PATTERN = /^[\p{L}\p{N} _.-]+$/u;

function isValidRoomName(value) {
  return typeof value === 'string' && ROOM_NAME_PATTERN.test(value);
}

function normalizeUsername(value) {
  if (typeof value !== 'string') return null;
  const username = value.trim().replace(/\s+/g, ' ');
  if (username.length < 2 || username.length > 24 || !USERNAME_PATTERN.test(username)) return null;
  return username;
}

function normalizeChatMessage(value) {
  if (typeof value !== 'string') return null;
  const message = value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!message || message.length > 500) return null;
  return message;
}

module.exports = { isValidRoomName, normalizeUsername, normalizeChatMessage };

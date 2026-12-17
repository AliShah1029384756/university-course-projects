const test = require('node:test');
const { after } = require('node:test');
const assert = require('node:assert/strict');
const { server, io } = require('../app');
const { io: createClient } = require('socket.io-client');

let baseUrl;
const clients = [];

after(async () => {
  clients.forEach(client => client.disconnect());
  if (server.listening) await new Promise(resolve => io.close(resolve));
});

function waitFor(socket, event, timeout = 2500) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(event, handler);
      reject(new Error('Timed out waiting for ' + event));
    }, timeout);
    const handler = (...args) => {
      clearTimeout(timer);
      resolve(args);
    };
    socket.once(event, handler);
  });
}

async function connectClient() {
  const client = createClient(baseUrl, { transports: ['websocket'], reconnection: false, timeout: 2500 });
  clients.push(client);
  await waitFor(client, 'connect');
  return client;
}

test('room membership protects chat and spectator promotion keeps identity', async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  baseUrl = 'http://127.0.0.1:' + server.address().port;

  const alice = await connectClient();
  const bob = await connectClient();
  const outsider = await connectClient();

  const aliceJoined = waitFor(alice, 'roomJoined');
  alice.emit('createRoom', { roomName: 'integration-room', username: 'Alice' });
  const [aliceRoom] = await aliceJoined;
  assert.equal(aliceRoom.role, 'w');

  const bobJoined = waitFor(bob, 'roomJoined');
  bob.emit('joinRoom', { roomName: 'integration-room', username: 'Bob' });
  const [bobRoom] = await bobJoined;
  assert.equal(bobRoom.role, 'b');

  let outsiderChatReceived = false;
  const outsiderMessage = () => { outsiderChatReceived = true; };
  alice.on('chatMessage', outsiderMessage);
  outsider.emit('sendMessage', { roomName: 'integration-room', username: 'Imposter', message: 'unauthorized' });
  await new Promise(resolve => setTimeout(resolve, 120));
  assert.equal(outsiderChatReceived, false);
  alice.off('chatMessage', outsiderMessage);

  const validMessage = waitFor(alice, 'chatMessage');
  bob.emit('sendMessage', { roomName: 'integration-room', username: 'Imposter', message: 'Hello room' });
  const [chat] = await validMessage;
  assert.equal(chat.username, 'Bob');
  assert.equal(chat.role, 'Black');
  assert.equal(chat.message, 'Hello room');

  const spectator = await connectClient();
  const spectatorJoined = waitFor(spectator, 'roomJoined');
  spectator.emit('joinRoom', { roomName: 'integration-room', username: 'Casey' });
  const [spectatorRoom] = await spectatorJoined;
  assert.equal(spectatorRoom.role, 'spectator');

  const seatOffer = waitFor(spectator, 'spectatorAvailable');
  bob.disconnect();
  const [offeredRoom] = await seatOffer;
  assert.equal(offeredRoom, 'integration-room');

  const promoted = waitFor(spectator, 'PlayerRole');
  spectator.emit('spectatorResponse', true, 'integration-room');
  const [newRole] = await promoted;
  assert.equal(newRole, 'b');
  const promotedChat = waitFor(alice, 'chatMessage');
  spectator.emit('sendMessage', { roomName: 'integration-room', username: 'Spoofed', message: 'I joined the board' });
  const [promotedMessage] = await promotedChat;
  assert.equal(promotedMessage.username, 'Casey');
  assert.equal(promotedMessage.role, 'Black');
});

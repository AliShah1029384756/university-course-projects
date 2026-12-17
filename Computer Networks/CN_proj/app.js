const express = require('express');
const socket = require('socket.io');
const http = require('http');
const { Chess } = require('chess.js');
const path = require('path');
const { isValidRoomName, normalizeUsername, normalizeChatMessage } = require('./lib/validation');

const PORT = Number(process.env.PORT || 3000);
const MAX_ROOMS = 100;
const MAX_SPECTATORS_PER_ROOM = 50;
const CHAT_COOLDOWN_MS = 400;

const app = express();
const server = http.createServer(app);
const io = socket(server);
const rooms = Object.create(null);

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'multiplayer-chess' }));
app.get('/', (req, res) => res.render('index', { title: 'Chess Game' }));

function getPlayerRole(room, socketId) {
  if (!room) return null;
  if (room.players.white && room.players.white.id === socketId) return 'white';
  if (room.players.black && room.players.black.id === socketId) return 'black';
  return null;
}

function getUsersInRoom(roomName) {
  const room = rooms[roomName];
  if (!room) return [];
  const users = [];
  if (room.players.white) users.push({ username: room.players.white.username, role: 'White' });
  if (room.players.black) users.push({ username: room.players.black.username, role: 'Black' });
  room.spectators.forEach(s => users.push({ username: s.username, role: 'Spectator' }));
  return users;
}

function broadcastRoomState(roomName) {
  const room = rooms[roomName];
  if (!room) return;
  io.to(roomName).emit('updateUsers', getUsersInRoom(roomName));
  io.to(roomName).emit('userCount',
    Number(Boolean(room.players.white)) + Number(Boolean(room.players.black)) + room.spectators.length
  );
}

function notifyWaitingSpectator(roomName) {
  const room = rooms[roomName];
  if (!room || (!room.players.white || !room.players.black) && room.spectators.length) {
    const spectator = room && room.spectators[0];
    if (spectator) io.to(spectator.id).emit('spectatorAvailable', roomName);
  }
}

function removeSocketFromRoom(client, roomName) {
  const room = rooms[roomName];
  if (!room) return;
  const role = getPlayerRole(room, client.id);
  if (role === 'white') {
    room.players.white = null;
    if (room.players.black) io.to(roomName).emit('opponentLeft', 'white');
  } else if (role === 'black') {
    room.players.black = null;
    if (room.players.white) io.to(roomName).emit('opponentLeft', 'black');
  } else {
    room.spectators = room.spectators.filter(s => s.id !== client.id);
  }
  if (typeof client.leave === 'function') client.leave(roomName);
  if (!room.players.white && !room.players.black && room.spectators.length === 0) {
    delete rooms[roomName];
    return;
  }
  broadcastRoomState(roomName);
  notifyWaitingSpectator(roomName);
}

function joinRoom(client, roomName, username) {
  if (client.rooms && client.rooms.has(roomName)) {
    client.emit('appError', 'You are already in this room.');
    return;
  }
  // Keep one active game room per socket to avoid stale multi-room state.
  for (const existingRoom of Array.from(client.rooms || [])) {
    if (existingRoom !== client.id) removeSocketFromRoom(client, existingRoom);
  }

  const room = rooms[roomName];
  if (!room) {
    client.emit('appError', 'Room does not exist.');
    return;
  }
  if (!room.players.white && !room.players.black && room.spectators.length === 0) {
    // A room can remain only while at least one participant exists; first join is White.
  }
  if (room.players.white && room.players.black && room.spectators.length >= MAX_SPECTATORS_PER_ROOM) {
    client.emit('appError', 'This room has reached its spectator limit.');
    return;
  }

  client.join(roomName);
  client.username = username;
  let role;
  if (!room.players.white) {
    room.players.white = { id: client.id, username };
    role = 'w';
  } else if (!room.players.black) {
    room.players.black = { id: client.id, username };
    role = 'b';
  } else {
    room.spectators.push({ id: client.id, username });
    role = 'spectator';
  }

  client.emit('roomJoined', { roomName, username, role });
  client.emit('PlayerRole', role);
  client.emit('boardState', room.chess.fen());
  broadcastRoomState(roomName);
  if (room.players.white && room.players.black) io.to(roomName).emit('opponentJoined');
}

io.on('connection', client => {
  console.log('Socket connected:', client.id);

  client.on('createRoom', (payload = {}) => {
    const roomName = payload && payload.roomName;
    const username = normalizeUsername(payload && payload.username);
    if (!isValidRoomName(roomName)) return client.emit('appError', 'Room name must be 3–32 letters, numbers, underscores or hyphens.');
    if (!username) return client.emit('appError', 'Username must be 2–24 characters and use letters, numbers, spaces, dots, underscores or hyphens.');
    if (Object.prototype.hasOwnProperty.call(rooms, roomName)) return client.emit('appError', 'Room already exists.');
    if (Object.keys(rooms).length >= MAX_ROOMS) return client.emit('appError', 'The server has reached its active room limit.');
    rooms[roomName] = { chess: new Chess(), players: { white: null, black: null }, spectators: [] };
    joinRoom(client, roomName, username);
  });

  client.on('joinRoom', (payload = {}) => {
    const roomName = payload && payload.roomName;
    const username = normalizeUsername(payload && payload.username);
    if (!isValidRoomName(roomName)) return client.emit('appError', 'Enter a valid room name.');
    if (!username) return client.emit('appError', 'Enter a valid username.');
    if (!Object.prototype.hasOwnProperty.call(rooms, roomName)) return client.emit('appError', 'Room does not exist.');
    joinRoom(client, roomName, username);
  });

  client.on('leaveRoom', roomName => {
    if (typeof roomName === 'string' && client.rooms.has(roomName)) removeSocketFromRoom(client, roomName);
  });

  client.on('move', (move, roomName) => {
    const room = typeof roomName === 'string' ? rooms[roomName] : null;
    if (!room || !client.rooms.has(roomName)) return;
    const role = getPlayerRole(room, client.id);
    if (!role) return;
    if ((room.chess.turn() === 'w' && role !== 'white') || (room.chess.turn() === 'b' && role !== 'black')) {
      return client.emit('invalidMove', move);
    }
    try {
      const result = room.chess.move(move);
      if (!result) return client.emit('invalidMove', move);
      io.to(roomName).emit('boardState', room.chess.fen());
    } catch (error) {
      client.emit('invalidMove', move);
    }
  });

  client.on('spectatorResponse', (play, roomName) => {
    const room = typeof roomName === 'string' ? rooms[roomName] : null;
    if (!room || !client.rooms.has(roomName)) return;
    const spectator = room.spectators.find(s => s.id === client.id);
    if (!spectator || play !== true) return;
    let role = null;
    if (!room.players.white) {
      room.players.white = { id: client.id, username: spectator.username };
      role = 'w';
    } else if (!room.players.black) {
      room.players.black = { id: client.id, username: spectator.username };
      role = 'b';
    }
    if (!role) return client.emit('appError', 'Both player seats are currently occupied.');
    room.spectators = room.spectators.filter(s => s.id !== client.id);
    client.username = spectator.username;
    client.emit('PlayerRole', role);
    client.emit('boardState', room.chess.fen());
    broadcastRoomState(roomName);
  });

  client.on('sendMessage', (payload = {}) => {
    const roomName = payload && payload.roomName;
    const room = typeof roomName === 'string' ? rooms[roomName] : null;
    if (!room || !client.rooms.has(roomName)) return;
    const message = normalizeChatMessage(payload && payload.message);
    if (!message || !client.username) return;
    const now = Date.now();
    if (client.lastChatAt && now - client.lastChatAt < CHAT_COOLDOWN_MS) return;
    client.lastChatAt = now;
    const role = getPlayerRole(room, client.id) || 'Spectator';
    io.to(roomName).emit('chatMessage', { message, username: client.username, role });
  });

  client.on('disconnect', () => {
    for (const roomName of Array.from(client.rooms || [])) {
      if (roomName !== client.id) removeSocketFromRoom(client, roomName);
    }
    console.log('Socket disconnected:', client.id);
  });
});

function start(port = PORT) {
  return server.listen(port, '0.0.0.0', () => {
    console.log('Chess server live on port ' + port);
  });
}

if (require.main === module) start();

module.exports = { app, server, io, rooms, getPlayerRole, getUsersInRoom, start };

# Multiplayer Chess — Computer Networks Coursework

A browser-based two-player chess application with room creation, room joining, spectator seats, real-time board synchronization and room chat. The server uses Express and Socket.IO; chess rules are validated on the server with chess.js.

## Technology
- Node.js 18+
- Express 4
- Socket.IO 4
- EJS
- chess.js 1.x on the server
- Browser chess.js 0.10.3 client script (loaded from CDN)

## Setup and run

```bash
npm install
npm start
```

The server listens on `PORT` (default 3000). Open `http://localhost:3000` in two or more browser tabs/devices. For another device on the same LAN, open the host computer's LAN IP at port 3000 and allow that port through the local firewall.

Health endpoint: `GET /health`.

## Available commands
- `npm start` — start the Express/Socket.IO server.
- `npm test` — run the Node.js test suite.
- `npm run build` — syntax-check the server, browser script and validation helper.

## Main workflows
- Create a named game room or join an existing room.
- The first two participants take White and Black; additional participants join as spectators.
- Server-side chess.js validates moves and broadcasts the authoritative FEN board state.
- Spectators can request an open player seat after a player leaves.
- Room chat is broadcast to current room members.

## Source repairs made during review
- Added room-name, username and chat-message validation with explicit length limits.
- Changed the room registry to a null-prototype object and added active-room/spectator limits.
- Fixed room membership checks so non-members cannot inject chat messages into a room by guessing its name.
- Server now assigns usernames during room join and uses the server-side identity for chat messages instead of trusting the client payload.
- Fixed spectator promotion so only a real room spectator can take an open seat and their username is preserved.
- Added one-active-room-per-socket handling and clean room removal on leave/disconnect.
- Added chat rate limiting and changed browser chat rendering from unsafe `innerHTML` to text nodes, preventing message/username HTML injection.
- Added a confirmed `roomJoined` event so the browser does not assume it joined a room before the server accepts it.
- Removed redundant client-side move replay; the server broadcasts the authoritative board state after a valid move.
- Added a health endpoint and corrected the startup log to show the configured port.
- Replaced the placeholder test script with Node's built-in test runner and real input-validation tests.
- Added a syntax-check build command and a GitHub Actions workflow for tests, dependency audit and source checks.

## Security and remaining limitations
- There is no user account system or private room invitation; room names are identifiers, not passwords. Do not use sensitive information in room chat.
- Game rooms and board state live in server memory and disappear when the process restarts.
- Socket.IO connections are not authenticated. The server validates room membership and player turns, but this is academic coursework, not a production chess service.
- Chat is rendered as text, but no end-to-end message encryption is implemented.
- Tailwind and the browser chess.js library are loaded from CDNs, so the page requires internet access for those assets.
- A full browser-to-browser gameplay test and deployment behind HTTPS were not performed in this source review.

## Portfolio preview
- [Open interactive chess demo](https://alishah1029384756.github.io/AliShah1029384756/demos/university-computer-networks/)
- [Case study](https://alishah1029384756.github.io/AliShah1029384756/projects/university-computer-networks.html)

The portfolio preview simulates rooms, players, moves and chat locally. It does not open real Socket.IO connections or synchronize games between devices.

# P2P Communication System

A React and Node.js coursework application for LAN peer discovery, group messaging and direct file sharing. The signaling service uses Express and PeerJS; peer data connections carry chat messages and chunked file transfers.

## Technology
- Frontend: React 18, styled-components, react-icons
- Peer connections: PeerJS / WebRTC data connections
- Signaling: Node.js, Express, PeerJS server
- Local file persistence: IndexedDB
- Optional desktop shell source: Electron entry point (`main.js`)

## Setup
1. Install Node.js 18+ and npm 9+.
2. From this folder, run `npm install`.
3. Start the React frontend and signaling server together:

```bash
npm run dev
```

The React app uses port 3000 by default. The PeerJS signaling server uses port 3001 by default. You can change the signaling port with `PEER_PORT`.

## LAN setup
The React client now derives the PeerJS host from the page hostname by default, so peers opening the app through the host computer's LAN IP target that same host for signaling.

To expose the React dev server to other devices on the LAN:

- macOS/Linux: `HOST=0.0.0.0 npm run dev`
- Windows PowerShell: `$env:HOST='0.0.0.0'; npm run dev`

The signaling server listens on `0.0.0.0` and prints non-loopback IPv4 addresses. The default CORS policy accepts localhost and private IPv4 frontend origins on port 3000. For a different frontend origin, set `FRONTEND_ORIGINS` to a comma-separated allow-list before starting the server.

Optional frontend build-time variables:
- `REACT_APP_PEER_HOST` — override the hostname used by PeerJS.
- `REACT_APP_PEER_PORT` — override the PeerJS signaling port (default 3001).
- `REACT_APP_PEER_SECURE=true` — use secure WebSocket signaling when the server is deployed behind a matching HTTPS/WSS reverse proxy.

Both devices must be on a network that allows peer-to-peer WebRTC traffic. Firewall rules can block signaling or direct data connections.

## Validation

GitHub Actions validates dependency installation, the React test suite and the production build for changes in this project. The current React source still reports ESLint warnings (unused legacy imports/state and hook dependency warnings); CI lets the build finish with those warnings visible rather than treating every existing warning as a fatal compile error.

## Available scripts
- `npm start` — start React development server (cross-platform).
- `npm run start-server` — start the PeerJS signaling server.
- `npm run dev` — run frontend and signaling server concurrently.
- `npm run build` — create the React production build.
- `npm test` — run the React test suite once.
- `npm run deploy` — build the frontend and start the signaling server.

## Core workflows
- Discover peers connected to the same signaling server.
- Connect peers for group chat.
- Select a folder and publish its file list to connected peers.
- Request a file from a peer and receive it in chunks.
- Download received files.
- Save selected files in a browser-selected folder where supported.
- Keep local file records in IndexedDB.

## Source repairs made during review
- Fixed the IndexedDB initialization bug that deleted the existing `p2p-files` database on each initialization. Existing local file records are now preserved across page reloads.
- Changed PeerJS from hard-coded `localhost` to the current page hostname by default, with build-time host/port overrides.
- Made the signaling server port configurable and LAN-aware, added a private-LAN CORS policy, disabled verbose PeerJS debug logs and removed the unrestricted preflight handler.
- Added a 100MB file-size limit, validated incoming transfer metadata/chunk indexes/chunk lengths, ignored duplicate chunks and verified final assembled size.
- Changed sender status so it no longer claims confirmed delivery when the current protocol has no receiver acknowledgement.
- Bounded the in-memory message de-duplication set.
- Disabled Electron Node integration and enabled context isolation and sandboxing. The React renderer does not use the previous direct filesystem IPC handlers.
- Replaced the hard-coded encryption key helper with a passphrase-derived AES-GCM helper. This helper is not yet integrated into the chat protocol.
- Fixed a peer-file hook function so it returns the file list it loads.
- Removed a package self-dependency, fixed the Windows-only React start command and made tests run once in CI.

## Dependency audit status

The automated CI run applied non-breaking npm audit fixes and updated the lockfile. The resulting audit reports 66 advisories: 4 low, 47 moderate, 15 high and 0 critical. Most remaining high findings are tied to the legacy Create React App / `react-scripts` toolchain and require a major build-tool migration rather than a safe lockfile-only patch. Do not treat the dependency tree as fully vulnerability-free.

## Security and remaining limitations
- Peer discovery is still enabled and there is no peer authentication or identity verification. Use only on a trusted LAN; anyone who can reach the signaling server may be able to discover peers.
- The chat and file-transfer UI does not currently integrate the AES-GCM helper. Do not describe the application as end-to-end encrypted.
- File transfer has no receiver acknowledgement, resume support or reliable retry protocol in the active App flow. The sender status explicitly says delivery is not confirmed.
- The 100MB limit is a safety ceiling, not a guarantee that every browser/device can transfer a file of that size.
- Cross-network use may require correctly configured STUN/TURN services and secure signaling. Those are not configured by default.
- Electron is an optional source entry point; Electron itself is not included as a package dependency. Its renderer is now sandboxed and does not expose Node APIs.
- Browser folder access depends on File System Access API support and user permission.
- A two-device LAN integration test, production build and real Electron packaging were not run during this source review.

## Interactive portfolio preview
- [Open P2P Communication System demo](https://alishah1029384756.github.io/AliShah1029384756/demos/university-p2p-communication/)
- [Portfolio case study](https://alishah1029384756.github.io/AliShah1029384756/projects/university-p2p-communication.html)

The portfolio preview is an illustrative browser simulation. It does not create real WebRTC connections or transfer files between devices.

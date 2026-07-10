# CollabHub - Real-Time Communication and Collaboration Platform

CollabHub is a production-ready, full-stack real-time collaboration application combining the video/audio features of Google Meet and Zoom with the sync drawing canvases of Miro. This project was developed as a final-year BSc IT/MCA university presentation project.

## 🚀 Tech Stack

### Frontend
- **React.js (v19)**: Component-based UI logic.
- **TypeScript**: Strict type-safety.
- **Tailwind CSS (v3)**: Elegant deep dark glassmorphism design.
- **Redux Toolkit**: Centralized state store for meetings, auth, and chats.
- **WebRTC**: Native peer-to-peer audio/video streaming in a full-mesh topology.
- **Socket.io Client**: Real-time signaling, chat, and canvas relays.

### Backend
- **Node.js & Express.js**: REST API server.
- **Socket.io**: Real-time server handling SDP signaling and stroke broadcasts.
- **MongoDB & Mongoose**: Database logging user profiles, messages, and board history.
- **JWT (JsonWebTokens)**: Token-based API and route protection.
- **Bcrypt.js**: Secure hashing for passwords.
- **Multer**: High-performance local file upload pipeline.

---

## 🎨 Core Features

1. **User Authentication**: Secure Login and registration with password hashing, profile details, and protected routing.
2. **Dashboard Room Manager**: Instantly create meeting rooms with custom titles and passcode settings or join existing ones using a clean Meet-style code (e.g., `abc-defg-hij`). Includes logs of past hosted sessions.
3. **Video Conferencing**: Mesh WebRTC grid that resizes dynamically (up to ~6 concurrent streams on standard consumer devices). Includes local microphone and camera mute overrides, raised hand indicators, and active speaker focus bounds.
4. **Screen Sharing**: Dynamic sharing of entire desktops or browser tabs via instant track replacement without needing to renegotiate peer connections.
5. **Real-Time Room Chat**: Unified chat bar for broadcasting public text messages to everyone, or selecting specific participants for secure direct private messages. Supports typing status tickers and quick emoji injection panels.
6. **Collaborative Whiteboard**: Multi-user HTML5 canvas equipped with Pencil, Line, Rectangle, Circle, Eraser, and text typing options. Canvas updates are synced instantly across other users, with undos/redos, and automatic backups to MongoDB for new joiners.
7. **File Sharing**: Drag-and-drop workspace panel allowing documents, images, or PDFs to be uploaded (max 50MB) and downloaded securely via JWT authentication.
8. **Host Admin Controls**: Hosts can toggle lock rooms (preventing new users from joining), request remote participants to mute, or kick users out of sessions.
9. **Meeting Timer**: Dynamic ticking widget in the control bar tracking session elapsed time.

---

## 📂 Project Architecture

```
/ (Workspace root)
├── package.json               # Root scripts for concurrently booting the project
├── .env.example               # Template environment variables
├── .env                       # Local environment variables
├── backend/
│   ├── package.json           # Backend dependency lock
│   ├── server.js              # Server entry point
│   ├── config/db.js           # Mongoose DB connection logic
│   ├── controllers/           # REST Controller handlers (Auth, Meeting, Files, Whiteboard)
│   ├── models/                # MongoDB schemas (User, Meeting, Message, SharedFile, etc.)
│   ├── routes/                # Express routes (Auth, Meeting, Files, Whiteboard)
│   ├── middleware/            # JWT authorization protector
│   ├── socket/                # Socket.io signaling & mesh orchestration handlers
│   └── uploads/               # Local disk directory for user-uploaded documents
└── frontend/
    ├── package.json           # Frontend dependency lock
    ├── tailwind.config.js     # Tailwind design system configurations
    ├── postcss.config.js      # PostCSS presets
    ├── index.html             # Client HTML5 viewport
    └── src/
        ├── main.tsx           # React entry point
        ├── App.tsx            # React router definitions
        ├── index.css          # Base styles, fonts, and scrollbar animations
        ├── components/        # Reusable widgets (VideoGrid, ControlBar, ChatSidebar, WhiteboardPanel)
        ├── hooks/             # Custom hook wrappers (useSocket, useWebRTC)
        ├── services/          # REST Axios clients (authService, meetingService)
        └── redux/             # Redux Slice definitions (auth, meeting, chat, whiteboard)
```

---

## 🔑 REST API Endpoints

### Authentication
- `POST /api/auth/register` - Register new accounts.
- `POST /api/auth/login` - Verify credentials and generate JWT access tokens.
- `GET /api/auth/profile` - Fetch authenticated user credentials (protected).

### Meetings
- `POST /api/meetings/create` - Host creates a meeting room with custom title and passcode (protected).
- `POST /api/meetings/join` - Joins a meeting room and validates passcodes (protected).
- `GET /api/meetings/history` - Retrieve history list of user's past meetings (protected).

### File Sharing
- `POST /api/files/upload` - Upload documents via Multer multipart forms (protected).
- `GET /api/files/download/:id` - Secure file downloader by ID (protected).
- `GET /api/files/meeting/:meetingId` - Lists shared files in a meeting (protected).

### Collaborative Whiteboard
- `POST /api/whiteboard/save` - Save whiteboard elements state (protected).
- `GET /api/whiteboard/:meetingId` - Load whiteboard elements for joiners (protected).

---

## 📡 Socket.io Signal Relay Events

- `join-room` - Triggered when a participant joins. Initializes database logging and returns active user socket lists.
- `user-joined` - Broadcasted to other peers in a room to signify a new connection.
- `relay-signal` - Relays ICE Candidates, SDP Offers, and SDP Answers to complete the WebRTC handshake mesh.
- `send-message` - Distributes public room chat or private direct messages.
- `typing-indicator` - Broadcasts user typing status.
- `whiteboard-draw` - Relays coordinates stroke data in real-time.
- `whiteboard-clear` / `whiteboard-undo` / `whiteboard-redo` - Syncs whiteboard canvas operations.
- `toggle-audio` / `toggle-video` - Broadcasts microphone and camera mute toggles.
- `share-screen` / `stop-screen-share` - Relays screen sharing start/stop state changes.
- `raise-hand` - Relays hand raise state.
- `toggle-room-lock` - Broadcasts room lock changes from the host.
- `kick-participant` - Forces a participant to leave the meeting room.
- `file-uploaded` - Relays notification of a new document upload.
- `disconnect` - Handles user departures, updates DB, and notifies peers via `user-left`.

---

## 🛠️ Installation & Setup

### Prerequisites
- Install **Node.js** (v18 or v20+ recommended).
- Ensure a local instance of **MongoDB** is running (e.g., `mongodb://127.0.0.1:27017`) or use a remote MongoDB Atlas connection string.

### Setup Instructions

1. **Install Dependencies**:
   Run the following script in the root directory to automatically run npm installations for the root, backend, and frontend directories:
   ```bash
   npm run install:all
   ```

2. **Database Verification**:
   Ensure your local MongoDB instance is started:
   - *Windows (Services)*: Search for `MongoDB Server` and verify it is running.
   - *MacOS*: `brew services start mongodb-community`

3. **Environment Setup**:
   The local configuration file `.env` has already been generated in the root of the workspace using the `.env.example` template:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/collab-hub
   JWT_SECRET=super_secret_jwt_key_change_me_in_production
   CLIENT_URL=http://localhost:5173
   ```

4. **Launch Application in Development Mode**:
   Execute the following script at the root:
   ```bash
   npm run dev
   ```
   This will launch:
   - Backend Express API & Socket signaling on `http://localhost:5000`
   - Frontend Vite Client on `http://localhost:5173`

---

## 💡 BSC IT/MCA College Presentation Guide

When showcasing this project to examiners, follow these steps to demonstrate its real-time functionality:
1. **Launch locally**: Boot the servers using `npm run dev`.
2. **First User (Host)**: Open Chrome, navigate to `http://localhost:5173`, create a new account, and host a meeting titled "Project Review Session".
3. **Copy Invite URL**: Copy the meeting room ID or invite link from the participant panel.
4. **Second User (Collaborator)**: Open a **Private/Incognito window**, navigate to `http://localhost:5173`, register a separate account, and join using the copied code.
5. **Demonstrate WebRTC Mesh**: Arrange both windows side-by-side to verify active video/audio.
6. **Demonstrate Screen Sharing**: Start screen sharing in one browser and check the other browser rendering the shared feed.
7. **Demonstrate Whiteboard**: Open the whiteboard panel, pick a color, draw a shape. Verify it draws instantly on the second client.
8. **Demonstrate File Transfers**: Drag and drop a sample PDF, click the download button on the second browser.
9. **Demonstrate Host Controls**: Click the "Mute" or "Kick" buttons next to the guest participant name in the host panel.

# 🕵️ SpyWord — Real-time Multiplayer Social Deduction Game

SpyWord is a real-time multiplayer social deduction game where one player is secretly the Spy. All other players receive a secret word. Through discussion and voting, players try to unmask the spy — while the spy tries to figure out the word and survive!

---

## 📁 Project Structure

```
spyword/
├── package.json               ← Root scripts (concurrent dev)
│
├── server/                    ← Node.js + Express + Socket.io backend
│   ├── index.js               ← Server entry point
│   ├── package.json
│   ├── .env.example
│   ├── controllers/
│   │   ├── roomController.js  ← Room creation, joining, player management
│   │   └── gameController.js  ← Game state machine (start, vote, results)
│   ├── models/
│   │   └── Room.js            ← Mongoose schema
│   ├── routes/
│   │   └── index.js           ← REST API routes
│   ├── socket/
│   │   └── socketHandler.js   ← All Socket.io event handlers
│   └── utils/
│       └── wordDatabase.js    ← 300+ words across 8 categories
│
└── client/                    ← Next.js 14 + TailwindCSS frontend
    ├── next.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    ├── .env.local.example
    ├── styles/
    │   └── globals.css
    ├── socket/
    │   └── client.js          ← Socket.io singleton
    ├── hooks/
    │   ├── useGame.js         ← Global game context + all socket actions
    │   └── useCountdown.js    ← Timer hook
    ├── components/
    │   ├── Layout.js          ← Page wrapper with ambient effects
    │   ├── PlayerCard.js      ← Player display + voting interaction
    │   ├── Chat.js            ← Real-time discussion chat
    │   ├── CountdownTimer.js  ← Synced 3-minute countdown
    │   └── ErrorToast.js      ← Global error display
    └── pages/
        ├── _app.js            ← App wrapper with GameProvider
        ├── index.js           ← Home: create/join room + instructions
        ├── lobby.js           ← Waiting room with player list
        ├── game.js            ← Role reveal + discussion + voting
        └── results.js         ← Results, spy reveal, vote breakdown
```

---

## ⚙️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | Next.js 14, React, TailwindCSS      |
| Realtime   | Socket.io (client + server)         |
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB Atlas + Mongoose            |
| Fonts      | Orbitron (display), Rajdhani (body) |
| Deployment | Vercel (frontend), Render (backend) |

---

## 🚀 Installation & Local Setup

### Prerequisites
- Node.js 18+
- npm 9+
- MongoDB Atlas account (free tier works) OR local MongoDB

### Step 1 — Clone / Extract the project

```bash
cd spyword
```

### Step 2 — Install all dependencies

```bash
npm install          # installs concurrently at root
cd server && npm install
cd ../client && npm install
cd ..
```

Or use the helper script:
```bash
npm run install:all
```

### Step 3 — Configure environment variables

**Server:**
```bash
cp server/.env.example server/.env
```
Edit `server/.env`:
```env
PORT=4000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/spyword
CLIENT_URL=http://localhost:3000
```

> **No MongoDB?** The server will still start — game state is held in memory via the Mongoose models. For full persistence use Atlas.

**Client:**
```bash
cp client/.env.local.example client/.env.local
```
`client/.env.local` should contain:
```env
NEXT_PUBLIC_SERVER_URL=http://localhost:4000
```

### Step 4 — Run both servers

```bash
npm run dev
```

This concurrently starts:
- 🖥️  Backend on `http://localhost:4000`
- 🌐  Frontend on `http://localhost:3000`

---

## 🧪 Testing Multiplayer Locally

1. Open `http://localhost:3000` in **Chrome Tab 1**
   - Click **Create Room**
   - Enter a name (e.g. `Alice`)
   - Note the 4-digit room code shown in the lobby (e.g. `4921`)

2. Open `http://localhost:3000` in **Chrome Tab 2** (or another browser)
   - Click **Join Room**
   - Enter a different name (e.g. `Bob`)
   - Enter the room code from Tab 1

3. Open **Tab 3** with a third player (minimum 3 to start)
   - Join with another name (e.g. `Charlie`)

4. Back in **Tab 1** (the host), click **🚀 Start Game**

5. Each tab will show a private **Role Reveal** screen
   - One player sees `🕵️ YOU ARE THE SPY`
   - Others see `✅ Not the Spy` + the secret word

6. Host clicks **Start Discussion** → 3-minute timer starts
   - Players can chat in real-time
   - The spy can attempt to guess the word

7. After timer or when host skips → **Voting Phase**
   - Click a player to vote for them as spy

8. After all votes → **Results** shown to everyone

9. Host can click **🔄 Play Again** to reset for another round

---

## 🔌 Socket.io Event Reference

| Event              | Direction       | Description                                |
|--------------------|-----------------|---------------------------------------------|
| `create_room`      | Client → Server | Create a new room, returns room data        |
| `join_room`        | Client → Server | Join existing room by code                  |
| `player_joined`    | Server → Client | Broadcast when new player joins             |
| `player_left`      | Server → Client | Broadcast when player disconnects           |
| `start_game`       | Client → Server | Host starts the game                        |
| `assign_roles`     | Server → Client | Private — sends each player their role      |
| `start_discussion` | Client → Server | Host begins 3-minute discussion             |
| `discussion_started`| Server → Client| Broadcast discussion start + end time       |
| `start_voting`     | Client → Server | Move to voting phase                        |
| `voting_started`   | Server → Client | Broadcast voting phase start                |
| `submit_vote`      | Client → Server | Player submits vote                         |
| `vote_updated`     | Server → Client | Broadcast updated vote counts               |
| `spy_guess`        | Client → Server | Spy attempts to guess the word              |
| `spy_guessed_wrong`| Server → Client | Broadcast spy's wrong guess                 |
| `reveal_results`   | Server → Client | Broadcast final results                     |
| `next_round`       | Client → Server | Host resets room for next round             |
| `round_reset`      | Server → Client | Broadcast room reset to lobby               |
| `chat_message`     | Both            | Real-time discussion chat                   |

---

## 🎮 Game Flow

```
HOME → CREATE/JOIN ROOM → LOBBY (wait for 3+ players)
  → HOST STARTS GAME
  → ROLE REVEAL (private per player)
  → HOST STARTS DISCUSSION (3 min timer, chat)
  → VOTING (click player to vote)
  → RESULTS (spy revealed, votes counted)
  → PLAY AGAIN (back to lobby) or HOME
```

**Win Conditions:**
- 🏆 **Players win** if the spy is the most-voted player
- 🕵️ **Spy wins** if wrong player gets most votes OR spy correctly guesses the word during discussion

---

## 🌍 Deployment

### Frontend → Vercel

1. Push `client/` folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Set **Root Directory** to `client`
4. Add environment variable:
   ```
   NEXT_PUBLIC_SERVER_URL=https://your-render-backend.onrender.com
   ```
5. Deploy!

### Backend → Render

1. Push `server/` folder to a GitHub repo  
2. Go to [render.com](https://render.com) → New Web Service → Connect repo
3. Set:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add environment variables:
   ```
   PORT=4000
   MONGO_URI=mongodb+srv://...
   CLIENT_URL=https://your-vercel-app.vercel.app
   ```
5. Deploy!

### MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas) → Create free cluster
2. Create a database user with password
3. Whitelist all IPs: `0.0.0.0/0`
4. Get connection string → replace in `MONGO_URI`

---

## 🔒 Security Features

- ✅ Duplicate username prevention per room
- ✅ Cannot join a room that's mid-game
- ✅ Maximum 10 players per room
- ✅ One vote per player enforced server-side
- ✅ Only host can start game / advance phases
- ✅ Spy role assignment is server-only (never leaked to client)
- ✅ Room codes are unique 4-digit numbers
- ✅ Invalid room code rejection

---

## 📝 Word Database

300+ words across 8 categories:

| Category   | Examples                              |
|------------|---------------------------------------|
| Places     | Hospital, Airport, Submarine, Casino  |
| Objects    | Telescope, Compass, Hourglass, Crown  |
| Animals    | Narwhal, Axolotl, Platypus, Chameleon |
| Jobs       | Archaeologist, Sommelier, Cryptographer|
| Food       | Fondue, Baklava, Rendang, Pho         |
| Technology | Quantum Computer, Exoskeleton, Hologram|
| Sports     | Freediving, Kendo, Wingsuit Flying    |
| Movies     | Plot Twist, Cinematography, Cliffhanger|

---

## 🐛 Troubleshooting

**"Cannot connect to server"**
→ Make sure the server is running on port 4000  
→ Check `NEXT_PUBLIC_SERVER_URL` in client `.env.local`

**"MongoDB connection failed"**  
→ Server will still run without DB in development  
→ Check your Atlas IP whitelist and connection string

**"Need at least 3 players"**  
→ Open 3 separate browser tabs/windows to simulate players

**Players not seeing each other**  
→ Make sure all are joining the same room code  
→ Check browser console for socket errors

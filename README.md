# WaysToCode__ 🚀

> A comprehensive DSA learning & career preparation platform for CS Engineering students.

## Modules

| Module | Status |
|---|---|
| ⚡ DSA Practice Tracker | ✅ Phase 1 |
| 🔬 Algorithm Visualizer | ✅ Phase 2 |
| 📄 AI Resume Reviewer | ✅ Phase 3 |
| 🎯 AI Job Matcher | ✅ Phase 4 |

---

## Quick Start

### Prerequisites
- **Node.js** ≥ 18 ([nodejs.org](https://nodejs.org))
- **MongoDB** running locally or a MongoDB Atlas URI
- **Gemini API Key** — get one free at [aistudio.google.com](https://aistudio.google.com)

### 1. Install dependencies

```bash
# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Configure environment

Edit `server/.env` (already created):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/waystocode   # ← change if using Atlas
JWT_SECRET=your_random_secret_string             # ← change this!
GEMINI_API_KEY=your_gemini_key_here              # ← add your key
NODE_ENV=development
```

### 3. Run the app

Open two terminals:

```bash
# Terminal 1 – Backend
cd server && npm run dev

# Terminal 2 – Frontend
cd client && npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Project Structure

```
waystocode__/
├── server/               # Node.js + Express API
│   ├── config/db.js
│   ├── controllers/      # Business logic
│   ├── data/questions.json  # 50 curated DSA problems (edit to add more!)
│   ├── middleware/
│   ├── models/           # User, Progress
│   ├── routes/
│   └── index.js
│
└── client/               # React 18 + Vite frontend
    └── src/
        ├── pages/        # 8 page components
        ├── components/   # Navbar etc.
        ├── stores/       # Zustand (auth)
        └── utils/
            ├── api.js          # Axios layer
            └── algorithms/     # Pure JS state generators
```

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Register |
| POST | `/api/auth/login` | ❌ | Login → JWT |
| GET | `/api/auth/me` | ✅ | Current user |
| GET | `/api/questions` | ❌ | All 50 questions |
| GET | `/api/questions/topics` | ❌ | Grouped by topic |
| GET | `/api/progress` | ✅ | My solved questions |
| POST | `/api/progress/solve` | ✅ | Mark solved (+points) |
| DELETE | `/api/progress/solve/:id` | ✅ | Unmark (−points) |
| GET | `/api/leaderboard` | ❌ | Global top 50 |
| GET | `/api/leaderboard/friends` | ✅ | Friends leaderboard |
| GET | `/api/friends` | ✅ | Friends + requests |
| GET | `/api/friends/search?q=` | ✅ | Search users |
| POST | `/api/friends/request/:id` | ✅ | Send request |
| POST | `/api/friends/accept/:id` | ✅ | Accept request |
| POST | `/api/ai/hint` | ✅ | AI DSA hint |
| POST | `/api/ai/review-resume` | ✅ | Resume score (text) |
| POST | `/api/ai/job-match` | ✅ | Job match + prep plan |
| POST | `/api/resume/upload` | ✅ | Upload PDF resume |

## Adding New Questions

Edit `server/data/questions.json` and add an entry:

```json
{
  "id": "unique-kebab-id",
  "title": "Problem Name",
  "topic": "Arrays",
  "difficulty": "Medium",
  "points": 2,
  "leetcodeUrl": "https://leetcode.com/problems/...",
  "tags": ["tag1", "tag2"]
}
```

No migrations needed — the file is served directly.

## Gamification Points

| Difficulty | Points |
|---|---|
| Easy | 1 |
| Medium | 2 |
| Hard | 3 |

## Tech Stack

- **Frontend**: React 18, Vite, Zustand, Axios, D3.js
- **Backend**: Node.js, Express, MongoDB/Mongoose
- **Auth**: JWT (Bearer token)
- **AI**: Google Gemini 1.5 Flash
- **Styling**: Vanilla CSS with design tokens

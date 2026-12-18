# Study Task Tracker

A MERN-stack application that helps students plan study tasks by subject, priority and due date, mark them complete, filter pending/completed work, and delete finished items.

## Features
- Add a task with title, subject, priority (Low/Medium/High) and optional due date
- Validation on client and server (required title/subject, valid priority/date)
- List, filter (all / pending / done), complete/reopen, and delete tasks
- REST API with JSON error responses and a `/api/health` endpoint
- Responsive React UI

## Technologies
- **MongoDB** with Mongoose (`server/models/Task.js`)
- **Express.js + Node.js** REST API (`server/index.js`, `server/routes/tasks.js`)
- **React.js** with Vite (`client/src/App.jsx`)

## Architecture
React UI -> fetch `/api/tasks` -> Express routes -> Mongoose model -> MongoDB.
If `MONGO_URI` is not set or MongoDB is unreachable, the API falls back to an in-memory store so the app can still be demonstrated locally; set `MONGO_URI` for persistent MongoDB storage (see Limitations).

## Setup
```bash
# backend
npm install
cp .env.example .env   # add your MongoDB Atlas MONGO_URI
npm start              # http://localhost:5000

# frontend (development, separate terminal)
cd client
npm install
npm run dev            # Vite dev server, proxies /api to port 5000
```
Production: `cd client && npm run build`, then `npm start` from the root serves the built React app.

## API
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/tasks?completed=true&priority=High` | List/filter tasks |
| POST | `/api/tasks` | Create task `{title, subject, priority, dueDate}` |
| PUT | `/api/tasks/:id` | Update task (e.g. `{completed:true}`) |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/health` | Health + database mode |

## Testing
`npm test` runs API checks for create, validation error (400), update, list and delete. All tests passed locally.
Manual checks: add a task, try submitting with an empty title, toggle complete, use each filter, delete a task, reload the page.

## Screenshots / demo
<!-- Add screenshots here after running the app: home page, adding a task, filtered completed list. -->

## AI development experience — Code0
<!-- Pavani: complete this section from your own Code0 VS Code sessions before submitting.
     Document 3-5 real activities: what you asked Code0, how it helped,
     what you independently verified/changed, and the final outcome. Do not submit placeholder text. -->
1. Activity: ___ | How Code0 helped: ___ | What I verified: ___ | Outcome: ___
2. Activity: ___ | How Code0 helped: ___ | What I verified: ___ | Outcome: ___
3. Activity: ___ | How Code0 helped: ___ | What I verified: ___ | Outcome: ___

## Limitations
- No user authentication; tasks are shared in one list.
- In-memory fallback data is lost on server restart; use MongoDB Atlas for persistence.
- No edit-title UI yet (API supports updates).

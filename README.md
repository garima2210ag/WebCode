# WebCode

A LeetCode-style platform for practicing web development. Write HTML, CSS and JavaScript in the browser, submit it, and get automatically judged by a headless browser.

## Features

- Sign up, log in and log out (JWT in an httpOnly cookie, bcrypt password hashing)
- Problem list and a problem page with a Monaco editor (HTML / CSS / JS tabs) and a live preview
- Automatic judging: each submission runs in headless Chromium (Playwright) against JSON test specs
- Per-test feedback, for example `Expected #count to show "2" but it shows "0"`
- Asynchronous judging through a Redis queue (BullMQ) with a separate worker process
- Submission history per problem

## Architecture

    Browser (React + Monaco)
        |  POST /api/submissions
        v
    Express API ----> PostgreSQL (users, problems, submissions)
        |
        |  add job
        v
    Redis (BullMQ queue)
        |
        v
    Worker ----> Playwright (headless Chromium) ----> verdict saved to PostgreSQL
        ^
        |  browser polls GET /api/submissions/:id until the verdict is ready

## Tech stack

- Frontend: React, TypeScript, Vite, Monaco Editor, React Router
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL
- Queue: Redis with BullMQ
- Judge: Playwright (Chromium)
- Tooling: Docker Compose for PostgreSQL and Redis

## Roadmap

- [x] Authentication
- [x] Problems and code editor with live preview
- [x] Automated judge with test specs
- [x] Queue and worker
- [ ] Docker sandbox for backend (API) challenges
- [ ] Contests with a live leaderboard (Redis sorted sets, WebSockets)
- [ ] More problems, and an admin page to create them
- [ ] Deployment and CI

## Run locally

Requirements: Node.js 20+, Docker Desktop.

    docker compose up -d

    cd server
    npm install
    npx playwright install chromium

Create `server/.env`:

    DATABASE_URL=postgres://webcode:webcode@localhost:5432/webcode
    JWT_SECRET=replace-with-a-long-random-string
    PORT=4000
    REDIS_URL=redis://localhost:6379

Then:

    npm run migrate
    npm run seed
    npm run seed-specs
    npm run dev        # API on http://localhost:4000
    npm run worker     # judge worker (second terminal)

In another terminal:

    cd client
    npm install
    npm run dev        # app on http://localhost:5173

## Security notes

- Submitted code runs only inside a headless browser page, never in the server process
- Code size is capped, and each judge run has a hard time limit
- Submissions per user are rate limited

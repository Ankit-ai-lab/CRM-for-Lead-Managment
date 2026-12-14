# Ankit CRM — Server

Express + MongoDB (Mongoose) API for the Ankit CRM frontend, with JWT auth and
AI features powered by OpenRouter (Gemini Flash by default).

## Setup

```bash
cd server
npm install
cp .env.example .env   # then fill in MONGO_URI, JWT_SECRET, OPENROUTER_API_KEY
npm run seed           # optional: demo user ankit@ankitcrm.com / Test@1234 + sample data
npm run dev            # http://localhost:8000/api
```

Frontend: `cd ../client && npm run dev`
(`VITE_API_URL` defaults to `http://localhost:8000/api`; add its origin to `CLIENT_URL`).

## Structure

```
server.js              connect DB, start server
seed.js                demo data
src/
  app.js               express app, middleware, routes, error handling
  config/              env, db connection, domain enums
  models/              User, Lead, Contact, Note, Task (all owner-scoped)
  routes/              URL → controller
  controllers/         HTTP in/out (thin)
  services/            business logic, DB queries, OpenRouter calls
  middleware/          auth (JWT), 404 + central error handler
  utils/               AppError, asyncHandler, pick, ownership, escapeRegex
```

## API (all under `/api`, all except register/login need `Authorization: Bearer <token>`)

| Method | Path | Notes |
|---|---|---|
| POST | /auth/register | name, email, password, company |
| POST | /auth/login | email, password |
| GET | /auth/me | current user |
| PUT | /auth/profile | name, company, avatar, password |
| GET/POST | /leads | list (`status`, `priority`, `source`, `search`) / create |
| GET/PUT/DELETE | /leads/:id | |
| PATCH | /leads/reorder | `{ updates: [{ id, status, order }] }` (Kanban) |
| GET/POST | /contacts | list (`search`, `favorite`) / create |
| GET/PUT/DELETE | /contacts/:id | |
| GET/POST | /notes | list (`lead`, `search`), pinned first |
| PUT/DELETE | /notes/:id | |
| GET/POST | /tasks | list (`status`, `priority`), soonest due first |
| PUT/DELETE | /tasks/:id | `completedAt` set automatically |
| GET | /ai/status | configured + model |
| POST | /ai/lead-summary | `{ leadId }` → summary, riskScore, suggestedPriority, nextBestAction |
| POST | /ai/generate-email | `{ leadId, purpose, tone }` → subject, body |
| POST | /ai/sales-insights | → healthScore, headline, insights[], recommendations[] |
| GET | /analytics/overview | stats, pipeline by stage, 6-month trend, recent leads |

Responses are `{ success: true, ... }`; errors are `{ success: false, message }`.

# Ankit CRM: AI-Powered Sales CRM (MERN)

Ankit CRM is a full-stack CRM for small sales teams and freelancers. It keeps leads, contacts, notes and follow-up tasks in one place, shows deals on a drag-and-drop pipeline, and uses an LLM to summarize leads, draft emails and assess the health of the pipeline.

**The problem it solves:** small teams often track deals across spreadsheets, sticky notes and email. Follow-ups get missed, nobody can see where the money is, and writing outreach emails takes time. Ankit CRM gives one owner-scoped workspace where every lead has a stage, a value, linked notes and tasks, and an AI assistant that suggests the next step.

> Built with MongoDB, Express, React and Node.js. AI features run through OpenRouter (Gemini Flash).

---

## Screenshots

![Dashboard](client/public/Dashbord.png)

| Login | Leads |
|---|---|
| ![Login](client/public/login%20page.png) | ![Leads](client/public/leads.png) |
| **Pipeline (Kanban)** | **Contacts** |
| ![Pipeline](client/public/Piplien.png) | ![Contacts](client/public/contacts.png) |
| **Follow-ups** | |
| ![Follow-ups](client/public/Followups.png) | |

---

## 1. Features

| Area | What it does |
|---|---|
| **Authentication** | Register and log in with JWT and bcrypt-hashed passwords. Routes are protected, the session is restored automatically on refresh, and users can update their profile and password. |
| **Leads** | Full CRUD. Filter by stage, priority and source, search live, sort columns, bulk delete, export to CSV, and switch between table and card views. |
| **Lead drawer** | A quick-view panel with every lead detail, inline AI actions, and one-click edit or delete. |
| **Pipeline (Kanban)** | Drag deals across New, Qualified, Proposal, Won and Lost. Stage and order are saved to MongoDB, and each column shows its total value. |
| **Contacts** | A searchable grid with tags, favorites, a detail drawer and full CRUD. |
| **Notes** | Notes can be linked to leads and pinned. Content search, masonry layout. |
| **Follow-up tasks** | Due dates with overdue and today detection, status and priority, grouped lists, and a progress bar. |
| **Dashboard** | KPI cards, monthly lead chart, revenue-won trend, leads-by-source donut, top open deals and a recent-activity feed. All of it comes from **one** aggregation endpoint. |
| **AI lead summary** | A structured summary, a 0–100 risk score, a suggested priority and the next best action. The result is saved on the lead. |
| **AI email generator** | Writes a subject and body for any lead, based on the chosen purpose and tone. |
| **AI sales insights** | Analyzes the pipeline numbers and returns a health score, observations and recommendations. |
| **Validation** | The same format rules run on the frontend (inline field errors) and the backend (Mongoose validators). This covers email, phone, value range, tags, lengths, dates, URLs and password strength. |
| **Multi-tenant** | Every record has an `owner`, so users only ever see their own data. |
| **Rate limiting** | Login and register allow 10 requests per 15 min per IP. AI endpoints allow 20 per minute. Both return a 429 JSON error after that. |

## 2. Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router 7, react-hook-form, Axios, Recharts, dnd-kit, sonner
- **Backend:** Node.js 18+, Express 4, Mongoose 8, jsonwebtoken, bcryptjs, cors, morgan, dotenv
- **Database:** MongoDB Atlas
- **AI:** OpenRouter Chat Completions API using JSON-schema structured output (`google/gemini-3.8-flash`)
- **Testing:** Jest, Supertest, mongodb-memory-server
- **Dev tools:** VS Code, **Code0 VS Code extension**, nodemon, ESLint

## 3. Architecture

```
React (Vite) ──axios + JWT──►  Express API  ──Mongoose──►  MongoDB Atlas
   pages/components              routes → controllers → services
   lib/services.js (API layer)            │
   lib/validation.js                      └──fetch──► OpenRouter (LLM, JSON schema output)
```

```
server/
  server.js            connect to DB, start the server
  seed.js              demo account and sample data
  src/
    app.js             middleware, routes, 404 and error handler
    config/            env (fails fast), db, enums, validation rules
    models/            User, Lead, Contact, Note, Task (all owner-scoped)
    routes/            URL → controller, protected by JWT middleware
    controllers/       thin HTTP layer (req → service → JSON)
    services/          business logic, queries, aggregation, OpenRouter client
    middleware/        auth (JWT), notFound, central errorHandler
    utils/             AppError, asyncHandler, pick (field whitelist), ownership checks
client/
  src/
    pages/             Dashboard, Leads, Pipeline, Contacts, Notes, Tasks, Settings, auth
    components/        ui kit, layout, leads, ai, dashboard
    context/           AuthContext (token storage, session restore)
    lib/               api.js (axios + interceptors), services.js, validation.js, constants
```

**Key design decisions**
- **Layered backend.** Routes only map URLs, controllers only handle HTTP, and services hold the logic. This keeps each file small and easy to test.
- **Central error handling.** Services throw `AppError(message, status)`. `asyncHandler` forwards rejected promises, and one middleware turns Mongoose validation, cast, duplicate-key and JWT errors into `{ success: false, message }`.
- **Security by default.** Every query is filtered by `owner`. `pick()` whitelists the body fields a request can set, so users can't overwrite `owner`. Linked leads and contacts are checked for ownership. Query filters only accept strings, which blocks operator injection. Search text is regex-escaped.
- **Kanban persistence.** A single `PATCH /leads/reorder` saves the whole board with one `bulkWrite`.
- **Structured AI output.** Every LLM call sends a JSON schema, so responses parse straight into the shape the UI expects.

## 4. API reference

All routes are under `/api`. Everything except register and login needs `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create an account and return `{ token, user }` |
| POST | `/auth/login` | Log in and return `{ token, user }` |
| GET | `/auth/me` | Current user |
| PUT | `/auth/profile` | Update name, company, avatar or password |
| GET / POST | `/leads` | List (`?status&priority&source&search`) / create |
| GET / PUT / DELETE | `/leads/:id` | Read / update / delete. Deleting unlinks the lead from its notes and tasks. |
| PATCH | `/leads/reorder` | `{ updates: [{ id, status, order }] }` |
| GET / POST | `/contacts` | List (`?search&favorite`) / create |
| GET / PUT / DELETE | `/contacts/:id` | |
| GET / POST | `/notes` | List (pinned first, `?lead&search`) / create |
| PUT / DELETE | `/notes/:id` | |
| GET / POST | `/tasks` | List (soonest due first, `?status&priority`) / create |
| PUT / DELETE | `/tasks/:id` | `completedAt` is kept in sync automatically |
| GET | `/ai/status` | Whether AI is configured, and which model |
| POST | `/ai/lead-summary` | `{ leadId }` returns summary, riskScore, suggestedPriority, nextBestAction |
| POST | `/ai/generate-email` | `{ leadId, purpose, tone }` returns subject, body |
| POST | `/ai/sales-insights` | Returns healthScore, headline, insights[], recommendations[] |
| GET | `/analytics/overview` | Stats, pipeline by stage, 6-month trend, recent leads |

Error format: `{ "success": false, "message": "Email is invalid" }`, with status 400, 401, 404, 409 or 502.

## 5. Setup

**Prerequisites:** Node.js 18 or newer, a MongoDB Atlas cluster (or local MongoDB), and an OpenRouter API key.

```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>

# Backend
cd server
npm install
cp .env.example .env      # fill in MONGO_URI, JWT_SECRET, OPENROUTER_API_KEY
npm run seed              # optional: demo user + sample data

# Frontend
cd ../client
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:8000/api
```

### Environment variables (`server/.env`)

| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `8000` | API port |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `MONGO_URI` | `mongodb+srv://...` | MongoDB connection string |
| `MONGO_DB_NAME` | `ankit_crm` | Database name |
| `JWT_SECRET` | long random string | Signs tokens |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `OPENROUTER_API_KEY` | `sk-or-...` | Enables the AI features |
| `OPENROUTER_MODEL` | `google/gemini-3.8-flash` | Any OpenRouter model that supports structured output |

## 6. Running the app

```bash
# terminal 1
cd server && npm run dev        # http://localhost:8000/api

# terminal 2
cd client && npm run dev       # http://localhost:5173
```

Run the API tests with `cd server && npm test`.

Open the app and click **"Try the demo account"** (`ankit@ankitcrm.com` / `Test@1234`, created by `npm run seed`), or register a new account.

## 7. Screenshots / demo

Screenshots of every main page are at the [top of this README](#screenshots). The image files are in `client/public/`.

Demo video: TODO (2–3 min Loom / YouTube unlisted link)

## 8. Testing & debugging

**Major workflows tested**
- **Auth:** register, login, wrong password (401), duplicate email (409), protected route without a token (401), session restore on refresh.
- **CRUD for every resource**, including field whitelisting (a request that tries to set `owner` is ignored).
- **Multi-tenancy:** a second user gets 404 on the first user's lead, and their lead list is empty.
- **Kanban:** reorder is saved, an invalid stage or order is rejected (400).
- **Validation:** 19 invalid and valid API inputs (bad email or phone, negative or non-numeric value, blank name, too-long notes, bad tags, invalid date, weak password, bad URL), each returning the expected status. Inline errors were checked in the browser forms.
- **Dashboard aggregation** numbers match the Leads and Pipeline pages.
- **AI endpoints** return schema-valid JSON.

**Bugs found and fixed**
- **Unlinking a lead from a note did nothing.** The form sent `lead: undefined`, which JSON drops. It now sends `null`, and the backend treats it as "unlink".
- **AI sales insights returned 502.** The model spent the whole `max_tokens` budget on hidden reasoning, so the JSON was cut off. Fixed by setting `reasoning: { effort: "low" }` and raising the token cap. The response's `finish_reason` is now logged when parsing fails.
- **The configured model `google/gemini-2.5-flash` was retired on OpenRouter (404).** Switched to a current Flash model, configurable through `.env`.
- **Deleting a lead left dangling references.** Its notes and tasks are now unlinked in the same operation.

**Automated tests** (`cd server && npm test`): Jest + Supertest against an in-memory MongoDB, so the real database is never touched. **8 tests, all passing:**
- Register (201, token returned, password never exposed). Login with a wrong password (401). `/auth/me` without a token (401).
- A lead with an invalid email (400). A valid lead (201). A second user reading the first user's lead (404).
- Rate limits: the 11th login within 15 minutes and the 21st AI call within 1 minute both return 429 in the standard error format.

## 9. Known limitations

- Leads are filtered, sorted and searched in the browser after one list call. There's no server-side pagination yet, so very large accounts would be slow.
- The JWT is stored in `localStorage`, and there are no refresh tokens, password reset or email verification.
- Workspaces are single-user. There are no team accounts or sharing, although the `role` field is ready for it.
- AI features depend on OpenRouter availability and account credits. Results are not cached, and each click costs a request.
- Monthly trend buckets use UTC dates.

## 10. AI development experience: Code0

I used the **Code0 VS Code extension** for 3 development tasks. For each one, Code0 wrote a plan, I approved it, and then I tested the result myself before keeping it. The plan notes are in `.code0/tasks/`.

| # | Task | What Code0 did | How I verified it | Result |
|---|---|---|---|---|
| 1 | **Rate limiting** | Added `middleware/rateLimit.js` and wired it into the auth and AI routes. Limits: 10 logins/registers per 15 min, 20 AI calls per min. | `npm test`: the 11th login and the 21st AI call return `429 { success: false, message }`. | Protects against brute-force logins and AI spam. ✅ |
| 2 | **Automated API tests** | Set up Jest + Supertest + an in-memory MongoDB (`jest.config.js`, `tests/`). Tests cover register, login, token checks, lead validation and data isolation between users. | **8/8 tests pass.** When I removed the email validator, the test failed, which proves the tests are real. | Core flows are checked with one command. ✅ |
| 3 | **Security review** | Reviewed `server/src` for NoSQL injection, missing owner checks, error handling and data leaks. | I checked each point in the code: filters only accept strings, `findOwned()` / `ownedRef()` scope every query to the owner, `pick()` whitelists body fields, and errors go through one central handler. | No critical issues. Input validation and owner checks confirmed. ✅ |

**Prompts used**
1. *"Add express-rate-limit: 10 req / 15 min per IP on login and register, 20 / min on /api/ai/*, responses in our { success: false, message } format, put it in src/middleware."*
2. *"Add Jest + Supertest tests with mongodb-memory-server: register, wrong password (401), /me without token (401), invalid lead email (400), valid lead (201), second user gets 404 on the first user's lead. Add npm test."*
3. *"Review backend/src for NoSQL injection, missing owner checks, unhandled errors and data leaks between users. List each issue and say if it's real."*

**What I corrected myself:** Code0's install moved `dotenv` to devDependencies and added unused packages, and it put the test env file in `src/`. I fixed all three.

## Author

**Ankit Gupta**

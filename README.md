# Finance Backend — Zorvyn Assignment

Backend API for a finance dashboard with role-based access control. Built with Node.js, Express, and SQLite.

## Setup

```bash
npm install
cp .env.example .env
npm run seed    # creates test users + sample records
npm start       # http://localhost:3000
```

For dev with auto-reload: `npm run dev`

## Test Accounts

After seeding:

- **admin@example.com** / password123 — full access (create, update, delete records + manage users)
- **priya@example.com** / password123 — analyst (read records + dashboard analytics)
- **rohan@example.com** / password123 — viewer (read-only)

## API

All endpoints except auth require `Authorization: Bearer <token>` header.

### Auth
- `POST /api/auth/register` — `{ name, email, password, role? }`
- `POST /api/auth/login` — `{ email, password }`

Both return `{ user, token }`.

### Users
- `GET /api/users/me` — your profile
- `GET /api/users` — list all (admin)
- `GET /api/users/:id` — get user by id (admin)
- `PATCH /api/users/:id` — update role/status (admin)

### Records

| Method | Route | Who |
|--------|-------|-----|
| GET | /api/records | everyone |
| GET | /api/records/:id | everyone |
| POST | /api/records | admin |
| PUT | /api/records/:id | admin |
| DELETE | /api/records/:id | admin (soft delete) |

**Filters on GET /api/records:** `?type=income&category=rent&from=2026-01-01&to=2026-03-31&search=salary&page=1&limit=20`

Categories: salary, freelance, investment, rent, utilities, groceries, transport, entertainment, healthcare, education, other

### Dashboard (analyst + admin only)
- `GET /api/dashboard/summary` — total income, expenses, net balance
- `GET /api/dashboard/categories` — breakdown by category
- `GET /api/dashboard/trends/monthly` — monthly income vs expenses
- `GET /api/dashboard/trends/weekly` — weekly breakdown
- `GET /api/dashboard/recent` — last N transactions

## Project Structure

```
src/
  config/database.js    — schema + sqlite setup
  middleware/auth.js     — jwt auth + role checks
  middleware/validate.js — express-validator wrapper
  routes/               — route handlers (auth, users, records, dashboard)
  services/             — business logic layer
  validators/           — input validation rules
  app.js, server.js, seed.js
tests/
  api.test.js           — integration tests
```

## Tests

```bash
npm test
```

Uses Node's built-in test runner. Tests cover auth flow, RBAC enforcement, record CRUD, filtering, dashboard aggregations, and input validation.

## Notes

- SQLite for simplicity — queries are standard SQL so switching to Postgres would be straightforward
- Records use soft delete (`is_deleted` flag) since you probably want an audit trail for financial data
- `app.js` and `server.js` are separate so tests can import the app without starting a listener
- Role assignment on register is open for demo purposes, in prod you'd lock that down
- Tests run against an in-memory SQLite db so they don't touch any files

## TODO

- [ ] Global rate limiting (auth routes already have it)
- [ ] Pagination on dashboard endpoints
- [ ] Password reset flow

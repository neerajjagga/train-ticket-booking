# RailGo — MERN Train Ticket Reservation System

A full-stack train ticket reservation app with a customer portal and an admin console.
Customers book seats, pay through a simulated checkout, print e-tickets, and cancel with
policy-based refunds. Admins manage the train network and track bookings, revenue, and
popular routes.

Built as an npm-workspaces monorepo with **JavaScript (ES modules)** throughout — no
TypeScript.

## Features

- **Role-based access control** — `USER` and `ADMIN`, enforced in the API middleware and
  in the React router/sidebar.
- **Auth** — bcrypt password hashing, JWT in an `httpOnly` cookie (Bearer header also
  accepted for API clients), `auth` and `requireRole` middleware.
- **Atomic bookings** — conditional `$inc` on `seatsAvailable` guarantees seats can never
  oversell or go negative; seats are rolled back if the booking document fails to save.
- **Transparent cancellation** — 100% refund at 3+ days, 50% at 1–2 days, no cancellation
  on/after the journey date; double-cancel safe via a conditional status update.
- **Search & availability** — filter trains by number/name/station, exact
  case-insensitive origin→destination fare enquiry, and live seat availability.
- **Mock payment** — a checkout modal with a pre-filled demo card; card details never
  leave the browser.
- **E-tickets** — printable ticket page with passenger, train, route, date, seats, amount,
  and refund details.
- **Admin analytics** — totals for trains, customers, active bookings, revenue, refunds,
  plus the top 5 routes by seats booked.
- **Hardening** — zod validation on every write/query, helmet, CORS with credentials,
  auth rate limiting, a central error handler, ownership checks, and snapshot booking
  fields so historical tickets never change.

## Tech stack

| Layer    | Tools                                                                                 |
| -------- | ------------------------------------------------------------------------------------- |
| Backend  | Node.js, Express 4, MongoDB, Mongoose, JWT, bcryptjs, zod, helmet, express-rate-limit |
| Frontend | React 18, Vite 6, React Router 6, Axios, Tailwind CSS v4, lucide-react                |
| Tooling  | npm workspaces, concurrently, nodemon                                                 |

## Project structure

```
.
├── package.json            # workspaces + root scripts
├── docker-compose.yml      # optional local MongoDB
├── server/
│   ├── .env.example
│   └── src/
│       ├── index.js        # connect DB + start server
│       ├── app.js          # Express app (security, routes, errors)
│       ├── seed.js         # admin + 4 trains
│       ├── config/         # env + Mongo connection
│       ├── models/         # User, Train, Booking
│       ├── middleware/     # auth, role guard, validation, rate limits, errors
│       ├── validation/     # zod schemas
│       ├── controllers/    # auth, trains, bookings, profile, admin
│       ├── routes/         # /api routers
│       └── utils/          # JWT, dates, async wrapper, ApiError
└── client/
    ├── vite.config.js      # Tailwind plugin + /api proxy
    └── src/
        ├── api/            # Axios instance
        ├── context/        # Auth + toast providers
        ├── components/     # layout, modals, forms, guards
        ├── pages/          # customer pages + admin pages
        └── utils/          # formatting + refund preview
```

## Prerequisites

- Node.js **18.18+** (verified on Node 22)
- npm 9+
- A MongoDB database — either:
  - **MongoDB Atlas** (recommended), or
  - local MongoDB / Docker: `docker compose up -d`

## Setup

### 1. Install dependencies

From the repository root:

```bash
npm install
```

This installs both workspaces (`server` and `client`) from the root.

### 2. Configure the server environment

A `server/.env` is created during scaffolding with a random `JWT_SECRET`. Replace
`MONGO_URI` with your database connection string. The full set of variables:

| Variable     | Required | Description                                    |
| ------------ | -------- | ---------------------------------------------- |
| `MONGO_URI`  | yes      | Atlas SRV string or local MongoDB URI          |
| `JWT_SECRET` | yes      | Long random string used to sign access tokens  |
| `PORT`       | no       | API port (default `5000`)                      |
| `CLIENT_URL` | no       | CORS origin (default `http://localhost:5173`)  |
| `NODE_ENV`   | no       | `development` or `production`                  |
| `COOKIE_SAME_SITE` | no | Cookie `SameSite` value: `lax`, `strict`, or `none` (default `lax` in development, `none` in production) |
| `COOKIE_SECURE` | no    | Force the `Secure` cookie flag (`true`/`false`); defaults to `true` in production and is always forced on for `SameSite=None` |

**Atlas example** (add your own database name before the `?`):

```env
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/train_ticket?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-string
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Before seeding, make sure the Atlas cluster has a database user and your current IP is on
the **Network Access** allowlist. The app creates the database and collections on first
write.

**Local Docker example:**

```env
MONGO_URI=mongodb://127.0.0.1:27017/train_ticket
```

```bash
docker compose up -d
```

If you start from scratch instead of editing the generated file, copy the template:

```bash
cp server/.env.example server/.env
```

### 3. Seed the database

```bash
npm run seed
```

The seed is idempotent and creates:

- **Admin:** `admin@railway.com` / `admin123`
- Four trains:

| Train no | Name              | Route            | Seats | Fare (₹) |
| -------- | ----------------- | ---------------- | ----- | -------- |
| 10101    | Jodhpur Exp       | Howrah → Jodhpur | 152   | 450      |
| 10102    | Mumbai Mail       | Gaya → Mumbai    | 182   | 650      |
| 10103    | Mahabodhi Express | Gaya → Delhi     | 73    | 840      |
| 10104    | Janshatabdi Exp   | Gaya → Patna     | 120   | 450      |

Re-running the seed resets the admin password to `admin123` and refreshes train
descriptions/fares, but **does not restore seats already sold**.

### 4. Run the app

```bash
npm run dev
```

- Frontend: <http://localhost:5173>
- API: <http://localhost:5000> (Vite proxies `/api` to it)

`npm run dev` starts the API and client together with `concurrently`. To run them
separately:

```bash
npm run dev:server
npm run dev:client
```

### 5. Try the flows

1. Log in as the admin, open **Manage Trains**, and confirm the four seeded trains.
2. Register a customer account (or use the Customer tab on the login page).
3. Book tickets from **Book Tickets**, complete the simulated payment, and print the
   e-ticket.
4. Cancel a booking from **My Bookings** — the dialog previews the exact refund.
5. Return to the admin dashboard to see revenue, refunds, and popular routes update.

## Scripts

| Command              | Description                                                    |
| -------------------- | -------------------------------------------------------------- |
| `npm run dev`        | Run API (`nodemon`) + Vite client together                     |
| `npm run dev:server` | API only                                                       |
| `npm run dev:client` | Client only                                                    |
| `npm run seed`       | Seed admin + four trains                                       |
| `npm run build`      | Production build of the client into `client/dist`              |
| `npm start`          | Start the API (production mode serves `client/dist` if present) |
| `npm run preview`    | Preview the built client                                       |

### Production build

```bash
npm run build
NODE_ENV=production npm start
```

With `NODE_ENV=production`, Express serves `client/dist` and falls back to `index.html`
for client-side routes, so the whole app runs at <http://localhost:5000>. Set
`CLIENT_URL` to the public origin and terminate TLS in front of the app (the auth cookie
is marked `secure` in production).

### Deploying the client separately (Vercel + Render)

The safest setup keeps the browser talking to **one origin**. Vercel proxies `/api` to
the Render API, so the session cookie stays first-party and works in every browser:

1. `client/vercel.json` already rewrites `/api/:path*` to the Render API. Update the
   destination if your API host differs.
2. Leave `VITE_API_URL` **unset** in the Vercel project (the client then uses `/api`,
   which hits the rewrite). If you must call the API directly instead, set
   `VITE_API_URL=https://<api-host>/api` and keep `COOKIE_SAME_SITE=none`,
   `COOKIE_SECURE=true` on the API — but Safari and some Chrome modes block
   third-party cookies, so the rewrite is strongly preferred.
3. On the API host set `CLIENT_URL` to the Vercel origin (e.g.
   `https://train-ticket-booking-ten.vercel.app`) and keep TLS enabled.

Deploy the **client** (`npm run build`, output `client/dist`) to Vercel and redeploy it
after pulling these changes — the previous deployment still bundled the absolute Render
URL, which is what caused the instant logout.

## REST API

All endpoints are prefixed with `/api`. Authentication uses the `token` httpOnly cookie;
`Authorization: Bearer <token>` is also accepted. Errors use:

```json
{ "message": "Human readable error", "errors": [{ "path": "field", "message": "…" }] }
```

### Auth — public, rate-limited (30 attempts / 15 min / IP)

| Method | Endpoint         | Description                                   |
| ------ | ---------------- | --------------------------------------------- |
| POST   | `/auth/register` | Create a **customer** account and sign in     |
| POST   | `/auth/login`    | Log in (email + password) and set the cookie  |
| POST   | `/auth/logout`   | Clear the auth cookie                         |
| GET    | `/auth/me`       | Current user (requires auth)                  |

### Trains — any authenticated user to read, `ADMIN` to write

| Method | Endpoint                        | Description                                                    |
| ------ | ------------------------------- | -------------------------------------------------------------- |
| GET    | `/trains?q=`                    | Filter by train number, name, or station (case-insensitive)    |
| GET    | `/trains/search?from=&to=`      | Exact case-insensitive station match; returns fare             |
| GET    | `/trains/:trainNo/availability` | Live seat count and fare                                       |
| POST   | `/trains`                       | Create a train (`ADMIN`)                                       |
| PUT    | `/trains/:trainNo`              | Update name/route/seats/fare; number is immutable (`ADMIN`)     |
| DELETE | `/trains/:trainNo`              | Delete a train (`ADMIN`); blocked if upcoming BOOKED tickets   |

### Bookings — `USER` only

| Method | Endpoint                | Description                                        |
| ------ | ----------------------- | -------------------------------------------------- |
| POST   | `/bookings`             | `{ trainNo, journeyDate, seats }` — reserves seats |
| GET    | `/bookings/mine`        | The signed-in customer's bookings                  |
| GET    | `/bookings/:pnr`        | E-ticket; owner only                               |
| POST   | `/bookings/:pnr/cancel` | Cancel and refund; owner only                      |

### Profile — any authenticated user

| Method | Endpoint           | Description                    |
| ------ | ------------------ | ------------------------------ |
| GET    | `/profile`         | Current profile                |
| PUT    | `/profile`         | Update name, address, phone    |
| PUT    | `/profile/password`| `{ oldPassword, newPassword }` |

### Admin — `ADMIN` only

| Method | Endpoint                | Description                                                     |
| ------ | ----------------------- | --------------------------------------------------------------- |
| GET    | `/admin/stats`          | `{ trains, customers, activeBookings, revenue, totalRefunded }` |
| GET    | `/admin/popular-routes` | Top 5 routes by seats in BOOKED bookings                        |
| GET    | `/admin/bookings`       | All bookings with customer email and refund                     |

### Quick API check (cookie jar)

```bash
curl -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@railway.com","password":"admin123"}'

curl -b cookies.txt http://localhost:5000/api/admin/stats
```

## Business rules

### Booking

- `seats >= 1`; the journey date must be a valid date that is not in the past; the train
  must exist.
- Seats are reserved with:

  ```js
  Train.findOneAndUpdate(
    { trainNo, seatsAvailable: { $gte: seats } },
    { $inc: { seatsAvailable: -seats } },
    { new: true }
  )
  ```

  A `null` result returns **409 “Not enough seats available”**, and the amount is computed
  server-side as `fare × seats`.
- If creating the booking fails after the seat decrement, the seats are incremented back
  (compensating rollback), so a standalone MongoDB deployment works too.

### Cancellation

- Only the owner may cancel, and only a `BOOKED` booking.
- `days = journeyDate − today` in whole calendar days.
- `days < 1` → **400 “Ticket cannot be cancelled on or after the journey date”**.
- Refund: **100%** of the amount when `days >= 3`, otherwise **50%**.
- The status flip is a conditional update (`status: 'BOOKED'`), so a concurrent second
  cancel returns 409 and seats are released exactly once.

### Refund summary

| Time before journey  | Refund                     |
| -------------------- | -------------------------- |
| 3 or more days       | 100%                       |
| 1–2 days             | 50%                        |
| Journey day or later | 0% — cancellation rejected |

### Stats

- **Revenue** = sum of `amount` for all `BOOKED` bookings.
- **Total refunded** = sum of `refund` across all bookings.
- **Active bookings** = count of `BOOKED` bookings.

## Security notes

- Passwords are hashed with bcrypt (10 rounds) and `passwordHash` is `select: false` and
  stripped from JSON.
- JWTs live in an httpOnly cookie (`sameSite=lax` in development, `none` + `secure` in
  production so a separately hosted client can authenticate; proxying `/api` keeps it
  first-party and is preferred). The token is verified on every request and the user is
  re-loaded so revoked/role-changed accounts are respected immediately.
- `helmet`, CORS limited to `CLIENT_URL` with credentials, JSON body size limits, and
  rate limiting on the whole API plus a stricter auth limiter.
- Every write/query is validated with zod; user-supplied regex input is escaped;
  booking/cancel ownership is enforced in the query itself.
- Simulated payments: card fields are never sent to the server, and only
  `{ trainNo, journeyDate, seats }` is submitted.

## Troubleshooting

| Symptom | Fix |
| ------- | --- |
| `MongoDB connection failed` | Check `MONGO_URI`; for Atlas add your IP to Network Access and confirm the DB user password. |
| Login succeeds but the session is lost on refresh | Keep the browser on one origin. In development use the Vite dev server (its `/api` proxy is same-origin). In production use the `client/vercel.json` rewrite so `/api` is proxied, instead of calling another host directly: a `SameSite=Lax` cookie is never sent on cross-site XHR. If you truly need a cross-origin API, set `VITE_API_URL` and `COOKIE_SAME_SITE=none` + `COOKIE_SECURE=true`, and expect Safari/third-party-cookie blocking. |
| `429 Too many authentication attempts` | The auth limiter allows 30 attempts per 15 minutes. Restart the dev server to clear the in-memory store. |
| `Cannot delete train … upcoming booked tickets` | Cancel the train's upcoming BOOKED bookings first. This is intentional. |
| Seed still shows old seats | Seats are `$setOnInsert` only; re-seeding intentionally keeps sold seats. Reset the database to restore them. |
| Production cookies not set | Serve over HTTPS and keep `NODE_ENV=production`; the cookie is `secure` and needs TLS. |

## Notes on Mongoose indexes

Unique indexes are created for `User.email`, `Train.trainNo`, and `Booking.pnr`. In
development Mongoose builds them automatically on connect. In production, either allow
auto-indexing or run `syncIndexes()` during deployment.

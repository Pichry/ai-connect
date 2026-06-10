# IBG CBC Backend

NestJS + Prisma + PostgreSQL API for the [IBG CBC frontend](../).

## Endpoints

All routes are prefixed with `/api`. Admin routes require a `Bearer <token>` from `POST /api/auth/login`.

| Method | Path                          | Auth  | Purpose                          |
| ------ | ----------------------------- | :---: | -------------------------------- |
| POST   | `/api/auth/login`             |   —   | Sign in (returns `{ token }`)    |
| POST   | `/api/contact`                |   —   | Submit a contact-form message    |
| GET    | `/api/contact`                | admin | List contact messages            |
| GET    | `/api/events`                 |   —   | List published events            |
| GET    | `/api/events?all=true`        |   —   | List all events (admin UI)       |
| GET    | `/api/events/:slug`           |   —   | Fetch a single event by slug     |
| POST   | `/api/events`                 | admin | Create an event                  |
| PATCH  | `/api/events/:id`             | admin | Update an event                  |
| DELETE | `/api/events/:id`             | admin | Delete an event                  |
| POST   | `/api/events/:slug/register`  |   —   | Register a user for an event     |
| POST   | `/api/members`                |   —   | Join — create a member profile   |
| GET    | `/api/members`                | admin | List members                     |
| POST   | `/api/donations/intent`       |   —   | Start a donation; returns hosted-checkout URL |
| POST   | `/api/donations/webhook`      |   —   | Flutterwave callback (verified by `verif-hash`) |
| GET    | `/api/donations/:txRef`       |   —   | Look up a donation's status      |
| GET    | `/api/donations`              | admin | List all donations               |

## Setup

```powershell
cd backend
npm install

# 1. Set up environment
copy .env.example .env
# Edit .env and fill in DATABASE_URL.

# 2. Generate an admin password hash and paste into .env (ADMIN_PASSWORD_HASH)
npm run hash-password -- "your-chosen-password"

# 3. Pick any long random string for JWT_SECRET in .env
#    (PowerShell: -join ((1..64) | % { [char[]]'abcdef0123456789'[(Get-Random -Max 16)] }))

# 4. Migrate + seed
npm run prisma:migrate -- --name init
npm run db:seed

# 5. Run
npm run start:dev
```

API: <http://localhost:4000/api>. Admin dashboard: <http://localhost:5173/admin/login> after the frontend dev server is running.

### Frontend wiring

`VITE_API_BASE` controls where the frontend sends requests — defaults to `http://localhost:4000/api`. Override in the project-root `.env` if your backend runs elsewhere.

## Project structure

```
backend/
  prisma/
    schema.prisma            # ContactMessage, Event, EventRegistration, Member
    seed.ts                  # Demo events for first run
  scripts/
    hash-password.ts         # bcrypt hash generator for ADMIN_PASSWORD_HASH
  src/
    main.ts                  # Bootstrap, CORS, validation, helmet
    app.module.ts
    prisma/                  # Global PrismaService
    modules/
      auth/                  # JWT login + AdminGuard (single admin from env)
      contact/               # POST /contact (public), GET /contact (admin)
      donations/             # Flutterwave hosted checkout + webhook
      events/                # CRUD + /events/:slug/register
      members/               # POST /members (public), GET /members (admin)
```

## Donations (Flutterwave) — how it works

1. Frontend calls `POST /api/donations/intent` with donor info and amount (in the **smallest currency unit** — `$25.00` → `2500`, `RWF 5000` → `5000`).
2. Backend creates a `Donation` row with `status: PENDING` and a generated `txRef`, then calls Flutterwave's Standard API to get a hosted-checkout `link`.
3. Frontend redirects the donor to that link. They pay (card / MTN MoMo / Airtel / bank transfer).
4. Flutterwave POSTs to `/api/donations/webhook` with a `verif-hash` header. Backend re-verifies the transaction via Flutterwave's `/transactions/:id/verify` (don't trust the webhook body alone), checks amount + currency match, then updates the row to `SUCCEEDED` / `FAILED`.
5. Flutterwave redirects the donor back to `DONATION_REDIRECT_URL` (e.g. `/donate?status=successful&tx_ref=...`). The frontend can call `GET /api/donations/:txRef` to confirm the final status.

### Setting up Flutterwave

1. Sign up at <https://dashboard.flutterwave.com> (free; sandbox keys ship by default).
2. Settings → API → copy the **Secret Key** (starts with `FLWSECK_TEST-` in sandbox).
3. Settings → Webhooks → set the URL to `https://your-domain/api/donations/webhook` and pick any string as the **Secret hash** — paste the same string into `FLUTTERWAVE_WEBHOOK_HASH` in `.env`.
4. Paste the secret key into `FLUTTERWAVE_SECRET_KEY`.
5. Restart the server.

For local development, expose your backend to the internet so Flutterwave can reach the webhook — `ngrok http 4000` works well. Use the public URL in the Flutterwave dashboard.

## Next steps

- Email delivery for the contact form (Nodemailer + SMTP) inside `ContactService.create`.
- Email receipts to donors after `SUCCEEDED` webhook fires.
- Uploads module for the gallery (S3-compatible storage or local disk).
- Rate-limit the public POST endpoints (`@nestjs/throttler`).

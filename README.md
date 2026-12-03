# Melody Cards

An invitation-card ecommerce storefront built with Next.js (App Router), local MongoDB and Tailwind CSS.

- Public storefront: animated home page, collections, card detail pages, cart
- No online payment — customers add cards to a cart and send their selection as a WhatsApp message to enquire
- Email sign-in via a 6-digit OTP code (no passwords, no third-party auth provider)
- Admin dashboard (restricted to allow-listed emails) to upload card images, and create/delete cards and categories
- Card images are SVGs, stored as base64 data URIs directly in MongoDB — no separate file storage needed

## 1. Prerequisites

- Node.js
- A local MongoDB server running (e.g. `brew services start mongodb-community` on macOS, or run `mongod` directly).
  This app expects it at `mongodb://localhost:27017` by default.

## 2. Configure environment variables

Copy `.env.local.example` to `.env.local`:

```
MONGODB_URI=mongodb://localhost:27017/melody-cards
SESSION_SECRET=              # generate with: openssl rand -base64 32
ADMIN_EMAILS=                # comma-separated admin emails
NEXT_PUBLIC_ADMIN_EMAILS=    # same list — only controls showing the "Admin" link in the UI
SMTP_HOST=                   # leave blank locally — OTP codes are logged to the server console instead
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM="Melody Cards <melodycards@gmail.com>"
NEXT_PUBLIC_WHATSAPP_NUMBER= # WhatsApp business number, digits only, with country code
NEXT_PUBLIC_SITE_URL=        # http://localhost:3000 locally, your real domain in production
```

Two admin emails are already set as defaults: `kaviyarasan94mk@gmail.com` and
`melodyweddingcards27@gmail.com`. To add more, update `ADMIN_EMAILS` and `NEXT_PUBLIC_ADMIN_EMAILS`.

### Sending real OTP emails

Leave `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` blank to develop locally — every OTP is printed to the terminal
running `npm run dev` instead of being emailed. To send real emails (e.g. from a `melodycards@gmail.com`
account):

1. Turn on 2-Step Verification on that Google account.
2. Generate an App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
3. Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER=melodycards@gmail.com`,
   `SMTP_PASS=<the 16-character app password>`.

Any other SMTP provider (Resend, Mailtrap, Brevo, etc.) works the same way — just set its host/port/user/pass.

## 3. Set up the database

```bash
npm install
npm run seed
```

This creates the required MongoDB indexes (unique category slugs, a TTL index so OTP codes auto-expire after
10 minutes) and seeds four starter categories. Safe to re-run any time.

## 4. Run locally

```bash
npm run dev
```

Visit `http://localhost:3000`. To sign in as admin: go to `/login`, enter an admin email, check your
terminal (or inbox, once SMTP is configured) for the 6-digit code, and enter it. An **Admin** link then
appears in the header leading to `/admin`.

## How auth works

There's no third-party auth provider. `/login` posts to `/api/auth/request-otp`, which generates a 6-digit
code, hashes and stores it in MongoDB's `otps` collection with a 10-minute expiry, and emails it (or logs it,
if SMTP isn't configured). Submitting the code posts to `/api/auth/verify-otp`, which checks it against the
hash and — on success — issues a signed JWT session cookie (`src/lib/auth/session.ts`, using `jose`). Every
admin server action (`src/app/admin/actions.ts`) independently re-checks the session against the
`ADMIN_EMAILS` allow-list before touching the database — the client-side "Admin" link is just UI convenience,
not the security boundary.

## Project structure

- `src/app` — routes (storefront pages, `/login`, `/api/auth/*`, `/admin`)
- `src/components` — UI components (`Header`, `CartDrawer`, `CardTile`, `home/*`, `admin/*`)
- `src/lib` — MongoDB client (`mongodb.ts`), data-fetching helpers (`data.ts`), OTP + session auth
  (`auth/otp.ts`, `auth/session.ts`, `auth/mailer.ts`), cart store (Zustand), WhatsApp link builder, admin
  email allow-list helpers
- `scripts/seed.mjs` — creates indexes and seeds starter categories

## Deploying

Since this now depends on a MongoDB server and local SMTP-sendable email, deploying means:

1. A MongoDB instance reachable from your host (MongoDB Atlas free tier works, or your own server).
2. Real SMTP credentials set in your host's environment variables.
3. `NEXT_PUBLIC_SITE_URL` and `SESSION_SECRET` set per environment (use a different `SESSION_SECRET` in
   production than in development).

## Design

The brand leans into the "Melody" name with a recurring musical-staff motif and a navy/peach/vermilion
palette on warm invitation paper — a deliberately different visual language from typical maroon/floral
wedding-card sites.

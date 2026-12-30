# চা কই? (Cha koi?)

A bilingual (Bangla-focused + English) community platform for discovering, mapping, and reviewing the best **cha** and **coffee** spots across Bangladesh — inspired by the clean, interactive spirit of `unseenbangladesh.com`.

## Features

- **Public Discovery & Search**: Anyone can browse and filter spots across Bangladesh by area, district, spot type, drink category, or **dudh cha milk type** (condensed milk, powder milk, real cow milk).
- **Live Interactive Map**: Powered by Leaflet + OpenStreetMap (free, **no API key needed**) — browse pinned spots across Bangladesh, view a live map on every spot page, and drop a pin or use GPS when adding a spot.
- **Dudh Cha Milk Breakdown**: Specifically track whether a spot serves **Condensed Milk (কনডেন্সড মিল্ক)**, **Powder Milk (গুঁড়া দুধ)**, or **Real Cow Milk (খাঁটি গরুর দুধ)** — any combination, each with its own price per cup (৳).
- **Easy & Low-Friction Add Form**: Only **Spot Name** and **Area** are mandatory. Exact address, opening/closing hours, photos, map pin, and menu items are all optional.
- **Bilingual (`বাংলা` / `EN`)**: Bangla-focused default with an instant toggle in the header and clear bilingual menus/hints.
- **Simple & Secure Accounts**: Anyone can view spots. Registering takes seconds (name, email, password) to add spots, upload photos, or post reviews.
  - Passwords hashed with Node `crypto.scrypt` + per-user random salt + timing-safe comparison.
  - Opaque session tokens stored **SHA-256 hashed** in PostgreSQL, delivered in `HttpOnly; SameSite=Lax; Secure` cookies.
  - Zod server-side validation, Drizzle parameterized queries (no SQL injection), safe DOM Leaflet popups (no XSS), origin CSRF checks, and security headers in `next.config.ts`.

## Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 (`Noto Sans Bengali` + `Plus Jakarta Sans`)
- **Database**: Neon (Lakebase Postgres) + Drizzle ORM
- **Maps**: Leaflet + OpenStreetMap / CartoDB Voyager tiles (zero API keys)
- **Image Uploads**: Vercel Blob (production) with strict MIME/size validation + local `/public/uploads` fallback in development + optional image URL paste
- **Hosting**: Vercel (native zero-config deployment)

## Local Setup

1. **Install Node.js** (if not installed yet on Arch Linux):
   ```bash
   sudo pacman -S nodejs npm
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   Set `DATABASE_URL` to your Neon / PostgreSQL connection string.
4. **Push database schema & seed authentic Bangladesh spots**:
   ```bash
   npm run db:push
   npm run db:seed
   ```
   Seed creates a demo user (`demo@chakoi.bd` / `ChaLover123!`) and 7 sample spots across Dhaka, Sreemangal, Chattogram, Sylhet, and Rajshahi.
5. **Run the dev server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel (2 minutes)

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Add a **Neon Postgres** database from the Vercel Marketplace (sets `DATABASE_URL` automatically).
4. Optionally add **Vercel Blob** storage (sets `BLOB_READ_WRITE_TOKEN` automatically for photo uploads).
5. Deploy!
6. Run schema push & optional seed once against production `DATABASE_URL`:
   ```bash
   DATABASE_URL="your-prod-url" npm run db:push
   DATABASE_URL="your-prod-url" npm run db:seed
   ```

## Security Checklist Before Going Live

- Ensure `DATABASE_URL` uses `sslmode=require`.
- Never commit `.env` or `.env.local` (already gitignored).
- Enable Vercel Blob (`BLOB_READ_WRITE_TOKEN`) if you want direct photo uploads in production.
- Optionally add rate limiting on `/api/auth/login` and `/api/auth/signup` (e.g., Upstash Redis) as traffic grows.

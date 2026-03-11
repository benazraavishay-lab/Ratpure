# Rapture MVP

Mobile-first social platform focused on real-life moments.

## Stack

- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- Supabase (Auth + PostgreSQL)
- Prisma ORM
- React Query
- Zustand

## Project Structure

```text
app/
  (auth)/
    login/
    signup/
  api/
    acceptJoin/
    createMoment/
    feed/
    joinMoment/
    leaveMoment/
    profile/
    rejectJoin/
    requests/
    session/
    submitFeedback/
  create/
  feed/
  profile/
  requests/
components/
hooks/
lib/
prisma/
store/
types/
```

## Environment

Copy template and fill values:

```bash
cp .env.local.example .env.local
```

Required keys:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
DATABASE_URL=
ADMIN_EMAIL=
```

## Run locally

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

## Auth flow

- Signup/login with Supabase Auth
- Session persisted client-side by Supabase SDK
- Zustand stores session user/access token
- Private routes are protected with `AuthGuard`
- Set `ADMIN_EMAIL` to auto-promote that account to admin on login/signup sync

## Core MVP features

- Profile create/edit with photo upload (data URL for MVP)
- Create moments
- Feed of upcoming moments sorted by nearest date/time
- Join request creation
- Host request management (accept/reject)
- Leave moment
- Post-moment feedback and reputation score updates

## Admin account (MVP)

Set `ADMIN_EMAIL` in `.env.local` to the email address that should be admin.

Example:

```env
ADMIN_EMAIL=founder@rapture.app
```

When this account signs up or logs in, the backend auto-assigns `role=ADMIN`.

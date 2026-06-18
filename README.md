# wuf-web

Next.js 16 webapp for WUF — auth, a resumable 5-block onboarding wizard (with
three breed-entry paths), a profile editor, a chat UI over the assistant API,
and a read-only admin panel. Talks to Supabase directly for auth + profile CRUD
(RLS-protected) and to `wuf-api` for the assistant. UI in Spanish.

Design: `../docs/superpowers/specs/2026-06-18-wuf-v1-design.md`
Plan: `../docs/superpowers/plans/2026-06-18-wuf-web.md`

## Layout

```
src/
  proxy.ts                 Next 16 route guard (was "middleware"): session + auth redirect
  lib/
    supabase/client.ts     browser client
    supabase/server.ts     server client (cookies)
    api.ts                 fetch wrapper to wuf-api (/chat, /greeting, /breed/identify)
    profile.ts             profile CRUD against Supabase
    schemas.ts             zod schemas per onboarding block
  app/
    login, register        email + Google auth
    auth/callback          OAuth code exchange
    onboarding/            wizard shell + page router + steps/
    chat/                  chat over the assistant API
    profile/               editor
    admin/                 read-only user list (admins allowlist)
  components/
    WizardStepper, BreedPicker, ChatWindow
tests/                     vitest unit tests
e2e/                       Playwright happy path (opt-in)
```

## Local development

```bash
npm install
cp .env.local.example .env.local   # fill in Supabase + NEXT_PUBLIC_API_URL
npm run test                       # unit tests (vitest)
npm run dev                        # http://localhost:3000
```

`NEXT_PUBLIC_*` vars are inlined at build time — after editing `.env.local`,
restart `npm run dev` (or rebuild) for changes to take effect.

To use the app end-to-end you need: a Supabase project with the `wuf-api` schema
applied + email/Google auth enabled, and a running `wuf-api` (the assistant).

## Environment variables

| Var                             | Purpose                                  |
|---------------------------------|------------------------------------------|
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL                     |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/publishable key (browser)  |
| `NEXT_PUBLIC_API_URL`           | wuf-api base URL                         |

## Tests

- `npm run test` — vitest unit tests (schemas, API client, WizardStepper, BreedPicker).
- `npm run e2e` — Playwright register→onboard→chat. Needs a running app + Supabase
  (email auth) + `wuf-api`.

## Deploy (Railway)

Railway builds with `npm run build` and serves with `npm run start`. Set
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
`NEXT_PUBLIC_API_URL` (the deployed `wuf-api` URL) as service variables. Point
the Supabase Site URL + Google OAuth redirect at the Railway domain
(`/auth/callback`).

# CoachSpace — Setting up Supabase and the other services

> What has to exist outside the repository, who does each step and how. The owner's steps are clicks in a
> browser; everything with commands is done by Claude. Nothing here costs money unless it says so.
> Screens of these services change: if a name below does not match what you see, the implementer reads the
> service's current documentation instead of guessing.

## 1. Supabase — development project

### Owner (about ten minutes, once)

1. Go to supabase.com and create an account (signing in with GitHub is the quickest).
2. Create an organisation if asked (free plan).
3. Create a **new project**:
   - Name: `coachspace-dev`
   - Database password: let Supabase generate one and **save it in your password manager**.
   - Region: one in the **European Union** (for example Frankfurt).
   - Plan: Free.
4. Tell Claude the project is ready. Claude asks, through a secure form (never in the chat), for one thing:
   an **access token** of your Supabase account (Account preferences → Access Tokens → Generate new token).
   With it Claude finds the project, applies the database and reads the public keys.
5. Approve the one network change Claude proposes (the project's address), so the app can be tested against it.

### Implementer (Claude), after the owner's steps

1. SQL goes through the Management API (`POST https://api.supabase.com/v1/projects/<ref>/database/query`); the
   proxy adds the token. Apply each migration in a transaction and record it in
   `supabase_migrations.schema_migrations (version, name)`, so the Supabase CLI agrees about what is applied.
2. Run `supabase/setup/after_migrations.sql` (enables pg_cron itself, live updates for chat and answers, the
   reminder job and, in part 3, the push webhook). Before part 3: put a long random value in the Vault as
   `push_webhook_secret` and the project address as `project_url`, give the same secret to the functions as
   `PUSH_WEBHOOK_SECRET` (`POST /v1/projects/<ref>/secrets`), and deploy the function:
   `npx supabase functions deploy send-push --remote=<ref> --no-verify-jwt --use-api --yes` (the CLI asks for
   `--yes` before changing a hosted project; give it only for the development project). The secret is never
   written down anywhere else.
3. Run the access tests on the project inside a transaction that is rolled back: send `begin;`, the contents of
   `supabase/tests/access_test.sql` without its `\` lines, and `rollback;`. Nothing is left behind.
4. **Sign-in settings** (`PATCH /v1/projects/<ref>/config/auth`): `mailer_otp_length` 6, `mailer_otp_exp` 900.
   The email template (`supabase/setup/email/code.html`, English, Spanish and Dutch, shows `{{ .Token }}`) can
   only be set once a custom email provider is configured (O-013); then set it for both the magic-link and the
   confirmation template.
5. **Allowed addresses:** add the preview host and, later, the domain to the allowed redirect addresses.
6. Check that the storage bucket `team-documents` exists and is private (migration 4 creates it).
7. Generate TypeScript types into `src/data/supabase/database.types.ts`
   (`GET /v1/projects/<ref>/types/typescript?included_schemas=public`).
8. Put only the **public** values in the app's environment: `EXPO_PUBLIC_SUPABASE_URL`,
   `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the `sb_publishable_…` key). Names go in `.env.example`; values in
   `.env.local` (ignored by Git; add `SUPABASE_PROJECT_REF` there for the integration check), in the preview
   host's settings and in EAS environment variables.
9. Read the free plan's current limits (project pausing after inactivity, database and file size, email
   sending rate) and write the ones that matter into `ARCHITECTURE.md` §12 with the date checked.
10. Run the integration check: `npm run build:web:supabase`, then
    `NODE_USE_ENV_PROXY=1 npm run test:integration`. It creates two throwaway accounts, checks isolation through
    the public API and in the real web build, and deletes everything it created (files through the storage
    service, which refuses direct deletion).

**Free plan facts checked on 30 Nov 2026:** the built-in email service sends at most 2 emails per hour and its
email text cannot be changed; new projects do not grant table privileges to signed-in users (migration 5 does).

**Never** put the service-role key or the database password in the app, in Git or in a preview host. They
live only in the Claude environment's secrets and in Supabase function secrets.

### Granting Coach Pro by hand (beta)

In the SQL editor of the project, for the account's id:

```sql
insert into public.entitlements (user_id, feature, source) values ('<user id>', 'library', 'beta');
```

### Erasing a removed player's history on request

A destructive operation: only with the owner's explicit approval, in the SQL editor, for one member id:

```sql
delete from public.members where id = '<member id>' and left_at is not null;
```

Answers, attendance, squad places and lift seats of that member are deleted with it.

## 2. Supabase — production project

Created in phase 6, **only with the owner's approval**, as a separate project (`coachspace`), same region,
same steps. Migrations are applied to development first, then to production. No test data in production.

## 3. Expo (EAS)

| Step | Who |
|---|---|
| Create a free Expo account at expo.dev | Owner (clicks) |
| Give Claude access: an access token through the secure form | Owner (clicks) |
| Link the project to the account, configure build profiles and environment variables | Implementer |
| Android test builds: installable from a link or QR, no store account needed | Implementer builds; owner installs |
| iOS test builds: need the Apple Developer Program (O-005); until then iPhones use the web version | — |

## 4. Preview hosting (authorised, D-028)

The web build is published to a free static host so the owner has a permanent link for each delivery.
The implementer picks the simplest free option that needs the fewest accounts (EAS Hosting, since an Expo
account is needed anyway; otherwise Vercel), checks its free limits, and sets it up. Previews are not a public
product site: no search indexing, and the example-data build by default.

## 5. Stores (not approved yet, O-005)

| Service | Cost | Needed for |
|---|---|---|
| Apple Developer Program | 99 $ per year | TestFlight, any installation on iPhones, push notifications on iOS |
| Google Play Console | 25 $ once | Testing tracks and publishing on Google Play (test builds by link work without it) |

When approved: the owner creates each account (identity checks can take days — start early), then gives
Claude access through the services' own invitation or key mechanisms.

## 6. Later

| Thing | When |
|---|---|
| Domain name (O-010) | Before the beta: invitation links that open the app; sender address for emails |
| Email sending service | Only if Supabase's built-in email limits block sign-in for real users; needs the owner's approval if it costs |
| Privacy notice and terms (O-011) | Before the beta; shown at sign-in and in Your account |

## 7. What is configured where (keep this table true)

| Setting | Where | Status |
|---|---|---|
| Supabase development project | supabase.com | Created 30 Nov 2026: `coachspace-dev`, ref `hghvcqjttwbrjqwrwrry`, eu-central-1 (Frankfurt), free plan, PostgreSQL 17 |
| Migrations applied to development | Management API | Yes, 1–8, recorded in `supabase_migrations.schema_migrations` |
| `after_migrations.sql` run on development | Management API | Yes: live updates for chat and answers; reminder job every 15 minutes (runs checked 1 Dec 2026); push webhook (pg_net) |
| Edge Function `send-push` | Supabase (development) | Deployed 1 Dec 2026, without JWT check; `PUSH_WEBHOOK_SECRET` in function secrets and the Vault |
| Push credentials (Android: Firebase Cloud Messaging key in EAS; iOS: Apple, O-005) | expo.dev | Not yet: needs the owner's Firebase project (clicks) |
| Sign-in code | Auth settings | 6 digits, valid 15 minutes. **Email text not changeable** on the free plan with the built-in email service: the email carries a link, not the code (O-013) |
| Public app variables | `.env.local` in the Claude environment | Yes (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`); preview host and EAS: not yet |
| Secrets | Claude environment | Supabase access token saved as a network secret for `api.supabase.com` (the proxy adds it; nobody sees it). The database password is not needed: SQL runs through the Management API |
| Expo account and project link | expo.dev | Yes: organisation `coachspace`, project `@coachspace/coachspaceproject` (owner's account `aaron_john_h`). Access token saved as a network secret for `api.expo.dev` |
| Preview host | EAS Hosting (preview deployments only, never `--prod`) | Yes: https://coachspaceproject--demo.expo.app (example data) and https://coachspaceproject--dev.expo.app (development project). `npm run preview:demo` / `preview:dev` with `EXPO_TOKEN=proxy-injected` and `NODE_USE_ENV_PROXY=1` |
| Apple / Google accounts | — | Not approved |
| Production project | — | Not created |

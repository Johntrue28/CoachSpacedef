# CoachSpace — Progress

> The single place that says what is done, what is in progress and what is next. **Update it at the end of
> every working session**, before the summary to the owner. Keep it short: facts, not narrative.

## Now

| | |
|---|---|
| Current phase | **4 — Notifications and reminders**: built and checked against the real project up to the push service; not yet on a phone |
| Waiting on the owner | Review phase 4 in the preview. To finish phase 4 on a phone: the sign-in email (D-032, deferred), a Firebase project for Android pushes (clicks), and permission for Claude to start Android builds on Expo. Go-ahead for phase 5 |
| Branch | `claude/eager-bohr-jyxsbp`. Phases 0–3 merged into `main` (PR #1, PR #2); phase 4 is on the branch, a pull request when the owner asks |
| Last verified | 1 Dec 2026: `npm run check` (lint, types, 53 unit tests, web build), 22 browser tests, database tests locally and on the hosted project (rolled back), integration check (76 checks: push chain from the database to the Expo push service, automatic reminder, scheduler). Not verified: a push arriving on a phone and opening its screen; sign-in by email code (D-032) |

## Phases

Status: ☐ not started · ◐ in progress · ☑ done (owner approved) · ⏸ blocked

| Phase | Status | Notes |
|---|---|---|
| 0 Foundation hardening | ◐ | Built, including the permanent preview host; CI green on PR #1; awaiting owner review |
| 1 Backend bring-up and sign-in | ◐ | Project set up, migrations 1–5 applied, sign-in screens and Supabase repository built, integration check passes. Blocked: the code email (O-013). Not done: device builds (needs Expo account) |
| 2 Teams, joining, roster | ◐ | Built; merged (PR #2); awaiting owner review |
| 3 Events, availability, Home, Calendar | ◐ | Built; merged (PR #2); awaiting owner review |
| 4 Notifications and reminders | ◐ | Built: texts in three languages, list and bell, send-push and webhook, permission, routing, reminders; migration 8. Phone check blocked: D-032, Firebase, build permission |
| 5a Register · 5b Announcements · 5c Chat · 5d Documents | ☐ | |
| 6 Beta readiness | ☐ | Needs O-005, O-010, O-011, O-012 |
| 7a Statistics · 7b Notes · 7c Lifts · 7d Tasks · 7e Squad · 7f Polls | ☐ | Checkpoint mid-January |
| 8 Coach Pro | ☐ | |
| 9 Beta | ☐ | |

## What exists today (audit of 15 November 2026)

| Area | State | Detail |
|---|---|---|
| Design tokens, fonts, icons | Done | `src/theme/`; mirrors Penpot. Each font weight imported from its own path |
| Base components | Done | `Text`, `Touchable`, `Button`, `Tag`, `Avatar`, `AnswerBadge`, `AnswerStats`, `Divider`, `EventRow`, `PersonRow`, `Section`, `Screen`, `ScreenHeader`, `StateView`, `TopBar`, `TabBar` |
| Missing components | To build with their features | Slide to answer, segmented switch, form field, sheet, toggle pair (register), menu row, unread dot |
| Translations | Done for existing screens | English, Spanish, Dutch (not yet reviewed by a native speaker); device language on first launch; choice remembered on the device; parity checked by a unit test |
| Navigation | Phase 2 done | Stage-based root: sign in → code → name → create or join a team (or wait for approval) → five tabs; Event; team switcher; Team settings, roster and join-request screens; invitation links at every stage |
| Screens on example data | Partial, coach only | Home (no bell, no "Needs you", no announcement), Calendar (list only), Event (who's coming + remind), Team (players only), Chat (no announcements, no delete), More (language only) |
| Player and guardian views | Started | Roles are known per team (`Me`); coach-only controls are hidden for others; the player's own answer control comes in phase 3 |
| Data layer | Both sources | `Repository` (auth, teams, events, messages) implemented for example data and for Supabase; TanStack Query hooks in `src/features/`; `EXPO_PUBLIC_DATA_SOURCE` chooses |
| Domain rules | Tested | Totals, initials, formatting, countdown, with unit tests |
| Database | Applied to development | 6 migrations, 35 tables, 116 access checks, run locally, in CI and on the hosted project |
| Backend services | Partial | Supabase project with database, files, live updates and the reminder job. Sign-in works except the code email (O-013). No push notifications yet |
| Tests | In place | Jest + Testing Library (28), Playwright on the example-data build (13), database (116), integration against development (43) |
| CI | Three jobs, green on PR #1 | check (lint, types, unit tests, web build), end-to-end, database. The integration check runs only in the Claude environment (it needs the project's token) |
| Builds | Web only | iOS and Android never run |
| Preview | Permanent | https://coachspaceproject--demo.expo.app (example data) and https://coachspaceproject--dev.expo.app (development project; sign-in waits for D-032) |
| Penpot | 17 phone screens, 8 components, 23 icons | Updates listed in `UX_SPECIFICATION.md` §7 |

## Session log (newest first; one or two lines each)

| Date | Who | What |
|---|---|---|
| 2026-12-01 | Opus | Phase 4: notification words shared by app and server, list and bell, send-push deployed with a pg_net webhook, permission card, push routing, reminder-sent for an hour, automatic reminder checked; migration 8. A failing webhook once blocked event creation; made non-blocking. |
| 2026-11-30 | Opus | Phase 3: new and edit event (repeat, this/following, cancel, restore, delete), slide to answer, coach-recorded answers, live totals, role-aware Home, Calendar list and month; migration 7 (coaches clear answers). The integration check found the example data cancelling a series differently from the database; fixed. |
| 2026-11-30 | Opus | Phase 2: teams, switcher, settings, roster, invitations and join requests; migration 6; web build switched to server output after finding that hosted invitation links gave "not found" (A-019); fixed an example-data id clash that approved the wrong request. |
| 2026-11-30 | Opus | Phase 1: Supabase project set up and checked; sign-in screens; found that new projects grant no table privileges (migration 5) and that the free plan's email cannot carry the code (O-013). |
| 2026-11-30 | Opus (implementer) | Phase 0 built: leftovers removed, Dutch, TanStack Query, unit and end-to-end tests, CI, error boundary. Found and fixed two accessibility bugs on the web (selected tab and chosen language were not announced). |
| 2026-11-15 | Fable (architect) | Product definition closed: nine documents, four migrations with tests, audit, handoff. |
| 2026-11-15 | Fable | App foundation and first coach screens on example data (D-012). |
| 2026-11-15 | Fable | Penpot: tokens, components, 17 phone screens. |

## Open questions for the owner

See `DECISIONS.md` §2 (O-003, O-004, O-005, O-010, O-011, O-012).

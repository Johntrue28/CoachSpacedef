# CoachSpace — Progress

> The single place that says what is done, what is in progress and what is next. **Update it at the end of
> every working session**, before the summary to the owner. Keep it short: facts, not narrative.

## Now

| | |
|---|---|
| Current phase | **1 — Backend and sign-in**: built and checked against the real project; real sign-in blocked by the email question (O-013) |
| Waiting on the owner | Go-ahead for phase 2; review phases 0 and 1 in the permanent preview. Deferred by the owner: domain and email account for sign-in codes (D-032) — real sign-in stays blocked until then, and must be done before the beta |
| Branch | `claude/eager-bohr-jyxsbp` (no pull request open; `main` has only the first skeleton) |
| Last verified | 30 Nov 2026: `npm run check` (lint, types, 21 unit tests, web build), 7 end-to-end tests, database tests (112 checks) locally **and on the hosted project** (rolled back), integration check against `coachspace-dev` (23 checks, including the real web build). Sign-in by email code itself is not verified: the email does not carry the code yet (O-013) |

## Phases

Status: ☐ not started · ◐ in progress · ☑ done (owner approved) · ⏸ blocked

| Phase | Status | Notes |
|---|---|---|
| 0 Foundation hardening | ◐ | Built, including the permanent preview host; CI green on PR #1; awaiting owner review |
| 1 Backend bring-up and sign-in | ◐ | Project set up, migrations 1–5 applied, sign-in screens and Supabase repository built, integration check passes. Blocked: the code email (O-013). Not done: device builds (needs Expo account) |
| 2 Teams, joining, roster | ☐ | |
| 3 Events, availability, Home, Calendar | ☐ | |
| 4 Notifications and reminders | ☐ | |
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
| Navigation | Partial | Stage-based root: sign in → code → name → create team → five tabs and Event. No team switcher yet, no invitation flow |
| Screens on example data | Partial, coach only | Home (no bell, no "Needs you", no announcement), Calendar (list only), Event (who's coming + remind), Team (players only), Chat (no announcements, no delete), More (language only) |
| Player and guardian views | Missing | Nothing role-aware yet |
| Data layer | Both sources | `Repository` (auth, teams, events, messages) implemented for example data and for Supabase; TanStack Query hooks in `src/features/`; `EXPO_PUBLIC_DATA_SOURCE` chooses |
| Domain rules | Tested | Totals, initials, formatting, countdown, with unit tests |
| Database | Applied to development | 5 migrations, 35 tables, 112 access checks, run locally, in CI and on the hosted project |
| Backend services | Partial | Supabase project with database, files, live updates and the reminder job. Sign-in works except the code email (O-013). No push notifications yet |
| Tests | In place | Jest + Testing Library (21), Playwright on the example-data build (7), database (112), integration against development (23) |
| CI | Three jobs, green on PR #1 | check (lint, types, unit tests, web build), end-to-end, database. The integration check runs only in the Claude environment (it needs the project's token) |
| Builds | Web only | iOS and Android never run |
| Preview | Permanent | https://coachspaceproject--demo.expo.app (example data) and https://coachspaceproject--dev.expo.app (development project; sign-in waits for D-032) |
| Penpot | 17 phone screens, 8 components, 23 icons | Updates listed in `UX_SPECIFICATION.md` §7 |

## Session log (newest first; one or two lines each)

| Date | Who | What |
|---|---|---|
| 2026-11-30 | Opus | Phase 1: Supabase project set up and checked; sign-in screens; found that new projects grant no table privileges (migration 5) and that the free plan's email cannot carry the code (O-013). |
| 2026-11-30 | Opus (implementer) | Phase 0 built: leftovers removed, Dutch, TanStack Query, unit and end-to-end tests, CI, error boundary. Found and fixed two accessibility bugs on the web (selected tab and chosen language were not announced). |
| 2026-11-15 | Fable (architect) | Product definition closed: nine documents, four migrations with tests, audit, handoff. |
| 2026-11-15 | Fable | App foundation and first coach screens on example data (D-012). |
| 2026-11-15 | Fable | Penpot: tokens, components, 17 phone screens. |

## Open questions for the owner

See `DECISIONS.md` §2 (O-003, O-004, O-005, O-010, O-011, O-012).

# CoachSpace — Progress

> The single place that says what is done, what is in progress and what is next. **Update it at the end of
> every working session**, before the summary to the owner. Keep it short: facts, not narrative.

## Now

| | |
|---|---|
| Current phase | **0 — Foundation hardening**: built except the permanent preview host; waiting for the owner's review |
| Waiting on the owner | Review phase 0 in the preview; create the Supabase project (blocks phase 1); create a free Expo account (blocks the permanent preview host) |
| Branch | `claude/eager-bohr-jyxsbp` (no pull request open; `main` has only the first skeleton) |
| Last verified | 30 Nov 2026: `npm run check` (lint, types, 21 unit tests, web build), 5 end-to-end tests and the database tests (108 checks) pass locally; preview walked through at phone size in English and Dutch. The new CI jobs have not run on GitHub yet (no pull request) |

## Phases

Status: ☐ not started · ◐ in progress · ☑ done (owner approved) · ⏸ blocked

| Phase | Status | Notes |
|---|---|---|
| 0 Foundation hardening | ◐ | Built; awaiting owner review. Open: permanent preview host (needs an Expo account) |
| 1 Backend bring-up and sign-in | ⏸ | Needs the Supabase project |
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
| Navigation | Partial | Five tabs and the event screen. No sign-in, no team switcher, no stack screens besides Event |
| Screens on example data | Partial, coach only | Home (no bell, no "Needs you", no announcement), Calendar (list only), Event (who's coming + remind), Team (players only), Chat (no announcements, no delete), More (language only) |
| Player and guardian views | Missing | Nothing role-aware yet |
| Data layer | Ready for phase 1 | `Repository` split by area (teams, events, messages); TanStack Query hooks in `src/features/`; source chosen by `EXPO_PUBLIC_DATA_SOURCE` (only `demo` exists) |
| Domain rules | Tested | Totals, initials, formatting, countdown, with unit tests |
| Database | Written, tested locally, **not applied anywhere** | 4 migrations, 35 tables, 108 access checks, CI job |
| Backend services | Missing | No Supabase project, no sign-in, no notifications, no files |
| Tests | In place | Jest + Testing Library (21 tests), Playwright end-to-end on the web build (5 tests), database (108 checks) |
| CI | Three jobs | check (lint, types, unit tests, web build), end-to-end, database |
| Builds | Web only | iOS and Android never run |
| Preview | Manual | Private preview page updated on 30 Nov (same link); a permanent preview host waits for an Expo account |
| Penpot | 17 phone screens, 8 components, 23 icons | Updates listed in `UX_SPECIFICATION.md` §7 |

## Session log (newest first; one or two lines each)

| Date | Who | What |
|---|---|---|
| 2026-11-30 | Opus (implementer) | Phase 0 built: leftovers removed, Dutch, TanStack Query, unit and end-to-end tests, CI, error boundary. Found and fixed two accessibility bugs on the web (selected tab and chosen language were not announced). |
| 2026-11-15 | Fable (architect) | Product definition closed: nine documents, four migrations with tests, audit, handoff. |
| 2026-11-15 | Fable | App foundation and first coach screens on example data (D-012). |
| 2026-11-15 | Fable | Penpot: tokens, components, 17 phone screens. |

## Open questions for the owner

See `DECISIONS.md` §2 (O-003, O-004, O-005, O-010, O-011, O-012).

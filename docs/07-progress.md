# Progress Log (updated at the end of every work session)

## Team
- Person A (Backend lead): NAME, GitHub: USERNAME
- Person B (Frontend lead): NAME, GitHub: USERNAME
- Maintainer: NAME

## Links
- GitHub repo: https://github.com/Bruno-omondi-Mangoli/SkillBridge
- Neon project: Not yet recorded
- Vercel API URL: Not yet deployed
- Vercel client URL: Not yet deployed

## Task status
| ID | Task | Status | PR link | Notes |
|---|---|---|---|---|
| T0 | Repo foundation | Not started | | Completion not verified |
| T1 | API foundation | Not started | | |
| T2 | Client foundation | In progress | | Implementation committed and pushed on feat/client-foundation; awaiting PR |
| T3 | Auth API | Not started | | |
| T4 | Auth UI | Not started | | |
| T5 | Listings API | Not started | | |
| T6 | Home and listing UI | Not started | | |
| T7 | Provider profile | Not started | | |
| T8 | Requests | Not started | | |
| T9 | Reviews | Not started | | |
| T10 | Matching | Not started | | |
| T11 | Admin | Not started | | |
| T12 | Tests and CI | Not started | | |
| T13 | Deployment | Not started | | |
| T14 | Polish | Not started | | |

Status values: Not started, In progress, In review (PR open), Done (merged), Blocked.

## Current state
- Branches open: feat/client-foundation
- Last merged PR: Not yet recorded
- Schema version (latest migration name): Not yet recorded
- Known bugs or errors: None reported for the client foundation

## Decisions made
- 2026-12-03: Created the React/Vite client foundation with Tailwind CSS v4 and React Router.
- 2026-12-03: Added client/.env.example and Vercel SPA rewrite configuration.
- 2026-12-03: Kept the login and registration routes as placeholders until the Auth API is ready.

## Next steps
1. Open the T2 Pull Request and request review from Person A.
2. Wait for Person A's approval and successful CI checks before the Maintainer merges.
3. Begin T4 (Auth UI) when the Auth API is ready.
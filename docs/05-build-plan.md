
# Build Plan

Person A = Backend lead. Person B = Frontend lead. Maintainer = repo owner (either person). Both people review each other's PRs. Swap leads for T13 and T14 so both learn deployment.

IMPORTANT: finishing everything in one day is a stretch for beginners. Work in order, keep PRs small, and use the CUT LINE at the bottom if you fall behind.

| ID | Task | Owner | Branch | Done when |
|---|---|---|---|---|
| T0 | Repo foundation: files in 03-git-workflow, docs, CI workflow, branch protection | Maintainer | (main) | Repo has the files, CI file exists, ruleset active |
| T1 | API foundation: `nest new api`, Prisma 6, schema from doc 04, first migration, seed (categories, skills, admin user, sample providers/listings), PrismaModule, main.ts (dotenv first, ValidationPipe, CORS), `.env.example` | A | feat/api-foundation | `npm run start:dev` works, seed runs, `GET /categories` works |
| T2 | Client foundation: Vite React, Tailwind v4, router, Navbar, layout, `.env.example`, `vercel.json` rewrite | B | feat/client-foundation | `npm run dev` shows the layout with working routes |
| T3 | Auth API: register, login, JwtStrategy, guards, Roles, `/users/me`, suspended users cannot log in | A | feat/api-auth | Register and login work in Postman/curl, role guard returns 403 for the wrong role |
| T4 | Auth UI: AuthContext, Login, Register (role choice), ProtectedRoute with role | B | feat/client-auth | Can register, log in, refresh and stay logged in |
| T5 | Listings + categories API: CRUD, owner-only edit, search with filters and pagination | A | feat/api-listings | Search returns `{ data, meta }`, owner rules enforced |
| T6 | Home and listing detail UI: search bar (debounced), filters, grid, detail page, loading/error/empty | B | feat/client-listings | Can search and open a listing |
| T7 | Provider profile API + UI (profile form, skills, portfolio URLs, public profile page) | A then B | feat/api-profile, feat/client-profile | Provider can save a profile, public page shows it |
| T8 | Requests API (with status-rules pure function and tests) + UI (send request, provider inbox, accept/decline/complete) | A then B | feat/api-requests, feat/client-requests | Full request lifecycle works from the UI |
| T9 | Reviews API (rating average in a transaction) + UI (review form, reviews on profile) | A then B | feat/api-reviews, feat/client-reviews | Review only after COMPLETED, rating updates |
| T10 | Matching: pure score function + tests, `/matches` endpoint, matches page | A then B | feat/api-matching, feat/client-matching | Ranked results appear with scores |
| T11 | Admin API + UI (suspend users, hide listings) | A then B | feat/api-admin, feat/client-admin | Hidden listings disappear from search |
| T12 | Test and CI hardening: all pure functions tested, at least 1 client test, CI green | Both | test/hardening | CI shows green on main |
| T13 | Deployment: Neon production branch, two Vercel projects, env vars, migrate and seed production, CORS | Maintainer, with the other watching | (no code, plus fixes as PRs) | Live site works end to end |
| T14 | Polish: README with screenshots and live links, demo run-through | Both | docs/readme | Demo script in doc 01 passes on the live site |

## Suggested time blocks

1. Block 1: T0, T1, T2
2. Block 2: T3, T4, T5, T6
3. Block 3: T7, T8, T9
4. Block 4: T10, T11
5. Block 5: T12, T13, T14

Deploy EARLY: after T6 works locally, do a first deployment so deployment problems show up while there is still time.

## CUT LINE (drop things in this order if behind)

1. Availability slots (use the "no slots" default in matching)
2. Portfolio URLs in the profile UI
3. Admin UI (keep the API, test it in Postman)
4. Matches page polish (keep the endpoint)
5. Client tests (keep API tests)

Never cut: auth, listings search, requests, reviews, CI, deployment.

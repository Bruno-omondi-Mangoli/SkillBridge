
# CI and Deployment

## `.github/workflows/ci.yml`

The mentor chat must check `api/package.json` and `client/package.json` for the real script names (`lint`, `build`, `test`) before finalizing this file.

```yaml
name: CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  api:
    name: API checks
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: api
    env:
      DATABASE_URL: postgresql://user:password@localhost:5432/skillbridge_ci
      DIRECT_URL: postgresql://user:password@localhost:5432/skillbridge_ci
      JWT_SECRET: ci-only-secret-not-used-anywhere-real
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: api/package-lock.json
      - run: npm ci
      - run: npx prisma generate
      - run: npm run lint --if-present
      - run: npm run build
      - run: npm test

  client:
    name: Client checks
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: client
    env:
      VITE_API_URL: http://localhost:3000
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: client/package-lock.json
      - run: npm ci
      - run: npm run lint --if-present
      - run: npm run build
      - run: npm test --if-present
```

The fake database URL is fine because CI only runs code that does not touch the database (build, lint, unit tests).

## `.github/pull_request_template.md`

```markdown
## What does this PR do?
(one or two sentences)

## Task ID
(example: T3)

## How I tested it
- [ ] `npm run build` passes in the folder I changed
- [ ] `npm test` passes
- [ ] I tried it manually (describe what you clicked or called)

## Checklist
- [ ] No `.env` files or secrets are included
- [ ] New endpoints have a DTO and the right guard
- [ ] Loading, error and empty states are handled (frontend)
- [ ] Relevant docs or `docs/07-progress.md` updated
```

## `.github/CODEOWNERS`

Replace with the real GitHub usernames:

```
* @MAINTAINER-USERNAME @TEAMMATE-USERNAME
```

## Neon database setup

1. Create a Neon project `skillbridge`. Its default branch is the production database.
2. Each person creates their OWN Neon branch for local development (Neon console > Branches > Create branch, parent = main). Copy that branch's connection strings into `api/.env`.
3. Neon shows two strings. The **pooled** one (host contains `-pooler`) goes in `DATABASE_URL`. The **direct** one (no `-pooler`) goes in `DIRECT_URL`.
4. Migrations: schema changes are committed as migration files under `api/prisma/migrations`. Teammates get them by pulling main, then running `npx prisma migrate dev` on their own branch DB.
5. Only ONE person changes the schema at a time. Announce it before you start.

## Vercel deployment (two projects from one repo)

The Maintainer owns the Vercel account. Sign in with GitHub.

### API project

1. Vercel > **Add New** > **Project** > import the `skillbridge` repo.
2. **Root Directory**: `api`. Vercel detects NestJS automatically (no build command needed). Keep `bootstrap()` calling `app.listen(...)` in `main.ts`.
3. Environment variables: `DATABASE_URL` (Neon production POOLED), `DIRECT_URL` (Neon production DIRECT), `JWT_SECRET` (a NEW random value, different from local), `FRONTEND_URL` (the client's Vercel URL, add after the client is deployed, then redeploy).
4. In `api/package.json` add `"postinstall": "prisma generate"` under scripts so the Prisma client exists on Vercel. The mentor chat should verify against current Prisma and Vercel docs and fix `binaryTargets` in the Prisma generator if the deploy log asks for it.
5. After the first deploy, run the production migration ONCE from your computer, with `api/.env` tempor...

## Source note

The uploaded source document ends mid-instruction after `api/.env` tempor... The remaining production migration and deployment instructions were not available in the source, so they have not been filled in here.

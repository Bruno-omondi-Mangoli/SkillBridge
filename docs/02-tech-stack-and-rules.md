
# Tech Stack and Rules

## Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), react-router-dom, axios, Tailwind CSS (v4 via @tailwindcss/vite) |
| Backend | NestJS (TypeScript), class-validator, class-transformer |
| Auth | Passport JWT (@nestjs/passport, passport-jwt, @nestjs/jwt), bcrypt, Guards (JwtAuthGuard + RolesGuard) |
| Database | PostgreSQL on Neon, accessed with Prisma version 6 (pin it: prisma@6 and @prisma/client@6) |
| Tests | Vitest (that is what current nest new and Vite projects use; same describe/it/expect as Jest) |
| CI | GitHub Actions |
| Hosting | Vercel (two projects: api and client), Neon for the database |

## Repository layout (monorepo)

```text
skillbridge/
  api/          NestJS backend
  client/       React frontend
  docs/         these project docs (07-progress.md lives here)
  .github/      workflows, PR template, CODEOWNERS
  .gitignore
  .gitattributes
  README.md
```

## Lessons learned (real mistakes from our class project, do not repeat)

1. In `api`, relative imports must end in `.js` (example: `import { AppService } from './app.service.js';`). Packages like `@nestjs/common` do not.
2. Pin Prisma to version 6. Prisma 7 changed its config and breaks the course setup.
3. Run every `npx prisma ...` command from inside the `api` folder, never from the repo root.
4. After editing `schema.prisma`: run `npx prisma migrate dev --name <describe-change>`, which also regenerates the client. A migration that was never created means the table does not exist, even if the code compiles.
5. On Windows, if `prisma generate` fails with EPERM, stop the running dev server (Ctrl + C) and try again.
6. The seed command lives in `api/prisma.config.ts` (`seed: "npx ts-node prisma/seed.ts"`). Install `ts-node`, `typescript`, `@types/node` and `dotenv` as dev dependencies. Put `import 'dotenv/config';` as the first line of `seed.ts`.
7. `import 'dotenv/config';` must be the FIRST line of `api/src/main.ts`, so JWT_SECRET is loaded before anything reads it.
8. Never paste new code on top of an existing file. Select all (Ctrl + A), delete, then paste. Duplicate pasted code causes "already declared" errors.
9. Tailwind v4: `npm install tailwindcss @tailwindcss/vite`, add `tailwindcss()` to the plugins in `vite.config.js`, and make `src/index.css` contain only `@import "tailwindcss";`.
10. In `main.ts` use exactly: `app.useGlobalPipes(new ValidationPipe({ whitelist: true }));` and `app.enableCors(...)`.
11. Pure logic (scoring, rating average, status rules) goes in its own file with no Nest or Prisma imports, so it is easy to unit test.
12. The librarian lesson applies here: role checks on the frontend are only for convenience. The backend guard is the real security.

## Environment variables

| Variable | Where | Notes |
|---|---|---|
| DATABASE_URL | api | Neon POOLED connection string (host contains `-pooler`) |
| DIRECT_URL | api | Neon DIRECT connection string, used by migrations |
| JWT_SECRET | api | Long random string. Generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| FRONTEND_URL | api | The frontend's address, used for CORS (`http://localhost:5173` locally) |
| VITE_API_URL | client | The API's address (`http://localhost:3000` locally) |

Rules: real `.env` files are NEVER committed. Commit `api/.env.example` and `client/.env.example` with placeholders only. Each person uses their own Neon branch for local development (see 06-ci-and-deployment).

## Coding standards

- Every endpoint that takes a body has a DTO with class-validator decorators.
- Use ParseIntPipe for numeric route params.
- Throw NotFoundException (404), ConflictException (409), BadRequestException (400), ForbiddenException (403), UnauthorizedException (401). Never return raw errors.
- Passwords are hashed with bcrypt. Never return the password field in any response.
- The server computes ratings, scores and statuses. Never trust those values from the client.

## Source note

The uploaded source document ends during the next frontend coding-standard bullet ("Frontend: every data-l..."). Its remaining text was not available in the supplied copy, so no continuation has been invented here.

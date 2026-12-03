
# SkillBridge

SkillBridge is a community skills marketplace that helps young people offer practical skills and helps customers find local service providers.

Examples of services include:
- Graphic design
- Tutoring
- Repairs
- Photography

## Project goal

Build a web platform where providers can publish services, customers can request services, and customers can review completed work.

## User roles

- **Customer:** Search for providers and services, send service requests, and review completed services.
- **Provider:** Create a provider profile, publish service listings, and manage service requests.
- **Admin:** Manage users and hide inappropriate service listings.

Admin accounts are created through database seeding, not public registration.

## Main features

- User registration and login
- Provider profiles
- Service listings
- Search by category, location and keyword
- Service request management
- Reviews for completed services
- Local skills matching
- Admin management

## Technology stack

| Area | Technology |
|---|---|
| Frontend | React with Vite |
| Styling | Tailwind CSS v4 |
| Backend | NestJS and TypeScript |
| Database | PostgreSQL |
| Database hosting | Neon |
| ORM | Prisma 6 |
| Authentication | JWT and Passport |
| Testing | Vitest |
| CI | GitHub Actions |
| Frontend/backend hosting | Vercel |

## Repository structure

```text
skillbridge/
├── api/
├── client/
├── docs/
├── .github/
├── .gitignore
├── .gitattributes
└── README.md
```

## Project documentation

The `docs/` directory contains the project brief, technical rules, Git workflow, architecture, build plan, CI/deployment instructions and progress log.

Start with:

1. `docs/01-project-brief.md`
2. `docs/02-tech-stack-and-rules.md`
3. `docs/03-git-workflow.md`
4. `docs/04-architecture-and-data-model.md`
5. `docs/05-build-plan.md`
6. `docs/06-ci-and-deployment.md`
7. `docs/07-progress.md`

## Development status

The repository foundation is being prepared. API and client setup instructions will be added as those projects are created.

## Team

- Bruno — Backend lead and Maintainer
- Basani — Frontend lead

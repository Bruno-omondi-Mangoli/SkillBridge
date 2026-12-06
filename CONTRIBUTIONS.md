# SkillBridge – Team Contributions

This document records the individual contributions made to the SkillBridge capstone project. Contributions are described according to the project work and GitHub evidence available for this submission.

## Team Members and Responsibilities

| Team member | Project role | Main area of responsibility |
|---|---|---|
| Bruno Omondi Mang'oli | Person A – Backend Lead and Repository Maintainer | Backend foundation, API and database work, integration and deployment coordination. |
| Basani Ngemba | Person B – Frontend Lead | Frontend pages, user interface and integration with backend services. |

The team used a shared GitHub repository and feature branches to organise development.

**Repository:** https://github.com/Bruno-omondi-Mangoli/SkillBridge

## 1. Bruno Omondi Mang'oli – Backend Lead

Bruno was responsible for the backend foundation and backend-related project coordination.

### Recorded contributions

- Established the Prisma foundation and worked on the categories endpoint.
- Contributed the backend foundation through Pull Request #2.
- Worked on deployment configuration for the API hosted on Vercel.
- Corrected the API project's Vercel framework preset from Vite to NestJS after identifying a deployment configuration problem.
- Helped resolve the production frontend-to-backend CORS preflight issue.
- Checked the production database migration status.

### GitHub evidence

**Pull Request #2 – feat(api): establish Prisma foundation and categories endpoint**

https://github.com/Bruno-omondi-Mangoli/SkillBridge/pull/2

Recorded details:

- Date: 4 December 2026.
- Two commits.
- Thirty files changed.

### Deployment and integration evidence

On 6 December 2026, the API deployment configuration was corrected to use the NestJS framework preset.

A CORS preflight request from the deployed frontend to the backend returned:

`HTTP/1.1 204 No Content`

The response included the deployed frontend origin in the allowed-origin header. This provided evidence that the browser's preflight request was being handled by the API.

A production migration check also reported that no migrations were pending at the time of that check.

These deployment activities are recorded here as technical contributions. They should not be described as separate merged code contributions unless a corresponding commit or pull request is available.

## 2. Basani Ngemba – Frontend Lead

Basani was responsible for frontend development and connecting the user interface to backend services.

### Recorded contributions

- Worked on the service listings search page.
- Worked on the listing details page.
- Contributed frontend API service integration.
- Added or updated listing-related TypeScript types.
- Contributed frontend changes through the `feat/client-listings` branch.

### GitHub evidence

**Commit `ca3b945` – feat(client): add listings search and detail pages**

Recorded details:

- Date: 5 December 2026.
- Seven files changed.
- Included:
  - `client/src/pages/ListingDetailPage.tsx`
  - `client/src/pages/ListingsPage.tsx`
  - `client/src/services/api.ts`
  - `client/src/services/listings.ts`
  - `client/src/types/listings.ts`

The commit was merged through Pull Request #9. The recorded merge commit was `693b1c9`.

Repository pull requests:

https://github.com/Bruno-omondi-Mangoli/SkillBridge/pulls

Open Pull Request #9 in the repository to inspect its discussion and review record.

## 3. Collaboration and Version Control

The project used Git and GitHub to coordinate work between the backend and frontend.

The recorded collaboration included:

- A shared GitHub repository.
- Separate feature branches for development.
- Pull Requests for submitting changes.
- Backend and frontend work being integrated into the shared project.

The project workflow requires the contributor who did not create a Pull Request to review it. CI checks should pass before the Maintainer merges the Pull Request.

The final submission should retain links to the relevant Pull Requests and commit history as evidence of collaboration.


## 5. Contribution Statement

Both contributors worked towards the shared goal of delivering SkillBridge as a community skills marketplace.

Bruno's recorded work focused on the backend foundation and deployment integration, while Basani's recorded work focused on the frontend listings and detail experience.

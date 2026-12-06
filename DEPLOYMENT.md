# SkillBridge – Deployment Documentation

This document describes the production deployment setup for SkillBridge, including the PostgreSQL database, backend API, frontend application, environment variables and deployment issue resolution.

## 1. Production Architecture

SkillBridge is deployed using three main services:

| Component | Platform | Purpose |
|---|---|---|
| Frontend | Vercel | Hosts the React and Vite application. |
| Backend API | Vercel | Hosts the NestJS REST API. |
| Database | Neon | Hosts the PostgreSQL production database. |

### Production URLs

| Service | URL |
|---|---|
| Frontend | https://skillbridge-seven-tan.vercel.app |
| Backend API | https://skillbridge-api-green.vercel.app |
| GitHub repository | https://github.com/Bruno-omondi-Mangoli/SkillBridge |

## 2. Database Deployment – Neon

SkillBridge uses PostgreSQL hosted on Neon.

The application uses Prisma 6 to communicate with the database.

Two connection strings are required:

- `DATABASE_URL`: the pooled Neon connection string. The hostname contains `-pooler`.
- `DIRECT_URL`: the direct Neon connection string, used for database migration operations.

### Environment configuration

The backend requires:

```env
DATABASE_URL="YOUR_NEON_PRODUCTION_POOLED_CONNECTION"
DIRECT_URL="YOUR_NEON_PRODUCTION_DIRECT_CONNECTION"
JWT_SECRET="YOUR_PRODUCTION_RANDOM_SECRET"
FRONTEND_URL="https://skillbridge-seven-tan.vercel.app"
```

Real database connection strings and secret values must remain private. They must not be included in this document or committed to the GitHub repository.

### Database migrations

Prisma migrations are stored in:

`api/prisma/migrations/`

Production migrations are applied from the `api` directory using:

```bash
npx prisma migrate deploy
```

This command applies migration files that have not yet been applied to the configured production database.

A production migration check recorded in the project history reported:

```text
1 migration found
No pending migrations to apply.
```

This is the result of the recorded check at that time, not a guarantee that no newer migrations are pending.

## 3. Backend Deployment – Vercel

The backend is deployed as a separate Vercel project.

| Setting | Configuration |
|---|---|
| Vercel project | `skillbridge-api` |
| Production URL | https://skillbridge-api-green.vercel.app |
| Root directory | `api` |
| Framework preset | NestJS |

### Backend environment variables

The following variables were configured for the production API:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon production pooled connection string. |
| `DIRECT_URL` | Neon production direct connection string. |
| `JWT_SECRET` | Production JWT signing secret. |
| `FRONTEND_URL` | Deployed frontend URL used by CORS. |

The production JWT secret must be different from the local development secret.

### API configuration

The API uses NestJS and is configured to:

- Load environment variables.
- Validate incoming request bodies with a global ValidationPipe.
- Enable CORS for the configured frontend origin.
- Listen on the port supplied by the hosting environment.

The frontend origin is configured through `FRONTEND_URL`.

## 4. Frontend Deployment – Vercel

The frontend is deployed as a separate Vercel project.

| Setting | Configuration |
|---|---|
| Vercel project | `skillbridge-client` |
| Production URL | https://skillbridge-seven-tan.vercel.app |
| Root directory | `client` |
| Framework | Vite with React |

### Frontend environment variable

The frontend uses:

```env
VITE_API_URL="https://skillbridge-api-green.vercel.app"
```

This variable tells the frontend which backend API to communicate with.

The deployed frontend must use the production API address rather than the local development address.

## 5. CORS Configuration and Integration

Cross-Origin Resource Sharing (CORS) allows the browser-based frontend to communicate with the backend when they are hosted on different origins.

The backend uses the configured `FRONTEND_URL` value as its allowed frontend origin.

### Issue encountered

During deployment, the API initially returned a Vercel `404 NOT_FOUND` response to a browser CORS preflight request.

The response indicated that the request was not reaching the expected NestJS application handler.

### Resolution

The Vercel API project's framework preset was initially configured as Vite.

The project configuration was corrected to use the NestJS framework preset, and the API was redeployed.

### Verification

A CORS preflight request was then sent from the deployed frontend origin to the backend.

The recorded response was:

```text
HTTP/1.1 204 No Content
Access-Control-Allow-Credentials: true
Access-Control-Allow-Headers: content-type
Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE
Access-Control-Allow-Origin: https://skillbridge-seven-tan.vercel.app
```

This confirmed that the API was responding to the preflight request and allowing the deployed frontend origin.

A successful preflight response does not, by itself, prove that every application endpoint or user workflow works correctly.

## 6. Deployment Verification

The following checks have evidence in the project history:

| Check | Recorded result |
|---|---|
| Frontend deployment | Deployed frontend URL was available. |
| Backend deployment | API was redeployed after correcting the framework preset. |
| Frontend registration | Manually tested successfully in the deployed frontend. |
| Categories | Categories loaded in the deployed frontend. |
| Listings | Listings loaded in the deployed frontend. |
| Search and filtering | Manually tested in the deployed frontend. |
| CORS preflight | Returned HTTP 204 with the correct allowed frontend origin. |
| Production migration status | The recorded check reported no pending migrations. |


## 8. Deployment Security

The following security practices apply to deployment:

- Production credentials are stored as Vercel environment variables.
- Real `.env` files are not committed to GitHub.
- `.env.example` files contain placeholders rather than real credentials.
- The production JWT secret is separate from the local development secret.
- CORS is configured to allow the deployed frontend origin.
- Backend authentication and role guards enforce access control.

## 9. Deployment Summary

SkillBridge uses Vercel to host its React frontend and NestJS backend separately, with Neon providing the PostgreSQL database.

During deployment, the API framework preset was corrected from Vite to NestJS. After redeployment, the API successfully handled the frontend's CORS preflight request with an HTTP 204 response.

The frontend was also manually checked for registration, category loading, listing display and search/filtering.

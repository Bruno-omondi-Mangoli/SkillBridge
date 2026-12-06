# SkillBridge

**Connecting local skills with community opportunities**

SkillBridge is a community-focused web platform that connects people who have practical skills with customers looking for local services. Providers can present their skills and services, while customers can discover providers, submit service requests and review completed work.

The project aims to make local skills more visible and help young people access income-generating opportunities.

## Live Application

| Resource | Link |
|---|---|
| Frontend application | https://skillbridge-seven-tan.vercel.app |
| Backend API | https://skillbridge-api-green.vercel.app |
| GitHub repository | https://github.com/Bruno-omondi-Mangoli/SkillBridge |

The frontend and backend are deployed as separate Vercel projects. The backend uses a PostgreSQL database hosted on Neon.

## Project Objectives

- Give young people a way to present practical skills and services.
- Help customers discover service providers in their communities.
- Support communication of service requirements through service requests.
- Build trust through reviews and ratings after completed services.
- Use technology to connect local skills with community demand.

## Problem Statement

Many young people have practical skills but lack an accessible way to reach potential customers. At the same time, people in their communities need services but may not know where to find suitable and trustworthy providers.

SkillBridge addresses this gap by providing a shared digital platform where providers can showcase services and customers can search for local skills.

## Sustainable Development Goals

**SDG 8 – Decent Work and Economic Growth**

SkillBridge supports this goal by helping people promote their skills and connect with potential customers, creating opportunities for income generation.

**SDG 9 – Industry, Innovation and Infrastructure**

SkillBridge supports this goal by using a digital platform to address a community need and improve access to local service information.

## User Roles

| Role | Responsibilities |
|---|---|
| Customer | Search for services and providers, submit service requests and review completed services. |
| Provider | Create a skills profile, publish service listings, respond to requests and complete accepted work. |
| Admin | View users, suspend accounts and hide inappropriate listings. |

Admin accounts are intended to be created through the database seed process, not through public registration.

## Main Features

The following table separates the agreed product scope from the functionality that has been verified in the project history. A feature should only be marked fully complete after it has been checked against the current deployed application and repository.

| Feature | Description | Evidence/status |
|---|---|---|
| User registration | Customers and providers can create accounts. | Registration was manually tested on the deployed frontend in the project history. |
| User login and authentication | Secure account access using JWT authentication. | Included in the project implementation scope; verify the complete login and protected-route flow before final submission. |
| Provider profiles | Providers can present their bio, location and skills. | Included in the agreed MVP; confirm the complete deployed profile workflow. |
| Service listings | Providers can publish services for customers to discover. | Listing pages and listing detail work were committed by Person B; confirm all create/edit/delete actions. |
| Categories | Services are organised by category. | Categories were included in the backend foundation work and loaded in the deployed frontend during manual checks. |
| Search and filtering | Customers can search listings and filter results. | Search and filtering were manually checked on the deployed frontend. |
| Service requests | Customers can request a service and providers can manage the request. | Agreed MVP feature; verify the complete request lifecycle in the live application. |
| Reviews and ratings | Customers can review a service after completion. | Agreed MVP feature; verify the completion restriction and rating update in the live application. |
| Smart Local Skills Matching | Ranks providers using service/skill relevance, location, availability and average rating. | Chosen advanced feature; verify the final API, interface and scoring implementation before claiming it is complete. |
| Administration | Admins can manage users and hide inappropriate listings. | Agreed MVP feature; verify the deployed admin workflow. |

## Advanced Feature: Smart Local Skills Matching

Smart Local Skills Matching is SkillBridge's chosen advanced feature.

The intended workflow allows a customer to provide a service category, location and preferred date. The system then ranks suitable providers using a score out of 100.

The agreed matching factors are:

- Service or skill match.
- Location match.
- Provider availability.
- Average provider rating.

The scoring logic is intended to be implemented as a pure function and covered by unit tests. The exact weights and final formula should be documented from the implemented scoring function in the source code, rather than assumed from this overview.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React with Vite |
| Routing | React Router |
| HTTP requests | Axios |
| Styling | Tailwind CSS v4 with `@tailwindcss/vite` |
| Backend | NestJS and TypeScript |
| Request validation | class-validator and class-transformer |
| Authentication | Passport JWT, `@nestjs/jwt`, `@nestjs/passport` and bcrypt |
| Authorization | JWT and role-based guards |
| Database | PostgreSQL hosted on Neon |
| ORM | Prisma 6 |
| Testing | Vitest |
| Continuous integration | GitHub Actions |
| Hosting | Vercel |

## Repository Structure

```text
SkillBridge/
├── api/                         # NestJS backend
│   ├── prisma/                  # Prisma schema, migrations and seed
│   ├── src/                     # Backend modules and services
│   └── test/                    # End-to-end tests, where implemented
├── client/                      # React frontend
│   └── src/                     # Pages, components and API services
├── docs/                        # Project documentation and images
│   └── images/
│       ├── architecture.png
│       ├── homepage.png
│       ├── listings.png
│       ├── listing-details.png
│       └── registration.png
├── .github/
│   └── workflows/               # GitHub Actions workflows
├── CONTRIBUTIONS.md
├── DEPLOYMENT.md
└── README.md
```


## Architecture Overview

SkillBridge uses a React frontend, a NestJS REST API and a PostgreSQL database.

1. The customer or provider interacts with the React frontend.
2. The frontend sends HTTP requests to the NestJS API using Axios.
3. The API validates incoming request data and applies authentication and authorization rules.
4. Prisma communicates with the PostgreSQL database hosted on Neon.
5. The API returns data to the frontend for display.


## Screenshots

 `docs/images/`. 

### Application homepage

![SkillBridge homepage](docs/images/homepage.png)

### Service listings and search

![SkillBridge listings](docs/images/listings.png)

### Listing details

![SkillBridge listing details](docs/images/listing-details.png)

### Registration

![SkillBridge registration](docs/images/registration.png)


## Getting Started

### Prerequisites

Install the following software before running the project locally:

- Node.js and npm.
- Git.
- Visual Studio Code.
- Access to a PostgreSQL database, such as a Neon development branch.

### 1. Clone the repository

```bash
git clone https://github.com/Bruno-omondi-Mangoli/SkillBridge.git
cd SkillBridge
```

### 2. Install backend dependencies

```bash
cd api
npm install
```

### 3. Configure backend environment variables

Create an `api/.env` file using the project's `api/.env.example` as a reference.

The backend uses these environment variables:

```env
DATABASE_URL="YOUR_NEON_POOLED_CONNECTION_STRING"
DIRECT_URL="YOUR_NEON_DIRECT_CONNECTION_STRING"
JWT_SECRET="YOUR_LOCAL_RANDOM_SECRET"
FRONTEND_URL="http://localhost:5173"
```

Use your own local development database credentials. Never commit `.env` files or publish database passwords or JWT secrets.

### 4. Prepare the database

From the `api` directory, generate the Prisma client and apply the committed migrations to your development database:

```bash
npx prisma generate
npx prisma migrate dev
```

The first command generates the Prisma client used by the API. The second applies the project's migrations to the configured development database.

Run the seed process only according to the seed configuration in the repository.

### 5. Start the backend

From the `api` directory:

```bash
npm run start:dev
```

The API is expected to start on the configured local port, normally `3000`, if the environment and package scripts are configured correctly.

### 6. Install frontend dependencies

Open another terminal and move to the frontend directory:

```bash
cd client
npm install
```

### 7. Configure the frontend

Create `client/.env` using `client/.env.example` as a reference:

```env
VITE_API_URL="http://localhost:3000"
```

### 8. Start the frontend

From the `client` directory:

```bash
npm run dev
```

Vite will display the local frontend address in the terminal, normally `http://localhost:5173`.

## Testing

The project uses Vitest for unit testing.

The project history records a previous test run with:

- 9 test files passing.
- 62 tests passing.
- Lint checks passing.
- Production build checks passing.

These are historical results and should be confirmed against the current `main` branch before final submission.

From the relevant `api` or `client` directory, use the scripts defined in that folder's `package.json`. The recorded check commands were:

```bash
npm run lint
npm run build
npm test
```

The project places particular importance on testing business rules such as matching scores, request status transitions, role guards and review calculations.

Unit tests verify individual pieces of logic. End-to-end tests verify complete application flows through the API. Do not describe unit tests as end-to-end tests.

## Security and Data Handling

- Passwords are hashed using bcrypt.
- JWT authentication is used to protect authenticated functionality.
- Role-based guards enforce access permissions on the backend.
- Request bodies are validated using DTOs and class-validator.
- The backend, rather than the frontend, is responsible for trusted values such as roles, ratings and matching scores.
- Environment secrets are stored in environment variables and are not committed to GitHub.
- The application uses CORS configuration to allow the deployed frontend to communicate with the backend.

## Deployment

The production application uses two Vercel projects:

- Frontend project: `skillbridge-client`
- Backend project: `skillbridge-api`

The PostgreSQL production database is hosted on Neon.

See [DEPLOYMENT.md](DEPLOYMENT.md) for the deployment configuration, environment-variable names, migration process and issues resolved.

## Team Contributions

SkillBridge was developed by a two-person team with separate backend and frontend responsibilities.

See [CONTRIBUTIONS.md](CONTRIBUTIONS.md) for the contribution records and available GitHub evidence.

## Project Scope and Future Improvements

The agreed MVP focuses on authentication, provider profiles, service listings, search, service requests, reviews, administration and Smart Local Skills Matching.

The original project brief identifies provider availability slots, image upload in place of URLs and email notifications as stretch features.

Online payments, in-app chat, SMS notifications, a dedicated mobile application and multilingual support are outside the agreed project scope.

## License

No open-source license has been specified for this project. All rights remain with the project contributors unless a license is added to the repository.
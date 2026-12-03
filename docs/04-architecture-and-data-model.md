
# Architecture and Data Model

## Draft Prisma schema

File location: `api/prisma/schema.prisma`

The following schema is the draft supplied in the project architecture document.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

enum Role {
  CUSTOMER
  PROVIDER
  ADMIN
}

enum UserStatus {
  ACTIVE
  SUSPENDED
}

enum ListingStatus {
  ACTIVE
  HIDDEN
}

enum RequestStatus {
  PENDING
  ACCEPTED
  DECLINED
  COMPLETED
  CANCELLED
}

model User {
  id              Int              @id @default(autoincrement())
  email           String           @unique
  password        String
  name            String
  role            Role             @default(CUSTOMER)
  status          UserStatus       @default(ACTIVE)
  createdAt       DateTime         @default(now())
  providerProfile ProviderProfile?
  listings        ServiceListing[]
  requests        ServiceRequest[]
  reviews         Review[]
}

model ProviderProfile {
  id            Int                @id @default(autoincrement())
  userId        Int                @unique
  bio           String
  location      String
  serviceAreas  String[]
  portfolioUrls String[]
  averageRating Float              @default(0)
  reviewCount   Int                @default(0)
  user          User               @relation(fields: [userId], references: [id], onDelete: Cascade)
  skills        ProviderSkill[]
  availability  AvailabilitySlot[]
}

model Category {
  id       Int              @id @default(autoincrement())
  name     String           @unique
  slug     String           @unique
  skills   Skill[]
  listings ServiceListing[]
}

model Skill {
  id         Int             @id @default(autoincrement())
  name       String          @unique
  categoryId Int
  category   Category        @relation(fields: [categoryId], references: [id])
  providers  ProviderSkill[]
}

model ProviderSkill {
  providerProfileId Int
  skillId           Int
  yearsExperience   Int             @default(0)
  providerProfile   ProviderProfile @relation(fields: [providerProfileId], references: [id], onDelete: Cascade)
  skill             Skill           @relation(fields: [skillId], references: [id])

  @@id([providerProfileId, skillId])
}

model AvailabilitySlot {
  id                Int             @id @default(autoincrement())
  providerProfileId Int
  dayOfWeek         Int
  startTime         String
  endTime           String
  providerProfile   ProviderProfile @relation(fields: [providerProfileId], references: [id], onDelete: Cascade)
}

model ServiceListing {
  id          Int              @id @default(autoincrement())
  providerId  Int
  categoryId  Int
  title       String
  description String
  price       Float?
  priceUnit   String?
  location    String
  status      ListingStatus    @default(ACTIVE)
  createdAt   DateTime         @default(now())
  provider    User             @relation(fields: [providerId], references: [id])
  category    Category         @relation(fields: [categoryId], references: [id])
  requests    ServiceRequest[]

  @@index([categoryId, location])
}

model ServiceRequest {
  id            Int            @id @default(autoincrement())
  customerId    Int
  listingId     Int
  message       String
  preferredDate String
  status        RequestStatus  @default(PENDING)
  createdAt     DateTime       @default(now())
  customer      User           @relation(fields: [customerId], references: [id])
  listing       ServiceListing @relation(fields: [listingId], references: [id])
  review        Review?
}

model Review {
  id         Int            @id @default(autoincrement())
  requestId  Int            @unique
  authorId   Int
  providerId Int
  rating     Int
  comment    String?
  createdAt  DateTime       @default(now())
  request    ServiceRequest @relation(fields: [requestId], references: [id])
  author     User           @relation(fields: [authorId], references: [id])
}
```

## Important architecture notes

- This is a starting-point draft schema.
- Schema changes must be made through a Pull Request that includes the corresponding database migration.
- Only one developer should change the database schema at a time, as specified in the build and deployment plan.

## Source note

The uploaded architecture document ends after the incomplete sentence:

"This is a starting point. If we change it, the change goes in ONE PR with its migration, and we..."

The remainder of the architecture instructions was not available in the supplied copy. The schema above reproduces the available draft; it has not been silently completed or changed.

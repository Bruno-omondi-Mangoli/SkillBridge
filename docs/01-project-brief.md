
# SkillBridge: Project Brief

## One-line summary

SkillBridge is a web platform where young people list the practical skills they have (design, tutoring, repairs, photography) and local customers find, request and review them.

## Problem

Many young people have practical skills but no way to find customers. At the same time, people in their communities need those services and don't know whom to trust.

## Users and roles

| Role | What they can do |
|---|---|
| CUSTOMER | Search listings and providers, send service requests, review completed services |
| PROVIDER | Build a skills profile, publish service listings, accept or decline requests, mark jobs completed |
| ADMIN | View all users, suspend users, hide inappropriate listings |

Admin accounts are created by the seed script only. They can never be created through registration.

## Features

| Feature | Priority |
|---|---|
| Registration and login (customer or provider), JWT | MVP |
| Provider skills profile (bio, location, skills, portfolio image URLs) | MVP |
| Service listings (create, edit, delete, hide) | MVP |
| Search and filtering (category, location, keyword) with pagination | MVP |
| Service requests (customer requests, provider accepts or declines, provider completes) | MVP |
| Reviews and ratings (only after a COMPLETED request, once per request) | MVP |
| Admin dashboard (users, listings) | MVP |
| Smart Local Skills Matching (ranked providers) | MVP (simple scoring) |
| Provider availability slots | Stretch |
| Image upload (instead of URLs) | Stretch |
| Email notifications | Stretch |

## Advanced feature: Smart Local Skills Matching

A customer picks a category, a location and a date. The system ranks providers with a score out of 100 based on: service/skill match, location match, availability, and average rating. The scoring function is a pure function with unit tests (details in 04-architecture-and-data-model).

## SDG alignment

- SDG 8: Decent Work and Economic Growth. Helps young people turn skills into income.
- SDG 9: Industry, Innovation and Infrastructure. Uses technology to connect local skills with community needs.

## Out of scope (do NOT build)

Online payments, in-app chat, file uploads, email or SMS, mobile app, multi-language.

## Demo script (what we must be able to show)

1. A provider registers and builds a profile with two skills.
2. The provider publishes a listing.
3. A customer registers, searches by category and location, and finds the listing.
4. The customer sends a request.
5. The provider accepts it, then marks it completed.
6. The customer leaves a review and the provider's rating updates.
7. The customer uses Matching and sees ranked providers.
8. An admin hides a listing and it disappears from search.

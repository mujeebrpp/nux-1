# System Architecture

## Overview

NuxWell Central Booking System is a centralized booking engine exposing a single NestJS REST API consumed by the Angular customer application (and future NuxWell applications such as Fit, Cafe, Farm, Shop, and Admin).

## High-level data flow

```
CUSTOMER
   |
   v
app.nux.localdev   ANGULAR CUSTOMER APP
   |  REST API (JSON over HTTPS)
   v
api.nux.localdev   NESTJS CENTRAL API
   |  Prisma ORM (PostgreSQL)
   v
CENTRAL BOOKING ENGINE  (single source of truth for availability/capacity)
   |
   +-- BOOKING  +-- AVAILABILITY +-- SCHEDULING
   |            |               |
   +-- CAPACITY/RESOURCE ALLOCATION
   |
   v
POSTGRESQL (single database)
```

## Applications

| Service | Domain | Responsibility |
|---|---|---|
| API | api.nux.localdev | Central NestJS booking engine + admin-ready operations |
| App | app.nux.localdev | Angular customer-facing booking application |
| DB | PostgreSQL (devdb) | Persistent application state via Prisma ORM |

## Ports (local development)

| Service | Internal port | Published | Notes |
|---|---|---|---|
| Backend (NestJS) | 3060 | via Caddy 443 | api.nux.localdev |
| Frontend (Angular) | 4260 | via Caddy 443 | app.nux.localdev |
| PostgreSQL | 5432 | 5432 | devdb |

Caddy terminates TLS and routes `api.nux.localdev` → backend, `app.nux.localdev` → frontend.

## Key design principles

- **Single source of truth:** availability, capacity and resource allocation live only in the central API. Angular never implements booking algorithms.
- **Backend validation:** every booking is revalidated server-side (capacity, slot, exclusivity, holds) inside a transaction.
- **No Redis:** hold expiration and concurrency are handled with PostgreSQL transactions, row-level locking (`SELECT ... FOR UPDATE`), and scheduled hold-expiration processing.
- **Immutable pricing:** booking price snapshots are stored on the booking so later package price changes do not alter financial records.
- **Auditability:** all state-changing operations are recorded in `AuditLog` / `BookingEvent`.
- **Timezone:** UTC storage; Asia/Kolkata for business-time interpretation.
- **Currency:** INR (₹).

## Module structure (backend)

`apps/api/src/` contains domain modules: auth, users, roles, locations, facilities, resources, resource-groups, operating-hours, families, participants, booking-catalog, schedule-templates, slots, availability, bookings, reservation-holds, capacity, payments, receipts, refunds, cancellations, rescheduling, holidays, maintenance, check-in, attendance, notifications, analytics, audit, health.

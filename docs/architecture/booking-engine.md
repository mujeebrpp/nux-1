# Booking Engine

## Responsibility

The central booking engine coordinates the complete booking lifecycle as a single source of truth:

1. Availability validation
2. Slot validation
3. Capacity validation
4. Resource validation
5. Reservation holds
6. Booking creation
7. Booking confirmation
8. Resource allocation
9. Cancellation
10. Rescheduling
11. Full-day exclusivity

## Booking workflow

```
CUSTOMER LOGIN -> SELECT LOCATION -> SELECT BOOKING TYPE -> SELECT DATE ->
CHECK AVAILABILITY -> SELECT SLOT -> ADD PARTICIPANTS -> SELECT PACKAGE/RESOURCES ->
VALIDATE CAPACITY -> CREATE RESERVATION HOLD -> REVIEW -> SUBMIT ->
PAYMENT/APPROVAL -> CONFIRM -> GENERATE REFERENCE -> GENERATE QR -> NOTIFY
```

Transitions are configurable per booking category (payment required, approval required, cancellation/reschedule allowed), so not every booking follows identical steps.

## Booking categories

- Individual, Family, Group, Corporate
- Standard slot, Half-day, Full-day exclusive, Multi-facility

Each category has configurable eligibility and capacity rules via `BookingRule`.

## Concurrency control

Capacity allocation runs in PostgreSQL transactions with `SELECT ... FOR UPDATE` row-level locking on the slot. A booking succeeds only if:

`remaining = slot.capacity - slot.bookedCount - activeHolds >= requestedParticipants`

Multi-resource booking allocates all required resources or none (transactional, atomic rollback).

## Full-day exclusivity

A full-day booking validates the complete location calendar, existing reservations, active holds, and resource maintenance; blocks conflicting slots; and releases exclusivity on valid cancellation or hold expiration. Enforced in the backend, not the UI.

## Price snapshots

`priceSnapshot` (package id, price, currency, participants) and `totalAmount` are immutable at booking time. Later package price changes do not alter existing bookings.

## Statuses

`PENDING`, `HELD`, `CONFIRMED`, `APPROVED`, `REJECTED`, `CANCELLED`, `COMPLETED`, `NO_SHOW`.

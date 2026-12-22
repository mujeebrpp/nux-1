# Availability Engine

## Responsibility

Centralized availability service. The API always revalidates availability before accepting a booking; Angular only displays backend-provided availability and never runs its own availability algorithm.

## Endpoints

- `GET /api/availability` — availability slots for a location/date
- `GET /api/availability/calendar` — calendar summary
- `GET /api/availability/slots` — list slots
- `GET /api/availability/resources` — resources for a location
- `POST /api/availability/validate` — validate a slot before booking

## Considered factors

Location operating hours, resource operating hours, slot configuration, confirmed bookings, active reservation holds, maintenance, holidays, full-day exclusivity, participant count, booking category, advance-booking restrictions.

## Formula

`Available Capacity = Operational Capacity - Confirmed Allocations - Active Holds - Maintenance Allocations`

## Returned per slot

Date, start time, end time, status (available/limited/full/unavailable), remaining capacity, max participants, available resources, restrictions, reason (when unavailable).

Availability is not a booking guarantee; capacity is revalidated at allocation time inside a transaction.

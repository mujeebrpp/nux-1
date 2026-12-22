# Booking State Machine

## Valid transitions

| From | To | Trigger | Conditions |
|------|-----|---------|------------|
| PENDING | CONFIRMED | Confirm | Approval/payment requirements satisfied |
| PENDING | CANCELLED | Cancel | |
| PENDING | REJECTED | Reject | Admin only |
| HELD | CONFIRMED | Confirm hold | Not expired; booking owner = hold owner |
| HELD | EXPIRED | Expire | expiresAt < now |
| HELD | RELEASED | Release | Idempotent |
| CONFIRMED | CANCELLED | Cancel | Releases allocations exactly once |
| CONFIRMED | COMPLETED | Complete | Staff only |
| CONFIRMED | NO_SHOW | Complete (no-show) | Staff only |

Invalid transitions (e.g. confirm CANCELLED, cancel COMPLETED) return 409.

## Confirmation requirements

- `BookingRule.requiresApproval`: admin confirmation required unless actor is admin.
- `BookingRule.requiresPayment`: a PAID payment must exist for the booking.
- Confirmation is atomic: status change + booking event in one transaction.

## Reschedule

- Allocates the new slot (row-locked) and releases the old allocation exactly once in one
  transaction. New slot must belong to the same location. A failed reschedule preserves the
  original booking unchanged. A `BookingReschedule` record links from/to bookings.

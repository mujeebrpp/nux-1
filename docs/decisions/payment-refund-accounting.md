# Payment and Refund Accounting Specification

## Payment status vs booking status

- `Payment.status` (PENDING/PARTIAL/PAID/REFUNDED/FAILED) and `Booking.paymentStatus`
  (PENDING/PARTIAL/PAID/REFUNDED) are separate and tracked independently.
- A payment is created as PENDING by the customer; only authorized staff may `verify` it
  (PAID). Customers cannot verify their own payments.

## Verification

- Authorized staff (`PAYMENT_VERIFY`) sets `status = PAID`, `verifiedBy`, `verifiedAt`, `paidAt`.
- Booking `paymentStatus` recomputed from cumulative verified payments:
  - total paid >= totalAmount → PAID
  - otherwise → PARTIAL

## Refunds

- Only authorized staff (`PAYMENT_REFUND`) may refund.
- Refund amount must be > 0 and <= remaining refundable amount:
  `refundable = payment.amount - SUM(completed refunds for that payment)`.
- Multiple partial refunds supported; aggregate refunded amount calculated correctly.
- A partially refunded payment is NOT marked fully refunded:
  - newRefunded >= payment.amount → payment REFUNDED
  - otherwise → PARTIAL
- Refund processing is idempotent within a transaction; booking payment status reconciled from
  cumulative verified payments and refunds.
- Payment verification and refund audit events recorded (actor, action, target, details).

## Refund amount boundaries

- Refund of 0 or negative → 400.
- Refund exceeding remaining refundable amount → 400.
- Refund of a non-PAID payment → 400.

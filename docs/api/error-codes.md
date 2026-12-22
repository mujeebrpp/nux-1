# Error Codes

Standard error response:

```json
{
  "success": false,
  "error": {
    "code": "<CODE>",
    "message": "...",
    "details": {}
  }
}
```

| Code | Meaning |
|---|---|
| `UNAUTHORIZED` | Authentication required |
| `FORBIDDEN` | Insufficient permissions/role |
| `NOT_FOUND` | Resource not found |
| `VALIDATION_ERROR` | Request validation failed |
| `SLOT_UNAVAILABLE` | Requested slot is not available |
| `RESOURCE_UNAVAILABLE` | Resource unavailable / under maintenance |
| `RESOURCE_CAPACITY_EXCEEDED` | Requested capacity exceeds remaining capacity |
| `BOOKING_CONFLICT` | Booking conflict (e.g. insufficient capacity on reschedule) |
| `EXCLUSIVE_BOOKING_CONFLICT` | Full-day exclusive booking conflict |
| `RESERVATION_HOLD_EXPIRED` | Hold expired before confirmation |
| `BOOKING_ALREADY_CONFIRMED` | Booking already confirmed |
| `IDEMPOTENCY_CONFLICT` | Idempotency key already used |
| `PAYMENT_VERIFICATION_FAILED` | Payment could not be verified |
| `LOCATION_ACCESS_DENIED` | Cross-location access attempted |
| `INTERNAL_SERVER_ERROR` | Unexpected server error |
| `HOLD_CONFIRMATION_CONFLICT` | Hold confirmation conflict |
| `PAYMENT_REQUIRED` | Payment required for this category |

Database stack traces and secrets are never exposed.

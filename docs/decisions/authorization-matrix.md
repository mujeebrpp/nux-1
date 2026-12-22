# Authorization Matrix

| Resource | Action | USER | TRAINER | ADMIN | SUPERADMIN | Notes |
|----------|--------|------|---------|-------|------------|-------|
| /api/auth/login | create | ✓ | ✓ | ✓ | ✓ | Rate limited |
| /api/auth/register | create | ✓ | ✓ | ✓ | ✓ | Public registration |
| /api/auth/refresh | create | ✓ | ✓ | ✓ | ✓ | Token rotation + reuse detection |
| /api/auth/logout | create | ✓ | ✓ | ✓ | ✓ | Revokes token(s) |
| /api/users | list | ✗ | ✗ | ✓ | ✓ | Paginated |
| /api/users/:id | read | ✗ | ✗ | ✓ | ✓ | |
| /api/users/:id | update | own fields only | ✗ | ✓ | ✓ | Role/isActive admin-only |
| /api/users/:id | delete | ✗ | ✗ | ✓ | ✓ | |
| /api/locations | list | ✓ | ✓ | ✓ | ✓ | |
| /api/locations | create | ✗ | ✗ | ✓ | ✓ | |
| /api/facilities | list | ✓ | ✓ | ✓ | ✓ | |
| /api/facilities | create | ✗ | ✗ | ✓ | ✓ | |
| /api/resources | list | ✓ | ✓ | ✓ | ✓ | |
| /api/resources | create | ✗ | ✗ | ✓ | ✓ | |
| /api/availability | read | ✓ | ✓ | ✓ | ✓ | Backend-provided only |
| /api/bookings | list | own | own | all | all | customerId enforced |
| /api/bookings | create | ✓ | ✓ | ✓ | ✓ | |
| /api/bookings/:id | read | own | own | all | all | IDOR protected |
| /api/bookings/:id | confirm | own | ✗ | all | all | State machine + approval/payment |
| /api/bookings/:id | cancel | own | ✗ | all | all | Releases allocations |
| /api/bookings/:id | reschedule | own | ✗ | all | all | Atomic new slot + release old |
| /api/bookings/:id/receipts | read | own | ✗ | all | all | |
| /api/reservations/holds | create | ✓ | ✓ | ✓ | ✓ | TTL <= 24h |
| /api/reservations/holds/:id | read | own | ✗ | all | all | |
| /api/reservations/holds/:id | confirm | own | ✗ | all | all | Booking owner = hold owner |
| /api/reservations/holds/:id | release | own | ✗ | all | all | Idempotent |
| /api/payments | list | own | own | all | all | |
| /api/payments/:id | read | own | ✗ | all | all | |
| /api/payments | create | ✓ | ✓ | ✓ | ✓ | |
| /api/payments/:id | verify | ✗ | ✗ | ✓ | ✓ | Staff only |
| /api/payments/:id | refund | ✗ | ✗ | ✓ | ✓ | Cumulative refund tracking |
| /api/check-in/scan | create | ✗ | ✓ | ✓ | ✓ | Authenticated actor |
| /api/check-in/manual | create | ✗ | ✓ | ✓ | ✓ | Authenticated actor |
| /api/check-in/bookings/:id/attendance | read | own | ✗ | all | all | |
| /api/check-in/attendance/:id | update | ✗ | ✓ | ✓ | ✓ | Authorized + audited |
| /api/check-in/bookings/:id/complete | update | ✗ | ✓ | ✓ | ✓ | Staff only |
| /api/holidays | list/create | ✗ | ✗ | ✓ | ✓ | |
| /api/maintenance | list/create | ✗ | ✓ | ✓ | ✓ | |
| /api/families | list/create | ✓ | ✓ | ✓ | ✓ | Leader-managed members |
| /api/notifications | create | ✗ | ✗ | ✓ | ✓ | |

Legend: ✓ = permitted, ✗ = denied, own = only resources owned by the authenticated principal,
all = any resource within permission scope.

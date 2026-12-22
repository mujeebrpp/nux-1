# Authentication

## Integration

Integrates with the existing NuxWell identity. Authentication is JWT-based (access token + refresh token) stored in `localStorage` on the client and transmitted via `Authorization: Bearer <token>`.

## Roles

- `USER` — customer
- `TRAINER` — staff/trainer
- `ADMIN` — location/system admin
- `SUPERADMIN` — global admin

Operational profiles (may be roles or permission sets): `FAMILY_LEADER`, `LOCATION_ADMIN`, `CARETAKER`.

## Guards

- `JwtAuthGuard` — authentication required.
- `RolesGuard` — role-based access.
- `PermissionsGuard` — permission-code based access via `RolePermission` mapping.
- `LocationScopeGuard` — location-scoped authorization; non-admin users may only access locations where they have bookings or family membership.

## Rules

- Never trust a submitted `userId`, `role`, or `locationId` without checking the authenticated principal's permissions.
- Customer ownership is validated (a customer can only manage their own bookings/families).
- Refresh/session behavior is secure; refresh tokens are hashed and stored with expiry.

## Passwords

Passwords are never returned in API responses and never logged.

# API Specification

## Base

All endpoints are served under the global prefix `/api` at `https://api.nux.localdev/api`.
Content-Type: `application/json`. CORS configured for approved origins with credentials.

## Documentation

Swagger/OpenAPI is available at `https://api.nux.localdev/docs`.

## Response format (errors)

```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_CAPACITY_EXCEEDED",
    "message": "...",
    "details": {},
    "timestamp": "...",
    "path": "..."
  }
}
```

Successful responses return the resource payload directly.

## Key endpoint groups

| Group | Endpoints |
|---|---|
| Health | GET /health, /health/live, /health/database |
| Auth | POST /auth/login, /auth/register, /auth/refresh, /auth/logout |
| Users | GET/POST/PUT/DELETE /users |
| Locations | GET/POST /locations, GET/PUT/DELETE /locations/:id |
| Facilities | GET/POST /facilities, GET/PUT/DELETE /facilities/:id |
| Resources | GET/POST /resources, GET/PUT/DELETE /resources/:id, PATCH /resources/:id/maintenance |
| Availability | GET /availability, /availability/calendar, /availability/slots, /availability/resources; POST /availability/validate |
| Scheduling | GET/POST /scheduling/templates, GET /scheduling/slots, POST /scheduling/slots/generate |
| Booking catalog | GET/POST /booking-catalog/categories, /booking-catalog/packages; POST /booking-catalog/prices, /booking-catalog/rules |
| Bookings | POST /bookings; GET /bookings, /bookings/:id; POST /bookings/:id/confirm, /cancel, /reschedule; GET/POST /bookings/:id/receipts |
| Reservation holds | POST /reservations/holds; GET /reservations/holds/:id; POST /:id/confirm, /:id/release; POST /reservations/holds/expire-expired |
| Payments | POST /payments; GET /payments, /payments/:id; POST /payments/:id/verify, /refund |
| Check-in | POST /check-in/scan, /check-in/manual, /check-in/qr/generate; GET /check-in/bookings/:id/attendance; PATCH /check-in/attendance/:id; POST /check-in/bookings/:id/complete |
| Holidays | GET/POST/PUT/DELETE /holidays |
| Maintenance | GET/POST /maintenance, GET/PUT/PATCH/DELETE /maintenance/:id, PATCH /maintenance/:id/complete |
| Families | GET/POST /families; GET/PUT/DELETE /families/:id; POST/PATCH/DELETE /families/:id/members/:memberId |
| Notifications | POST /notifications; GET /notifications |

## Auth

All state-changing endpoints require a valid JWT Bearer token. RBAC guards enforce role and permission requirements. Location-scoped guards prevent cross-location access.

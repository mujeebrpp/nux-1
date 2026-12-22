# Seed Data

Seed data is development-only, repeatable and idempotent. Do not invent real production prices or unapproved capacity rules.

## Seed contents

- One test location in Malappuram (Kerala, IN).
- Facilities: Fit, Cafe, Farm (Shop configuration).
- Initial resources: 2 lap pools, 3 kids pools, open gym, training spaces, yoga spaces, cafe tables (5 x 6 seats), farm experiences.
- Dimensions are editable and are NOT verified participant capacities.
- Initial schedule template (standard slots 06:00-21:00, half-day 08:00-14:00 & 15:00-21:00).
- Initial booking categories: Individual, Family, Group, Corporate.
- Sample packages only where pricing is approved.
- Test users with documented development-only roles (USER, TRAINER, ADMIN, SUPERADMIN).

## Rules

- Seed scripts are idempotent (safe to re-run).
- No real production prices.
- Family size limits remain unconfigured until approved (`NOT_CONFIGURED`).

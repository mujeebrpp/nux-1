# Refresh Token Rotation Specification

## Issuance

- On login/register: a random `tokenFamily` (UUID) is generated. The refresh token is stored
  hashed (SHA-256) with `tokenFamily`, `expiresAt`, and `revokedAt = null`.
- Access token and refresh token are returned; raw refresh token shown once.

## Rotation (on refresh)

1. Look up the presented refresh token by hash, not revoked, not expired → `stored`.
2. If not found: check whether a revoked token with the same hash exists (reuse detection).
   - If reuse detected: revoke the entire `tokenFamily`, reject with 401
     ("Token reuse detected. Session revoked.").
   - Otherwise: reject with 401 ("Invalid or revoked refresh token").
3. Verify `stored.user.isActive`; deactivated users are rejected.
4. Atomically (single transaction): revoke all tokens in `stored.tokenFamily`, then create a new
   access + refresh token under a **new** `tokenFamily`.

## Reuse detection

- A refresh token that has already been revoked and is presented again indicates token theft.
- The entire family is revoked so all stolen tokens in that family become unusable.
- Requires PostgreSQL (shared across instances); no Redis.

## Logout

- Revoke the presented refresh token and/or all tokens for the authenticated user (derived from
  the JWT principal, never a client-supplied `userId`).

## Schema

`RefreshToken.tokenFamily` (nullable, indexed) added via migration
`20261222000001_security_hardening`.

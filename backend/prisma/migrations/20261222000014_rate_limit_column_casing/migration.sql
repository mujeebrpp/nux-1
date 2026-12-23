-- Migration: 20261222000014_rate_limit_column_casing
-- The rate_limit migration created the RateLimit columns unquoted, so
-- PostgreSQL folded them to lower case ("resetat", "createdat", "updatedat").
-- Every other table in this schema uses camelCase, and both the Prisma model
-- and AuthRateLimitGuard's raw upsert reference the camelCase names, so the
-- auth endpoints failed with `column RateLimit.resetAt does not exist`.

ALTER TABLE "RateLimit" RENAME COLUMN "resetat" TO "resetAt";
ALTER TABLE "RateLimit" RENAME COLUMN "createdat" TO "createdAt";
ALTER TABLE "RateLimit" RENAME COLUMN "updatedat" TO "updatedAt";

-- Migration: 20261222000001_security_hardening
-- Adds token family support to RefreshToken for reuse detection & family revocation.

-- Add tokenFamily column to RefreshToken.
ALTER TABLE "RefreshToken" ADD COLUMN "tokenFamily" TEXT;

-- Add index on tokenFamily for efficient family revocation lookups.
CREATE INDEX "RefreshToken_tokenFamily_idx" ON "RefreshToken"("tokenFamily");

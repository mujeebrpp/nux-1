-- Migration: 20261222000004_membership_models
-- Adds MembershipPlan, Membership, and MembershipUsage tables for family
-- and membership management.

-- MembershipPlan table
CREATE TABLE IF NOT EXISTS "MembershipPlan" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "durationMonths" INTEGER NOT NULL,
    "benefits" JSON,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "MembershipPlan_pkey" PRIMARY KEY ("id")
);

-- Unique constraint on MembershipPlan.code
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'MembershipPlan_code_key'
          AND conrelid = '"MembershipPlan"'::regclass
    ) THEN
        ALTER TABLE "MembershipPlan" ADD CONSTRAINT "MembershipPlan_code_key" UNIQUE ("code");
    END IF;
END $$;

-- Membership table
CREATE TABLE IF NOT EXISTS "Membership" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "familyId" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Membership_pkey" PRIMARY KEY ("id")
);

-- Foreign keys for Membership
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'Membership_planId_fkey'
          AND table_name = 'Membership'
    ) THEN
        ALTER TABLE "Membership" ADD CONSTRAINT "Membership_planId_fkey"
            FOREIGN KEY ("planId") REFERENCES "MembershipPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'Membership_userId_fkey'
          AND table_name = 'Membership'
    ) THEN
        ALTER TABLE "Membership" ADD CONSTRAINT "Membership_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'Membership_familyId_fkey'
          AND table_name = 'Membership'
    ) THEN
        ALTER TABLE "Membership" ADD CONSTRAINT "Membership_familyId_fkey"
            FOREIGN KEY ("familyId") REFERENCES "Family"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

-- Unique constraint on Membership(userId, planId, familyId)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'Membership_userId_planId_familyId_key'
          AND conrelid = '"Membership"'::regclass
    ) THEN
        ALTER TABLE "Membership" ADD CONSTRAINT "Membership_userId_planId_familyId_key"
            UNIQUE ("userId", "planId", "familyId");
    END IF;
END $$;

-- MembershipUsage table
CREATE TABLE IF NOT EXISTS "MembershipUsage" (
    "id" TEXT NOT NULL,
    "membershipId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bookingId" TEXT,
    "usedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "benefitType" TEXT,
    "amountSaved" DECIMAL(12,2),
    CONSTRAINT "MembershipUsage_pkey" PRIMARY KEY ("id")
);

-- Foreign keys for MembershipUsage
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'MembershipUsage_membershipId_fkey'
          AND table_name = 'MembershipUsage'
    ) THEN
        ALTER TABLE "MembershipUsage" ADD CONSTRAINT "MembershipUsage_membershipId_fkey"
            FOREIGN KEY ("membershipId") REFERENCES "Membership"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'MembershipUsage_userId_fkey'
          AND table_name = 'MembershipUsage'
    ) THEN
        ALTER TABLE "MembershipUsage" ADD CONSTRAINT "MembershipUsage_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'MembershipUsage_bookingId_fkey'
          AND table_name = 'MembershipUsage'
    ) THEN
        ALTER TABLE "MembershipUsage" ADD CONSTRAINT "MembershipUsage_bookingId_fkey"
            FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS "Membership_userId_idx" ON "Membership"("userId");
CREATE INDEX IF NOT EXISTS "Membership_familyId_idx" ON "Membership"("familyId");
CREATE INDEX IF NOT EXISTS "Membership_planId_idx" ON "Membership"("planId");
CREATE INDEX IF NOT EXISTS "MembershipUsage_membershipId_idx" ON "MembershipUsage"("membershipId");
CREATE INDEX IF NOT EXISTS "MembershipUsage_userId_idx" ON "MembershipUsage"("userId");
CREATE INDEX IF NOT EXISTS "MembershipUsage_bookingId_idx" ON "MembershipUsage"("bookingId");

-- Add memberships and membershipUsages relations to User table
-- (User table already exists from init migration; relations are virtual in Prisma)

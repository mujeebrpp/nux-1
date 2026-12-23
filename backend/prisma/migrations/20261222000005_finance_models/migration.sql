-- Migration: 20261222000005_finance_models
-- Adds FinancialEvent, PaymentReconciliation tables, Refund status enum,
-- and idempotencyKey on Payment.

-- Create RefundStatus enum type
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'RefundStatus') THEN
        CREATE TYPE "RefundStatus" AS ENUM ('PENDING', 'APPROVED', 'COMPLETED', 'REJECTED');
    END IF;
END $$;

-- Add idempotencyKey column to Payment
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'Payment' AND column_name = 'idempotencyKey'
    ) THEN
        ALTER TABLE "Payment" ADD COLUMN "idempotencyKey" TEXT;
    END IF;
END $$;

-- Unique constraint on Payment.idempotencyKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'Payment_idempotencyKey_key'
          AND conrelid = '"Payment"'::regclass
    ) THEN
        ALTER TABLE "Payment" ADD CONSTRAINT "Payment_idempotencyKey_key" UNIQUE ("idempotencyKey");
    END IF;
END $$;

-- Convert Refund.status from String to RefundStatus enum
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'Refund' AND column_name = 'status' AND data_type = 'text'
    ) THEN
        ALTER TABLE "Refund" ALTER COLUMN "status" TYPE "RefundStatus"
            USING "status"::"RefundStatus";
    END IF;
END $$;

-- Add approvedBy, approvedAt to Refund
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'Refund' AND column_name = 'approvedBy'
    ) THEN
        ALTER TABLE "Refund" ADD COLUMN "approvedBy" TEXT;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'Refund' AND column_name = 'approvedAt'
    ) THEN
        ALTER TABLE "Refund" ADD COLUMN "approvedAt" TIMESTAMP(3);
    END IF;
END $$;

-- Add idempotencyKey column to Receipt
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'Receipt' AND column_name = 'idempotencyKey'
    ) THEN
        ALTER TABLE "Receipt" ADD COLUMN "idempotencyKey" TEXT;
    END IF;
END $$;

-- Unique constraint on Receipt.idempotencyKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'Receipt_idempotencyKey_key'
          AND conrelid = '"Receipt"'::regclass
    ) THEN
        ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_idempotencyKey_key" UNIQUE ("idempotencyKey");
    END IF;
END $$;

-- FinancialEvent table
CREATE TABLE IF NOT EXISTS "FinancialEvent" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "reference" TEXT,
    "bookingId" TEXT,
    "paymentId" TEXT,
    "refundId" TEXT,
    "receiptId" TEXT,
    "actorId" TEXT,
    "metadata" JSON,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FinancialEvent_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'FinancialEvent_bookingId_fkey'
          AND table_name = 'FinancialEvent'
    ) THEN
        ALTER TABLE "FinancialEvent" ADD CONSTRAINT "FinancialEvent_bookingId_fkey"
            FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'FinancialEvent_paymentId_fkey'
          AND table_name = 'FinancialEvent'
    ) THEN
        ALTER TABLE "FinancialEvent" ADD CONSTRAINT "FinancialEvent_paymentId_fkey"
            FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'FinancialEvent_refundId_fkey'
          AND table_name = 'FinancialEvent'
    ) THEN
        ALTER TABLE "FinancialEvent" ADD CONSTRAINT "FinancialEvent_refundId_fkey"
            FOREIGN KEY ("refundId") REFERENCES "Refund"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'FinancialEvent_actorId_fkey'
          AND table_name = 'FinancialEvent'
    ) THEN
        ALTER TABLE "FinancialEvent" ADD CONSTRAINT "FinancialEvent_actorId_fkey"
            FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'FinancialEvent_receiptId_fkey'
          AND table_name = 'FinancialEvent'
    ) THEN
        ALTER TABLE "FinancialEvent" ADD CONSTRAINT "FinancialEvent_receiptId_fkey"
            FOREIGN KEY ("receiptId") REFERENCES "Receipt"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "FinancialEvent_bookingId_idx" ON "FinancialEvent"("bookingId");
CREATE INDEX IF NOT EXISTS "FinancialEvent_paymentId_idx" ON "FinancialEvent"("paymentId");
CREATE INDEX IF NOT EXISTS "FinancialEvent_refundId_idx" ON "FinancialEvent"("refundId");
CREATE INDEX IF NOT EXISTS "FinancialEvent_receiptId_idx" ON "FinancialEvent"("receiptId");
CREATE INDEX IF NOT EXISTS "FinancialEvent_type_idx" ON "FinancialEvent"("type");
CREATE INDEX IF NOT EXISTS "FinancialEvent_createdAt_idx" ON "FinancialEvent"("createdAt");

-- PaymentReconciliation table
CREATE TABLE IF NOT EXISTS "PaymentReconciliation" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "locationId" TEXT,
    "totalCollected" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "totalRefunded" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "netAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "reconciliationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PaymentReconciliation_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'PaymentReconciliation_locationId_fkey'
          AND table_name = 'PaymentReconciliation'
    ) THEN
        ALTER TABLE "PaymentReconciliation" ADD CONSTRAINT "PaymentReconciliation_locationId_fkey"
            FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'PaymentReconciliation_reconciliationId_key'
          AND conrelid = '"PaymentReconciliation"'::regclass
    ) THEN
        ALTER TABLE "PaymentReconciliation" ADD CONSTRAINT "PaymentReconciliation_reconciliationId_key" UNIQUE ("reconciliationId");
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "PaymentReconciliation_locationId_idx" ON "PaymentReconciliation"("locationId");
CREATE INDEX IF NOT EXISTS "PaymentReconciliation_date_idx" ON "PaymentReconciliation"("date");
CREATE INDEX IF NOT EXISTS "PaymentReconciliation_reconciliationId_idx" ON "PaymentReconciliation"("reconciliationId");

-- Add financialEvents relations to User and Booking (virtual in Prisma, no DB changes needed)

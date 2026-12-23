-- Add the audit timestamps that BookingCategory and BookingPackage were missing.
-- The booking-catalog services sort both tables by `createdAt`, which Prisma
-- rejected at runtime ("Unknown argument `createdAt`") because the columns
-- were never part of the original create-table migration.

ALTER TABLE "BookingCategory" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "BookingCategory" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "BookingCategory" ALTER COLUMN "updatedAt" DROP DEFAULT;

ALTER TABLE "BookingPackage" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "BookingPackage" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "BookingPackage" ALTER COLUMN "updatedAt" DROP DEFAULT;

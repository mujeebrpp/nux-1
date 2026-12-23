-- Migration: 20261222000007_cafe_models
-- Adds Cafe Management domain models: CafeTable, MenuCategory, MenuItem,
-- CafeOrder, CafeOrderItem.

-- CafeTable table
CREATE TABLE IF NOT EXISTS "CafeTable" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "seats" INTEGER NOT NULL DEFAULT 6,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CafeTable_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CafeTable_code_key' AND conrelid = '"CafeTable"'::regclass) THEN
        ALTER TABLE "CafeTable" ADD CONSTRAINT "CafeTable_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'CafeTable_locationId_fkey' AND table_name = 'CafeTable') THEN
        ALTER TABLE "CafeTable" ADD CONSTRAINT "CafeTable_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "CafeTable_locationId_idx" ON "CafeTable"("locationId");
CREATE INDEX IF NOT EXISTS "CafeTable_code_idx" ON "CafeTable"("code");

-- MenuCategory table
CREATE TABLE IF NOT EXISTS "MenuCategory" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "locationId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "MenuCategory_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MenuCategory_code_key' AND conrelid = '"MenuCategory"'::regclass) THEN
        ALTER TABLE "MenuCategory" ADD CONSTRAINT "MenuCategory_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'MenuCategory_locationId_fkey' AND table_name = 'MenuCategory') THEN
        ALTER TABLE "MenuCategory" ADD CONSTRAINT "MenuCategory_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "MenuCategory_locationId_idx" ON "MenuCategory"("locationId");
CREATE INDEX IF NOT EXISTS "MenuCategory_code_idx" ON "MenuCategory"("code");

-- MenuItem table
CREATE TABLE IF NOT EXISTS "MenuItem" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "categoryId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "MenuItem_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MenuItem_code_key' AND conrelid = '"MenuItem"'::regclass) THEN
        ALTER TABLE "MenuItem" ADD CONSTRAINT "MenuItem_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'MenuItem_categoryId_fkey' AND table_name = 'MenuItem') THEN
        ALTER TABLE "MenuItem" ADD CONSTRAINT "MenuItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "MenuCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'MenuItem_locationId_fkey' AND table_name = 'MenuItem') THEN
        ALTER TABLE "MenuItem" ADD CONSTRAINT "MenuItem_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "MenuItem_categoryId_idx" ON "MenuItem"("categoryId");
CREATE INDEX IF NOT EXISTS "MenuItem_locationId_idx" ON "MenuItem"("locationId");
CREATE INDEX IF NOT EXISTS "MenuItem_code_idx" ON "MenuItem"("code");

-- CafeOrder table
CREATE TABLE IF NOT EXISTS "CafeOrder" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "tableId" TEXT,
    "customerId" TEXT,
    "locationId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "totalAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "paymentStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CafeOrder_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'CafeOrder_code_key' AND conrelid = '"CafeOrder"'::regclass) THEN
        ALTER TABLE "CafeOrder" ADD CONSTRAINT "CafeOrder_code_key" UNIQUE ("code");
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'CafeOrder_tableId_fkey' AND table_name = 'CafeOrder') THEN
        ALTER TABLE "CafeOrder" ADD CONSTRAINT "CafeOrder_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "CafeTable"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'CafeOrder_customerId_fkey' AND table_name = 'CafeOrder') THEN
        ALTER TABLE "CafeOrder" ADD CONSTRAINT "CafeOrder_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'CafeOrder_locationId_fkey' AND table_name = 'CafeOrder') THEN
        ALTER TABLE "CafeOrder" ADD CONSTRAINT "CafeOrder_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "CafeOrder_tableId_idx" ON "CafeOrder"("tableId");
CREATE INDEX IF NOT EXISTS "CafeOrder_locationId_idx" ON "CafeOrder"("locationId");
CREATE INDEX IF NOT EXISTS "CafeOrder_customerId_idx" ON "CafeOrder"("customerId");
CREATE INDEX IF NOT EXISTS "CafeOrder_status_idx" ON "CafeOrder"("status");
CREATE INDEX IF NOT EXISTS "CafeOrder_code_idx" ON "CafeOrder"("code");

-- CafeOrderItem table
CREATE TABLE IF NOT EXISTS "CafeOrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "menuItemId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitPrice" DECIMAL(12,2) NOT NULL,
    "totalPrice" DECIMAL(12,2) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CafeOrderItem_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'CafeOrderItem_orderId_fkey' AND table_name = 'CafeOrderItem') THEN
        ALTER TABLE "CafeOrderItem" ADD CONSTRAINT "CafeOrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "CafeOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'CafeOrderItem_menuItemId_fkey' AND table_name = 'CafeOrderItem') THEN
        ALTER TABLE "CafeOrderItem" ADD CONSTRAINT "CafeOrderItem_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS "CafeOrderItem_orderId_idx" ON "CafeOrderItem"("orderId");
CREATE INDEX IF NOT EXISTS "CafeOrderItem_menuItemId_idx" ON "CafeOrderItem"("menuItemId");
CREATE INDEX IF NOT EXISTS "CafeOrderItem_status_idx" ON "CafeOrderItem"("status");

-- Add cafe relations to Location and User (virtual in Prisma, no DB changes needed)
-- Location.cafeTables, Location.menuCategories, Location.cafeOrders, Location.menuItems
-- User.cafeOrders

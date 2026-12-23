-- More shop settings editable from Admin > Settings.
ALTER TABLE "Setting" ADD COLUMN "email" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Setting" ADD COLUMN "hours" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Setting" ADD COLUMN "acceptOrders" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Setting" ADD COLUMN "lowStockAt" INTEGER NOT NULL DEFAULT 10;

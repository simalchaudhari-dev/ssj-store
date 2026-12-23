-- Every product gets a permanent UUID next to its numeric id (easy to track across orders, exports and systems).
-- The default fills the UUID for existing rows and for new ones created from anywhere.
ALTER TABLE "Product" ADD COLUMN "uuid" TEXT NOT NULL DEFAULT gen_random_uuid()::text;
CREATE UNIQUE INDEX "Product_uuid_key" ON "Product"("uuid");

-- Order lines remember which product they were for (still no foreign key: deleting a product keeps old orders intact).
ALTER TABLE "OrderItem" ADD COLUMN "productUuid" TEXT;

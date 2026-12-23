-- Customer personal data is now encrypted by the app (AES-256-GCM, see src/server/crypto.js).
-- Encrypted text cannot be searched or made unique, so lookups use a keyed hash ("blind index") stored beside it.
-- Existing rows are encrypted and their hashes filled in by `npm run db:encrypt` (run it once after this migration).

-- User: unique email / mobile now live on the hashes
DROP INDEX "User_email_key";
DROP INDEX "User_phone_key";
ALTER TABLE "User" ADD COLUMN "emailHash" TEXT;
ALTER TABLE "User" ADD COLUMN "phoneHash" TEXT;
CREATE UNIQUE INDEX "User_emailHash_key" ON "User"("emailHash");
CREATE UNIQUE INDEX "User_phoneHash_key" ON "User"("phoneHash");

-- Order: grouping and "my orders" matching by mobile number use the hash
DROP INDEX "Order_phone_idx";
ALTER TABLE "Order" ADD COLUMN "phoneHash" TEXT;
CREATE INDEX "Order_phoneHash_idx" ON "Order"("phoneHash");

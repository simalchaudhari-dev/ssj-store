-- Integration settings (SMTP, Cloudinary) edited from Admin > Settings. They override the .env values.
-- Values are encrypted by the app (src/server/crypto.js).
CREATE TABLE "Config" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Config_pkey" PRIMARY KEY ("key")
);
ALTER TABLE "Config" ENABLE ROW LEVEL SECURITY;

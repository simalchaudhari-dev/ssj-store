import { handle, json, readJson } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { settingsUpdate } from "@/server/api/schemas";
import { getSettings, updateSettings } from "@/server/api/contentService";

export const dynamic = "force-dynamic";

/** GET /api/admin/settings -> { settings: { name, tagline, address, phones, deliveryFee, freeDeliveryAbove } } */
export const GET = handle(async (request) => {
  await requireAdmin(request);
  return json({ settings: await getSettings() });
});

/** PATCH /api/admin/settings  any of { name, tagline, address, phones, deliveryFee, freeDeliveryAbove } -> { settings } */
export const PATCH = handle(async (request) => {
  await requireAdmin(request);
  return json({ settings: await updateSettings(await readJson(request, settingsUpdate)) });
});

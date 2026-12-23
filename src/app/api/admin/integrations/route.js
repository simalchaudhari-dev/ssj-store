import { z } from "zod";
import { handle } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { channelFor, readSealed, sealedJson } from "@/server/channel";
import { describeIntegrations, saveIntegrations } from "@/server/integrations";

export const dynamic = "force-dynamic";

const body = z.object({ values: z.record(z.string(), z.union([z.string().max(500, "Too long"), z.null()])) });

/**
 * GET /api/admin/integrations -> { enc }  (decrypts to { groups: [{ id, title, fields: [{ key, label, secret, set, source, value }] }] })
 * Needs the x-chan header from GET .../channel. The password, API key and API secret are never in the list.
 */
export const GET = handle(async (request) => {
  const admin = await requireAdmin(request);
  const ch = channelFor(request, admin.username);
  return sealedJson(ch, { groups: await describeIntegrations() });
});

/** PATCH /api/admin/integrations  { enc } (decrypts to { values: { SMTP_HOST: "...", CLOUDINARY_FOLDER: null } })  -> { enc } */
export const PATCH = handle(async (request) => {
  const admin = await requireAdmin(request);
  const ch = channelFor(request, admin.username);
  const { values } = await readSealed(request, ch, body);
  return sealedJson(ch, { groups: await saveIntegrations(values) });
});

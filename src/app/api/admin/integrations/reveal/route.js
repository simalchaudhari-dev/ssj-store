import { z } from "zod";
import { handle } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { channelFor, readSealed, sealedJson } from "@/server/channel";
import { revealIntegration } from "@/server/integrations";

export const dynamic = "force-dynamic";

const body = z.object({ key: z.string().max(60) });

/** POST /api/admin/integrations/reveal  { enc } (decrypts to { key })  ->  { enc } (decrypts to { value }). Admin login required; encrypted both ways. */
export const POST = handle(async (request) => {
  const admin = await requireAdmin(request);
  const ch = channelFor(request, admin.username);
  const data = await readSealed(request, ch, body);
  return sealedJson(ch, { value: await revealIntegration(admin.username, data) });
});

import { handle, json } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { openChannel } from "@/server/channel";

export const dynamic = "force-dynamic";

/** GET /api/admin/integrations/channel -> { id, key }   key for the encrypted Settings requests (see server/channel.js) */
export const GET = handle(async (request) => {
  const admin = await requireAdmin(request);
  return json(openChannel(admin.username));
});

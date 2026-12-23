import { handle, json, readJson } from "@/server/http";
import { requireSession, requireUser } from "@/server/auth/guards";
import { profileSchema } from "@/server/auth/schemas";
import { publicUser, updateProfile } from "@/server/auth/service";

export const dynamic = "force-dynamic";

/** GET /api/auth/me  ->  200 { user }  or  401 when not logged in */
export const GET = handle(async (request) => json({ user: publicUser(await requireUser(request)) }));

/** PATCH /api/auth/me  { name, email, phone, address?, city?, pincode? }  ->  200 { user } */
export const PATCH = handle(async (request) => {
  const { user } = await requireSession(request);
  const data = await readJson(request, profileSchema);
  return json({ user: publicUser(await updateProfile(user.id, data)) });
});

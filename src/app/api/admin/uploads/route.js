import { ApiError, handle, json, clientIp } from "@/server/http";
import { requireAdmin } from "@/server/auth/guards";
import { hit } from "@/server/auth/rateLimit";
import { MAX_IMAGE_BYTES, cloudinaryConfigured, sniffImage, uploadImage } from "@/server/cloudinary";

export const dynamic = "force-dynamic";

/** GET /api/admin/uploads -> { configured }   (lets the admin screen know whether Cloudinary is set up) */
export const GET = handle(async (request) => {
  await requireAdmin(request);
  return json({ configured: await cloudinaryConfigured() });
});

/**
 * POST /api/admin/uploads  multipart/form-data with one `file` (JPG, PNG, WebP or AVIF, up to 5 MB)
 *   -> 201 { url, publicId, width, height }   the picture is stored in the Cloudinary folder (default "jss")
 */
export const POST = handle(async (request) => {
  await requireAdmin(request);
  const r = hit(`upload:${clientIp(request)}`, { max: 30, windowMs: 60_000 });
  if (!r.ok) throw new ApiError(429, "TOO_MANY_REQUESTS", `Too many uploads. Try again in ${r.retryAfter}s.`, { headers: { "Retry-After": String(r.retryAfter) } });
  if (!(await cloudinaryConfigured())) throw new ApiError(503, "UPLOADS_NOT_CONFIGURED", "Image upload is not set up on this server.");

  if (!(request.headers.get("content-type") || "").includes("multipart/form-data")) throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Send the picture as multipart/form-data.");
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") throw new ApiError(422, "VALIDATION_FAILED", "Choose a picture to upload.", { fields: { file: "Choose a picture to upload." } });
  if (file.size > MAX_IMAGE_BYTES) throw new ApiError(413, "FILE_TOO_LARGE", "The picture is larger than 5 MB.", { fields: { file: "The picture is larger than 5 MB." } });

  const buffer = Buffer.from(await file.arrayBuffer());
  const type = sniffImage(buffer);
  if (!type) throw new ApiError(422, "UNSUPPORTED_IMAGE", "Only JPG, PNG, WebP or AVIF pictures are allowed.", { fields: { file: "Only JPG, PNG, WebP or AVIF pictures are allowed." } });

  return json(await uploadImage(buffer, type), 201);
});

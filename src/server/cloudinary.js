import { createHash } from "node:crypto";
import { ApiError } from "./http";
import { integrationEnv } from "./integrations";

/*
 * Uploads product pictures to Cloudinary (signed upload, done on the server so the API secret never reaches the browser).
 *   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_FOLDER (default "jss")
 */
export const cloudinaryConfigured = async () => {
  const env = await integrationEnv(); // saved in Admin > Settings, else .env
  return Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
};

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Real file type from the first bytes (the browser-supplied type can be faked). */
export function sniffImage(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.length > 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (buf.length > 12 && buf.subarray(4, 8).toString("ascii") === "ftyp" && /avif|avis/.test(buf.subarray(8, 12).toString("ascii"))) return "image/avif";
  return null;
}

/** Uploads one image buffer into the configured folder. Returns { url, publicId, width, height }. */
export async function uploadImage(buffer, mimeType) {
  const env = await integrationEnv();
  if (!(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET)) throw new ApiError(503, "UPLOADS_NOT_CONFIGURED", "Image upload is not set up on this server.");
  const cloud = env.CLOUDINARY_CLOUD_NAME;
  const folder = (env.CLOUDINARY_FOLDER || "jss").trim();
  const timestamp = String(Math.floor(Date.now() / 1000));

  // Signature = SHA-1 of the sorted "key=value&..." parameters followed directly by the API secret.
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`).digest("hex");

  const form = new FormData();
  form.set("file", new Blob([buffer], { type: mimeType }), "upload");
  form.set("api_key", env.CLOUDINARY_API_KEY);
  form.set("timestamp", timestamp);
  form.set("folder", folder);
  form.set("signature", signature);

  let res;
  try {
    res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`, { method: "POST", body: form, signal: AbortSignal.timeout(30_000) });
  } catch (e) {
    throw new ApiError(502, "UPLOAD_FAILED", "Could not reach the image service. Please try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("[cloudinary] upload failed:", res.status, data?.error?.message); // never log the key or secret
    throw new ApiError(502, "UPLOAD_FAILED", "The image service refused the upload. Check the Cloudinary settings.");
  }
  // f_auto,q_auto = Cloudinary picks the lightest format and quality for each visitor's browser
  return { url: String(data.secure_url).replace("/upload/", "/upload/f_auto,q_auto/"), publicId: data.public_id, width: data.width, height: data.height };
}

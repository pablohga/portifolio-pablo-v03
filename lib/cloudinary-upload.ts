import { createHash } from "crypto";

// Signed uploads to Cloudinary's REST API. The browser posts to /api/upload,
// which picks the folder server-side and signs with CLOUDINARY_API_SECRET, so
// the folder can't be chosen by the client and no unsigned preset is needed.

export const UPLOAD_FOLDERS = {
  project: "user_uploads/user-projects",
  testimonial: "user_uploads/testimonials",
  contact: "user_uploads/contact",
  profile: "user_uploads/profile-pictures",
  hero: "user_uploads/user-herobanner",
  seo: "user_uploads/seo",
} as const;

export type UploadKind = keyof typeof UPLOAD_FOLDERS;

export function isUploadKind(value: unknown): value is UploadKind {
  return typeof value === "string" && Object.hasOwn(UPLOAD_FOLDERS, value);
}

// Vercel rejects function request bodies over 4.5MB, so stay under it.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

// file.type comes from the client and can be anything; check the actual bytes.
export function detectImageType(bytes: Uint8Array): string | null {
  const startsWith = (sig: number[], offset = 0) =>
    sig.every((b, i) => bytes[offset + i] === b);

  if (startsWith([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  // "RIFF" .... "WEBP"
  if (startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8))
    return "image/webp";
  return null;
}

// https://cloudinary.com/documentation/authentication_signatures
function sign(params: Record<string, string>, apiSecret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(toSign + apiSecret).digest("hex");
}

export async function uploadImageToCloudinary(
  file: Blob,
  kind: UploadKind,
  userId: string
): Promise<{ secure_url: string; public_id: string }> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary env vars are not configured");
  }

  const params: Record<string, string> = {
    folder: `${UPLOAD_FOLDERS[kind]}/${userId}`,
    timestamp: Math.floor(Date.now() / 1000).toString(),
  };

  const body = new FormData();
  body.append("file", file);
  for (const [key, value] of Object.entries(params)) body.append(key, value);
  body.append("api_key", apiKey);
  body.append("signature", sign(params, apiSecret));

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body,
  });
  const result = await response.json().catch(() => null);

  if (!response.ok || typeof result?.secure_url !== "string") {
    console.error("Cloudinary upload failed:", response.status, result?.error);
    throw new Error("Cloudinary upload failed");
  }

  return { secure_url: result.secure_url, public_id: result.public_id };
}

import type { UploadKind } from "@/lib/cloudinary-upload";

// Client-side helper for /api/upload. Throws an Error with the server's
// message when the upload is rejected or fails.
export async function uploadImage(
  file: File,
  kind: UploadKind
): Promise<{ secure_url: string; public_id: string }> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("kind", kind);

  const res = await fetch("/api/upload", { method: "POST", body: formData });
  const data = await res.json().catch(() => null);
  if (!res.ok || typeof data?.secure_url !== "string") {
    throw new Error(data?.error || "Failed to upload image");
  }
  return data;
}

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { isRateLimited } from "@/lib/rate-limit";
import {
  MAX_UPLOAD_BYTES,
  detectImageType,
  isUploadKind,
  uploadImageToCloudinary,
} from "@/lib/cloudinary-upload";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // In-memory, so per-instance only; still stops a single client hammering us.
  if (isRateLimited(`upload:${userId}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many uploads. Try again later." }, { status: 429 });
  }

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const kind = data.get("kind");
  if (!isUploadKind(kind)) {
    return NextResponse.json({ error: "Invalid upload kind" }, { status: 400 });
  }

  const file = data.get("file");
  if (!(file instanceof Blob) || file.size === 0) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "File too large. Maximum size is 4MB" }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedType = detectImageType(bytes);
  if (!detectedType) {
    return NextResponse.json(
      { error: "Invalid file type. Only JPG, PNG and WEBP are allowed" },
      { status: 400 }
    );
  }

  try {
    const result = await uploadImageToCloudinary(
      new Blob([bytes], { type: detectedType }),
      kind,
      userId
    );
    return NextResponse.json(result);
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to upload image" }, { status: 502 });
  }
}

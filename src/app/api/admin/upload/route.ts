import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { canManageOperations, getSession } from "@/lib/auth/session";
import { MAX_UPLOAD_BYTES } from "@/lib/config/site";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/integrations/cloudinary";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

/** Magic-byte verification so spoofed Content-Type headers are rejected */
function detectImageMeta(
  buf: Uint8Array
): { ext: "jpg" | "png" | "webp"; mime: "image/jpeg" | "image/png" | "image/webp" } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: "png", mime: "image/png" };
  }
  const riff = String.fromCharCode(buf[0], buf[1], buf[2], buf[3]);
  const webp = String.fromCharCode(buf[8], buf[9], buf[10], buf[11]);
  if (riff === "RIFF" && webp === "WEBP") {
    return { ext: "webp", mime: "image/webp" };
  }
  return null;
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || !canManageOperations(session.role)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid multipart upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "No image file provided." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { ok: false, error: "File must be smaller than 5 MB." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const meta = detectImageMeta(bytes);
  if (!meta) {
    return NextResponse.json(
      { ok: false, error: "Only valid JPEG, PNG, or WebP images are permitted." },
      { status: 400 }
    );
  }

  // Primary: Cloudinary CDN signed upload when configured
  if (isCloudinaryConfigured()) {
    const cloudRes = await uploadImageToCloudinary({
      bytes,
      mimeType: meta.mime,
      folder: "solar-platform/media",
    });
    if (cloudRes.ok) {
      return NextResponse.json({
        ok: true,
        url: cloudRes.url,
        fileName: cloudRes.publicId,
        provider: "cloudinary",
      });
    }
    return NextResponse.json(
      { ok: false, error: cloudRes.error },
      { status: 502 }
    );
  }

  // Fallback: Local D-drive public/uploads/ storage
  const safeName = `${crypto.randomUUID()}.${meta.ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, safeName), bytes);

  return NextResponse.json({
    ok: true,
    url: `/uploads/${safeName}`,
    fileName: safeName,
    provider: "local",
  });
}

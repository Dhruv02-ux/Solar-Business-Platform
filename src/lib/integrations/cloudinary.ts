import crypto from "node:crypto";

/**
 * Server-only Cloudinary signed upload integration.
 * Uses native Node crypto + fetch (zero extra dependencies, secret stays strictly server-side).
 */

function getCleanCloudName(): string | null {
  const raw = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || "";
  if (!raw || raw.includes("@") || raw.includes(":")) return null;
  return /^[a-zA-Z0-9_-]+$/.test(raw) ? raw : null;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    getCleanCloudName() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

export function getCloudinaryStatus() {
  const cloudName = getCleanCloudName();
  const hasKey = Boolean(process.env.CLOUDINARY_API_KEY?.trim());
  const hasSecret = Boolean(process.env.CLOUDINARY_API_SECRET?.trim());
  return {
    configured: Boolean(cloudName && hasKey && hasSecret),
    cloudNameSet: Boolean(cloudName),
    hasInvalidCloudNameFormat: Boolean(
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.includes("@")
    ),
  };
}

export async function uploadImageToCloudinary(params: {
  bytes: Uint8Array;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  folder?: string;
}): Promise<{ ok: true; url: string; publicId: string } | { ok: false; error: string }> {
  const cloudName = getCleanCloudName();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return { ok: false, error: "Cloudinary credentials are not fully configured." };
  }

  const folder = params.folder || "solar-platform/media";
  const timestamp = Math.floor(Date.now() / 1000);
  // Cloudinary signature requires alphabetically sorted params concatenated with api_secret
  const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(stringToSign)
    .digest("hex");

  const base64 = Buffer.from(params.bytes).toString("base64");
  const dataUri = `data:${params.mimeType};base64,${base64}`;

  const form = new FormData();
  form.append("file", dataUri);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  form.append("folder", folder);

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: form,
      }
    );
    const json = (await res.json()) as {
      secure_url?: string;
      public_id?: string;
      error?: { message?: string };
    };
    if (!res.ok || !json.secure_url || !json.public_id) {
      return {
        ok: false,
        error: json.error?.message || `Cloudinary upload failed (HTTP ${res.status}).`,
      };
    }

    // Apply automatic modern format (WebP/AVIF) & balanced quality via CDN transform
    const optimizedUrl = json.secure_url.replace(
      "/upload/",
      "/upload/f_auto,q_auto/"
    );
    return { ok: true, url: optimizedUrl, publicId: json.public_id };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error uploading to Cloudinary.",
    };
  }
}

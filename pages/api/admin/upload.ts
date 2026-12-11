import type { NextApiRequest, NextApiResponse } from "next";
import crypto from "crypto";
import { requireAdmin } from "../../../lib/adminAuth";
import { getSupabaseAdmin } from "../../../lib/supabase";
import { sanitizeText } from "../../../lib/validation";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "4mb",
    },
  },
};

const STORAGE_BUCKET = "anshucore-assets";
const MAX_FILE_BYTES = 3 * 1024 * 1024;

const MIME_TO_EXT: Record<string, { mime: string; ext: string }> = {
  "image/webp": { mime: "image/webp", ext: "webp" },
  "image/png": { mime: "image/png", ext: "png" },
  "image/jpeg": { mime: "image/jpeg", ext: "jpg" },
  "image/jpg": { mime: "image/jpeg", ext: "jpg" },
};

const ALLOWED_FOLDERS = new Set(["websites", "apks", "seo"]);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const session = await requireAdmin(req, res);
  if (!session) return;

  const admin = getSupabaseAdmin();
  if (!admin) {
    return res.status(503).json({
      success: false,
      error: "Supabase Storage is not configured.",
    });
  }

  const body = req.body || {};
  const rawFolder = sanitizeText(body.folder, 30).toLowerCase();
  const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "websites";
  const rawBase64 = typeof body.base64Data === "string" ? body.base64Data.trim() : "";
  const rawMime = sanitizeText(body.mimeType, 50).toLowerCase();
  const rawFileName = sanitizeText(body.fileName, 100);

  if (!rawBase64) {
    return res.status(400).json({
      success: false,
      error: "Image payload is required.",
    });
  }

  let detectedMime = rawMime;
  let pureBase64 = rawBase64;
  const dataUrlMatch = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/i.exec(rawBase64);
  if (dataUrlMatch) {
    detectedMime = dataUrlMatch[1].toLowerCase();
    pureBase64 = dataUrlMatch[2];
  }

  const mimeInfo = MIME_TO_EXT[detectedMime];
  if (!mimeInfo) {
    return res.status(400).json({
      success: false,
      error: "Unsupported image format. Accepted: WebP, PNG, JPEG.",
    });
  }

  let fileBuffer: Buffer;
  try {
    fileBuffer = Buffer.from(pureBase64, "base64");
  } catch {
    return res.status(400).json({
      success: false,
      error: "Invalid base64 image payload.",
    });
  }

  if (fileBuffer.byteLength === 0 || fileBuffer.byteLength > MAX_FILE_BYTES) {
    return res.status(400).json({
      success: false,
      error: "Uploaded image must be between 1 byte and 3 MB.",
    });
  }

  const safeBaseName =
    rawFileName
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "asset";

  const uniqueId = crypto.randomBytes(6).toString("hex");
  const storagePath = `${folder}/${Date.now()}-${uniqueId}-${safeBaseName}.${mimeInfo.ext}`;

  try {
    await admin.storage
      .createBucket(STORAGE_BUCKET, { public: true })
      .catch(() => {});

    const { error: uploadErr } = await admin.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, fileBuffer, {
        contentType: mimeInfo.mime,
        upsert: false,
      });

    if (uploadErr) {
      return res.status(500).json({
        success: false,
        error: uploadErr.message || "Storage upload failed.",
      });
    }

    const { data: urlData } = admin.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(storagePath);

    return res.status(200).json({
      success: true,
      url: urlData.publicUrl,
      path: storagePath,
      sizeBytes: fileBuffer.byteLength,
    });
  } catch (err) {
    console.error("[api/admin/upload] error:", err);
    return res.status(500).json({
      success: false,
      error: "Unexpected error uploading asset to Supabase Storage.",
    });
  }
}

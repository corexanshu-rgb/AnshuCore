import type { NextApiResponse } from "next";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeText(input: unknown, maxLen = 500): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/javascript:/gi, "")
    .replace(/data:text\/html/gi, "")
    .trim()
    .slice(0, maxLen);
}

export function sanitizeRichMultiline(input: unknown, maxLen = 4000): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/javascript:/gi, "")
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidHttpUrl(url: string): boolean {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidHttpsUrl(url: string): boolean {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeImageAssetUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith("/")) return !url.startsWith("//");
  return isValidHttpUrl(url);
}

export function isSafeLinkTarget(url: string): boolean {
  const trimmed = (url || "").trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("#") || (trimmed.startsWith("/") && !trimmed.startsWith("//"))) {
    return true;
  }
  return isValidHttpUrl(trimmed);
}

export function toSlug(input: string, fallback = "item"): string {
  const clean = (input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return clean || fallback;
}

export function sanitizeStringArray(input: unknown, maxItems = 30, maxLen = 120): string[] {
  if (Array.isArray(input)) {
    return input
      .map((item) => sanitizeText(String(item || ""), maxLen))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  if (typeof input === "string") {
    return input
      .split(/[\n,]+/)
      .map((s) => sanitizeText(s, maxLen))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
}

interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

export function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = rateBuckets.get(bucketKey) || { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateBuckets.set(bucketKey, bucket);
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps.push(now);
  rateBuckets.set(bucketKey, bucket);

  if (rateBuckets.size > 2000) {
    for (const [k, b] of rateBuckets.entries()) {
      if (b.timestamps.every((t) => now - t >= windowMs)) {
        rateBuckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

export async function safeRevalidatePaths(
  res: NextApiResponse,
  paths: string[]
): Promise<void> {
  const uniquePaths = Array.from(new Set(paths));
  for (const p of uniquePaths) {
    try {
      await res.revalidate(p);
    } catch {
      // Non-fatal in local dev or static pages not yet materialized
    }
  }
}

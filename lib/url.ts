/**
 * Shared URL normalization and display helpers for live website previews.
 * Safe for both Server Components and Client Components.
 */

const UNSAFE_SCHEME_RE = /^(javascript|data|vbscript|file):/i;

export function normalizePreviewUrl(rawUrl: string): string {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed || UNSAFE_SCHEME_RE.test(trimmed)) return "";

  // Preserve safe single-leading-slash internal paths (reject protocol-relative //)
  if (trimmed.startsWith("/")) {
    return trimmed.startsWith("//") ? "" : trimmed;
  }

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed.replace(/^\/+/, "")}`;

  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

export function extractDisplayDomain(
  rawUrl: string,
  fallback = "anshucore.in"
): string {
  const normalized = normalizePreviewUrl(rawUrl);
  if (!normalized) return fallback;
  if (normalized.startsWith("/")) return fallback;
  try {
    const parsed = new URL(normalized);
    return parsed.hostname.replace(/^www\./i, "") || fallback;
  } catch {
    return (
      normalized.replace(/^https?:\/\//i, "").replace(/\/.*$/, "") || fallback
    );
  }
}

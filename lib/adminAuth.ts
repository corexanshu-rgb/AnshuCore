import type { NextApiRequest, NextApiResponse } from "next";
import type { IncomingMessage, ServerResponse } from "http";
import type { User } from "@supabase/supabase-js";
import { createSupabaseAuthClient } from "./supabase";

export const ADMIN_ACCESS_COOKIE = "ac_admin_token";
export const ADMIN_REFRESH_COOKIE = "ac_admin_refresh";
const REFRESH_TTL_SECONDS = 30 * 24 * 60 * 60;
const DEFAULT_ACCESS_TTL_SECONDS = 60 * 60;

function isSecureCookie(): boolean {
  return process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
}

export function parseCookies(
  req: NextApiRequest | IncomingMessage
): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

export function setAdminSessionCookies(
  res: NextApiResponse | ServerResponse,
  accessToken: string,
  refreshToken: string,
  expiresInSeconds: number = DEFAULT_ACCESS_TTL_SECONDS
): void {
  const securePart = isSecureCookie() ? "; Secure" : "";
  const accessMaxAge = Math.max(300, expiresInSeconds);

  const cookies = [
    `${ADMIN_ACCESS_COOKIE}=${encodeURIComponent(accessToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${accessMaxAge}${securePart}`,
    `${ADMIN_REFRESH_COOKIE}=${encodeURIComponent(refreshToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${REFRESH_TTL_SECONDS}${securePart}`,
  ];
  res.setHeader("Set-Cookie", cookies);
}

export function clearAdminSessionCookies(
  res: NextApiResponse | ServerResponse
): void {
  const securePart = isSecureCookie() ? "; Secure" : "";
  const cookies = [
    `${ADMIN_ACCESS_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${securePart}`,
    `${ADMIN_REFRESH_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${securePart}`,
  ];
  res.setHeader("Set-Cookie", cookies);
}

export interface AdminSessionResult {
  user: {
    id: string;
    email: string;
    role: string;
  };
  accessToken: string;
}

export function isAuthorizedAdmin(user: User | null | undefined): boolean {
  if (!user) return false;
  if (user.app_metadata?.role === "admin") return true;

  const rawAllowlist = (process.env.ADMIN_EMAIL || "").trim();
  if (!rawAllowlist) {
    return true;
  }

  const allowedEmails = rawAllowlist
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (allowedEmails.length === 0) return true;

  const email = (user.email || "").trim().toLowerCase();
  return Boolean(email && allowedEmails.includes(email));
}

export function isSameOriginMutation(req: NextApiRequest): boolean {
  const method = (req.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const rawHost = String(
    req.headers["x-forwarded-host"] || req.headers.host || ""
  )
    .split(",")[0]
    .trim()
    .toLowerCase();
  if (!rawHost) return true;

  const origin =
    typeof req.headers.origin === "string" ? req.headers.origin.trim() : "";
  if (origin) {
    if (origin === "null") return false;
    try {
      return new URL(origin).host.toLowerCase() === rawHost;
    } catch {
      return false;
    }
  }

  const referer =
    typeof req.headers.referer === "string" ? req.headers.referer.trim() : "";
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === rawHost;
    } catch {
      return false;
    }
  }

  return true;
}

function mapAdminUser(user: User): AdminSessionResult["user"] {
  return {
    id: user.id,
    email: user.email || "admin",
    role: user.app_metadata?.role === "admin" ? "admin" : "Administrator",
  };
}

/**
 * Verifies admin session cookie via Supabase Auth, enforces admin allowlist,
 * and auto-refreshes expired tokens.
 */
export async function getServerAdminSession(
  req: NextApiRequest | IncomingMessage,
  res?: NextApiResponse | ServerResponse
): Promise<AdminSessionResult | null> {
  const authClient = createSupabaseAuthClient();
  if (!authClient) return null;

  const cookies = parseCookies(req);
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

  const accessToken = bearerToken || cookies[ADMIN_ACCESS_COOKIE] || "";
  const refreshToken = cookies[ADMIN_REFRESH_COOKIE] || "";

  if (accessToken) {
    try {
      const { data, error } = await authClient.auth.getUser(accessToken);
      if (!error && data?.user) {
        if (!isAuthorizedAdmin(data.user)) {
          return null;
        }
        return {
          user: mapAdminUser(data.user),
          accessToken,
        };
      }
    } catch {
      // Fall through to refresh flow
    }
  }

  if (refreshToken) {
    try {
      const { data, error } = await authClient.auth.refreshSession({
        refresh_token: refreshToken,
      });
      if (!error && data?.session && data.user) {
        if (!isAuthorizedAdmin(data.user)) {
          return null;
        }
        if (res) {
          setAdminSessionCookies(
            res,
            data.session.access_token,
            data.session.refresh_token,
            data.session.expires_in
          );
        }
        return {
          user: mapAdminUser(data.user),
          accessToken: data.session.access_token,
        };
      }
    } catch {
      // Invalid or expired refresh token
    }
  }

  return null;
}

export async function requireAdmin(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<AdminSessionResult | null> {
  if (!isSameOriginMutation(req)) {
    res.status(403).json({
      success: false,
      error: "Forbidden. Cross-origin state mutation blocked.",
    });
    return null;
  }

  const session = await getServerAdminSession(req, res);
  if (!session) {
    res.status(401).json({
      success: false,
      error: "Unauthorized. Admin authentication required.",
    });
    return null;
  }
  return session;
}

export function getClientIp(req: NextApiRequest): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  if (Array.isArray(fwd) && fwd[0]) {
    return fwd[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

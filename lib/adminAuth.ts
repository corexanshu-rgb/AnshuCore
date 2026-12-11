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

function mapAdminUser(user: User): AdminSessionResult["user"] {
  return {
    id: user.id,
    email: user.email || "admin",
    role: String(user.user_metadata?.role || user.role || "Administrator"),
  };
}

/**
 * Verifies admin session cookie via Supabase Auth and auto-refreshes expired tokens.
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

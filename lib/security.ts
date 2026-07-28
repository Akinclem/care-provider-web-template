import crypto from "crypto";
import { NextResponse } from "next/server";
import { authenticateSessionToken, SESSION_COOKIE, type AuthenticatedAdminSession } from "./auth";
import { validateCookieMutation } from "./csrf";

export const RECRUITMENT_ROLES = ["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "CARE_COORDINATOR"] as const;
export const BLOG_ROLES = ["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "QA_MANAGER"] as const;
export const ALL_PORTAL_ROLES = ["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "CARE_COORDINATOR", "QA_MANAGER"] as const;
export type PortalRole = typeof RECRUITMENT_ROLES[number] | "QA_MANAGER";

function cookieValue(req: Request, name: string): string | undefined {
    const cookie = req.headers.get("cookie") || "";
    const raw = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
    if (!raw) return undefined;
    try { return decodeURIComponent(raw); } catch { return raw; }
}

export async function requirePortal(req: Request, roles: readonly string[], mutation = false): Promise<{ user: AuthenticatedAdminSession; response?: never } | { user?: never; response: NextResponse }> {
    if (mutation && !validateCookieMutation(req)) return { response: NextResponse.json({ error: "Invalid request origin or CSRF token" }, { status: 403 }) };
    const token = cookieValue(req, SESSION_COOKIE);
    if (!token) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
    let user: AuthenticatedAdminSession | null = null;
    try { user = await authenticateSessionToken(token); } catch { /* fail closed */ }
    if (!user) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
    if (!roles.includes(user.role)) return { response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
    return { user };
}

function safeEqualText(a: string, b: string): boolean {
    const left = Buffer.from(a); const right = Buffer.from(b);
    return left.length === right.length && crypto.timingSafeEqual(left, right);
}

export type SystemPrincipal = { type: "SYSTEM"; audience: "recruitment"; purpose: string };
export function createSystemJobToken(purpose: string, expiresAt = Date.now() + 5 * 60_000): string {
    const secret = process.env.SYSTEM_JOB_SECRET || process.env.CRON_SECRET;
    if (!secret) throw new Error("SYSTEM_JOB_SECRET must be configured");
    const body = Buffer.from(JSON.stringify({ aud: "recruitment", purpose, exp: expiresAt, v: 1 })).toString("base64url");
    const signature = crypto.createHmac("sha256", secret).update(body).digest("base64url");
    return `${body}.${signature}`;
}
export function verifySystemJob(req: Request, purpose: string): SystemPrincipal | null {
    const secret = process.env.SYSTEM_JOB_SECRET || process.env.CRON_SECRET;
    const header = req.headers.get("authorization");
    if (!secret || !header?.startsWith("Bearer ")) return null;
    const token = header.slice(7); const parts = token.split(".");
    if (parts.length !== 2 || token.length > 4096) return null;
    const expected = crypto.createHmac("sha256", secret).update(parts[0]).digest("base64url");
    if (!safeEqualText(parts[1], expected)) return null;
    try {
        const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
        if (payload.v !== 1 || payload.aud !== "recruitment" || payload.purpose !== purpose || !Number.isFinite(payload.exp) || Date.now() >= payload.exp) return null;
        return { type: "SYSTEM", audience: "recruitment", purpose };
    } catch { return null; }
}

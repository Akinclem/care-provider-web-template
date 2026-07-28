import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE = "admin_session";
const SESSION_MAX_AGE = 60 * 60 * 8;
const SESSION_VERSION = 1;

export type AdminSessionUser = { id: string; role: string; name: string };
export type AuthenticatedAdminSession = AdminSessionUser & { sessionIssuedAt: number };
export type SessionPayload = AdminSessionUser & { issuedAt: number; sv: string; v: number };
type AdminUserRecord = AdminSessionUser & { active: boolean; passwordHash: string; updatedAt: Date };
type AdminUserLoader = (id: string) => Promise<AdminUserRecord | null>;

const defaultAdminUserLoader: AdminUserLoader = (id) => prisma.adminUser.findUnique({
    where: { id },
    select: { id: true, name: true, role: true, active: true, passwordHash: true, updatedAt: true },
});
let adminUserLoader: AdminUserLoader = defaultAdminUserLoader;

export function setAdminUserLoaderForTests(loader: AdminUserLoader | null): void {
    if (process.env.NODE_ENV === "production") throw new Error("Test authentication seam is unavailable in production");
    adminUserLoader = loader || defaultAdminUserLoader;
}

function getSecret(): string {
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!secret) throw new Error("ADMIN_SESSION_SECRET must be configured");
    return secret;
}

function safeEqualHex(left: string, right: string): boolean {
    if (!/^[a-f0-9]+$/i.test(left) || left.length !== right.length) return false;
    const a = Buffer.from(left, "hex");
    const b = Buffer.from(right, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function sessionCredentialVersion(passwordHash: string): string {
    return crypto.createHmac("sha256", getSecret()).update(`credential:${passwordHash}`).digest("hex");
}

export function createSessionToken(user: AdminSessionUser, passwordHash: string, issuedAt = Date.now()): string {
    const session: SessionPayload = { ...user, issuedAt, sv: sessionCredentialVersion(passwordHash), v: SESSION_VERSION };
    const userBase64 = Buffer.from(JSON.stringify(session)).toString("base64url");
    const payload = `${issuedAt}:${crypto.randomBytes(16).toString("hex")}:${userBase64}`;
    const hmac = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
    return `${payload}.${hmac}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
    if (token.length > 4096) return null;
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [payload, providedHmac] = parts;
    const expectedHmac = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
    if (!safeEqualHex(providedHmac, expectedHmac)) return null;
    const payloadParts = payload.split(":");
    if (payloadParts.length !== 3) return null;
    const issuedAt = Number(payloadParts[0]);
    const age = (Date.now() - issuedAt) / 1000;
    // Allow up to 5 minutes of clock skew for negative age (if DB clock is ahead of app clock)
    if (!Number.isFinite(issuedAt) || age < -300 || age > SESSION_MAX_AGE) return null;
    try {
        const value = JSON.parse(Buffer.from(payloadParts[2], "base64url").toString("utf8")) as Partial<SessionPayload>;
        if (value.v !== SESSION_VERSION || value.issuedAt !== issuedAt || typeof value.id !== "string" || typeof value.role !== "string" ||
            typeof value.name !== "string" || typeof value.sv !== "string") return null;
        return value as SessionPayload;
    } catch { return null; }
}

export async function authenticateSessionToken(token: string): Promise<AuthenticatedAdminSession | null> {
    const session = verifySessionToken(token);
    if (!session) return null;
    const current = await adminUserLoader(session.id);
    if (!current?.active || current.role !== session.role) return null;
    if (session.issuedAt <= current.updatedAt.getTime()) return null;
    if (sessionCredentialVersion(current.passwordHash) !== session.sv) return null;
    return { id: current.id, name: current.name, role: current.role, sessionIssuedAt: session.issuedAt };
}

export async function setSessionCookie(token: string) {
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: SESSION_MAX_AGE, path: "/" });
}

export async function clearSessionCookie() { (await cookies()).delete(SESSION_COOKIE); }
export async function getSessionCookie(): Promise<string | undefined> { return (await cookies()).get(SESSION_COOKIE)?.value; }
export async function getCurrentUser(): Promise<AdminSessionUser | null> {
    const token = await getSessionCookie();
    if (!token) return null;
    try { return await authenticateSessionToken(token); } catch { return null; }
}
export async function isAuthenticated(): Promise<boolean> { return (await getCurrentUser()) !== null; }

import { cookies } from "next/headers";
import crypto from "crypto";

const SESSION_COOKIE = "admin_session";
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

function getSecret(): string {
    return process.env.ADMIN_SESSION_SECRET || "fallback-dev-secret";
}

export function createSessionToken(): string {
    const payload = `${Date.now()}:${crypto.randomBytes(16).toString("hex")}`;
    const hmac = crypto
        .createHmac("sha256", getSecret())
        .update(payload)
        .digest("hex");
    return `${payload}:${hmac}`;
}

export function verifySessionToken(token: string): boolean {
    const parts = token.split(":");
    if (parts.length !== 3) return false;

    const [timestamp, , providedHmac] = parts;
    const payload = `${parts[0]}:${parts[1]}`;
    const expectedHmac = crypto
        .createHmac("sha256", getSecret())
        .update(payload)
        .digest("hex");

    if (!crypto.timingSafeEqual(Buffer.from(providedHmac), Buffer.from(expectedHmac))) {
        return false;
    }

    const age = (Date.now() - Number(timestamp)) / 1000;
    return age < SESSION_MAX_AGE;
}

export function setSessionCookie(token: string) {
    cookies().set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE,
        path: "/",
    });
}

export function clearSessionCookie() {
    cookies().delete(SESSION_COOKIE);
}

export function getSessionCookie(): string | undefined {
    return cookies().get(SESSION_COOKIE)?.value;
}

export function isAuthenticated(): boolean {
    const token = getSessionCookie();
    if (!token) return false;
    return verifySessionToken(token);
}

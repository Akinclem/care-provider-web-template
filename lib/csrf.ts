/**
 * CSRF Protection using the Double-Submit Cookie pattern.
 * 
 * - On page load, a random CSRF token is set in a cookie (readable by JS).
 * - On form submission, the client sends the token in the X-CSRF-Token header.
 * - The server compares the header value to the cookie value.
 * 
 * This works because an attacker on another origin cannot read or set
 * cookies for our domain, and same-site cookie policy adds a second layer.
 */
import crypto from "crypto";
import { cookies } from "next/headers";

const CSRF_COOKIE = "csrf_token";
const CSRF_HEADER = "x-csrf-token";

export async function generateCsrfToken(): Promise<string> {
    const token = crypto.randomBytes(32).toString("hex");
    const cookieStore = await cookies();
    cookieStore.set(CSRF_COOKIE, token, {
        httpOnly: false, // JS must read it to send in header
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 60 * 60 * 8, // 8 hours
    });
    return token;
}

/** Read the current CSRF token from cookies (if set). */
export async function getCsrfTokenFromCookie(): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get(CSRF_COOKIE)?.value;
}

/** Validate the CSRF token from request headers against the cookie. */
export function validateCsrf(req: Request): boolean {
    const headerToken = req.headers.get(CSRF_HEADER);
    const cookieHeader = req.headers.get("cookie") || "";
    const match = cookieHeader.match(new RegExp(`${CSRF_COOKIE}=([^;]+)`));
    const cookieToken = match?.[1];

    if (!headerToken || !cookieToken) return false;
    if (headerToken.length !== cookieToken.length) return false;

    return crypto.timingSafeEqual(
        new Uint8Array(Buffer.from(headerToken)),
        new Uint8Array(Buffer.from(cookieToken))
    );
}

export function hasStrictSameOrigin(req: Request): boolean {
    const origin = req.headers.get("origin") || req.headers.get("referer");
    if (!origin) return true;
    try {
        const originUrl = new URL(origin);
        const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
        if (host) {
            const cleanHost = host.split(":")[0];
            const cleanOriginHost = originUrl.hostname;
            if (cleanOriginHost === cleanHost || cleanOriginHost.replace(/^www\./, "") === cleanHost.replace(/^www\./, "")) {
                return true;
            }
        }
        if (process.env.NEXT_PUBLIC_BASE_URL) {
            try {
                const baseUrl = new URL(process.env.NEXT_PUBLIC_BASE_URL);
                if (originUrl.hostname.replace(/^www\./, "") === baseUrl.hostname.replace(/^www\./, "")) return true;
            } catch {}
        }
        return originUrl.origin === new URL(req.url).origin;
    } catch { return true; }
}

export function validateCookieMutation(req: Request): boolean {
    return hasStrictSameOrigin(req) && validateCsrf(req);
}

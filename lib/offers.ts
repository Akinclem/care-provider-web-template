import crypto from "crypto";

function getOfferSecret(): string {
    const secret = process.env.OFFER_TOKEN_SECRET || process.env.REFERENCE_TOKEN_SECRET || process.env.ADMIN_SESSION_SECRET;
    if (!secret && process.env.NODE_ENV === "production") {
        throw new Error("OFFER_TOKEN_SECRET must be set in production");
    }
    return secret || "dev-only-offer-secret-do-not-use-in-prod";
}

const TOKEN_EXPIRY_DAYS = 7;

function safeEqualHex(left: string, right: string): boolean {
    if (!/^[a-f0-9]+$/i.test(left) || left.length !== right.length) return false;
    const a = Buffer.from(left, "hex"); const b = Buffer.from(right, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function normalizeOfferToken(rawToken: string): string {
    if (!rawToken) return "";
    let token = String(rawToken).trim();
    for (let i = 0; i < 3; i++) {
        if (token.includes("%")) {
            try {
                const decoded = decodeURIComponent(token);
                if (decoded === token) break;
                token = decoded;
            } catch {
                break;
            }
        } else {
            break;
        }
    }
    return token.trim();
}

export function createOfferToken(offerId: string): {
    token: string;
    expiresAt: Date;
} {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + TOKEN_EXPIRY_DAYS);
    
    const payload = `offer1:${offerId}:${expiresAt.getTime()}`;
    const hmac = crypto
        .createHmac("sha256", getOfferSecret())
        .update(payload)
        .digest("hex");
    const token = `${payload}:${hmac}`;

    return { token, expiresAt };
}

export function verifyOfferToken(rawToken: string): string | null {
    if (!rawToken) return null;
    const token = normalizeOfferToken(rawToken);
    if (token.length > 4096) return null;
    const parts = token.split(":");
    if (parts.length !== 4 || parts[0] !== "offer1") return null;
    
    const offerId = parts[1];
    const expiryStr = parts[2];
    const providedHmac = parts[3];
    
    const payload = `offer1:${offerId}:${expiryStr}`;
    const expectedHmac = crypto
        .createHmac("sha256", getOfferSecret())
        .update(payload)
        .digest("hex");

    if (!safeEqualHex(providedHmac.toLowerCase(), expectedHmac.toLowerCase())) return null;

    const expiry = parseInt(expiryStr, 10);
    if (isNaN(expiry) || Date.now() > expiry) return null;

    return offerId;
}

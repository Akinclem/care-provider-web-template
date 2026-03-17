/**
 * Reference Request Engine
 * Generates secure, time-limited tokens for referee access
 * and provides helpers for reference lifecycle management.
 */
import crypto from "crypto";

const REF_SECRET = process.env.REFERENCE_TOKEN_SECRET || "ref-token-fallback-secret";
const TOKEN_EXPIRY_DAYS = 14;

/**
 * Creates an HMAC-signed token embedding the reference request ID and expiry.
 * Format: requestId:expiryTimestamp:hmac
 */
export function createReferenceToken(requestId: string): {
    token: string;
    expiresAt: Date;
} {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + TOKEN_EXPIRY_DAYS);

    const payload = `${requestId}:${expiresAt.getTime()}`;
    const hmac = crypto
        .createHmac("sha256", REF_SECRET)
        .update(payload)
        .digest("hex");
    const token = `${payload}:${hmac}`;

    return { token, expiresAt };
}

/**
 * Verifies an HMAC-signed reference token.
 * Returns the requestId if valid, or null if invalid/expired.
 */
export function verifyReferenceToken(token: string): string | null {
    const parts = token.split(":");
    if (parts.length !== 3) return null;

    const [requestId, expiryStr, providedHmac] = parts;
    const payload = `${requestId}:${expiryStr}`;
    const expectedHmac = crypto
        .createHmac("sha256", REF_SECRET)
        .update(payload)
        .digest("hex");

    // Timing-safe comparison
    if (providedHmac.length !== expectedHmac.length) return null;
    const valid = crypto.timingSafeEqual(
        Buffer.from(providedHmac, "hex"),
        Buffer.from(expectedHmac, "hex")
    );
    if (!valid) return null;

    // Check expiry
    const expiry = parseInt(expiryStr, 10);
    if (isNaN(expiry) || Date.now() > expiry) return null;

    return requestId;
}

/** Rating questions shown to referees */
export const RATING_OPTIONS = ["excellent", "good", "fair", "poor"] as const;

export const REFERENCE_QUESTIONS = [
    { key: "attendanceRating", label: "Attendance Record", type: "rating" },
    { key: "punctualityRating", label: "Punctuality", type: "rating" },
    { key: "competenceRating", label: "Competence / Ability", type: "rating" },
    { key: "conductRating", label: "Conduct / Behaviour", type: "rating" },
    { key: "teamworkRating", label: "Teamwork & Communication", type: "rating" },
    { key: "reliabilityRating", label: "Reliability & Trustworthiness", type: "rating" },
] as const;

export const RECOMMENDATION_OPTIONS = [
    { value: "strongly_recommend", label: "Strongly Recommend" },
    { value: "recommend", label: "Recommend" },
    { value: "not_recommend", label: "Would Not Recommend" },
    { value: "unable_to_comment", label: "Unable to Comment" },
] as const;

export const SUITABILITY_OPTIONS = [
    { value: "yes", label: "Yes — suitable to work with vulnerable adults" },
    { value: "no", label: "No — not suitable" },
    { value: "unable_to_confirm", label: "Unable to confirm" },
] as const;

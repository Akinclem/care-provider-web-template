/**
 * Reference Request Engine
 * Generates secure, time-limited tokens for referee access
 * and provides helpers for reference lifecycle management.
 */
import crypto from "crypto";

function getRefSecret(): string {
    const secret = process.env.REFERENCE_TOKEN_SECRET;
    if (!secret && process.env.NODE_ENV === "production") {
        throw new Error("REFERENCE_TOKEN_SECRET must be set in production");
    }
    return secret || "dev-only-ref-secret-do-not-use-in-prod";
}
const TOKEN_EXPIRY_DAYS = 14;

function safeEqualHex(left: string, right: string): boolean {
    if (!/^[a-f0-9]+$/i.test(left) || left.length !== right.length) return false;
    const a = Buffer.from(left, "hex"); const b = Buffer.from(right, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Creates an HMAC-signed token embedding the reference request ID and expiry.
 * Format: requestId:expiryTimestamp:hmac
 */
export function createReferenceToken(requestId: string): {
    token: string;
    tokenDigest: string;
    tokenJti: string;
    issuedAt: Date;
    expiresAt: Date;
} {
    const issuedAt = new Date();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + TOKEN_EXPIRY_DAYS);
    const tokenJti = crypto.randomUUID();
    const payload = `ref2:reference_submit:${requestId}:${tokenJti}:${expiresAt.getTime()}`;
    const hmac = crypto
        .createHmac("sha256", getRefSecret())
        .update(payload)
        .digest("hex");
    const token = `${payload}:${hmac}`;

    return { token, tokenDigest: referenceTokenDigest(token), tokenJti, issuedAt, expiresAt };
}

export function normalizeReferenceToken(input: string): string {
    if (!input || typeof input !== "string") return "";
    let token = input.trim();
    let passes = 0;
    while (token.includes("%") && passes < 3) {
        try {
            const decoded = decodeURIComponent(token);
            if (decoded === token) break;
            token = decoded;
            passes++;
        } catch {
            break;
        }
    }
    return token;
}

export function referenceTokenDigest(token: string): string {
    const rawToken = normalizeReferenceToken(token);
    return crypto.createHmac("sha256", getRefSecret()).update(`stored-reference-token:${rawToken}`).digest("hex");
}

/**
 * Verifies an HMAC-signed reference token.
 * Returns the requestId if valid, or null if invalid/expired.
 */
export function verifyReferenceToken(token: string): string | null {
    const rawToken = normalizeReferenceToken(token);
    if (!rawToken || rawToken.length > 4096) return null;
    const parts = rawToken.split(":");
    const isCurrent = parts.length === 6 && parts[0] === "ref2" && parts[1] === "reference_submit";
    const isPrevious = parts.length === 5 && parts[0] === "ref1" && parts[1] === "reference_submit";
    const isLegacy = parts.length === 3;
    if (!isCurrent && !isPrevious && !isLegacy) return null;
    const requestId = isCurrent || isPrevious ? parts[2] : parts[0];
    const expiryStr = isCurrent ? parts[4] : isPrevious ? parts[3] : parts[1];
    const providedHmac = isCurrent ? parts[5] : isPrevious ? parts[4] : parts[2];
    const payload = isCurrent ? `ref2:reference_submit:${requestId}:${parts[3]}:${expiryStr}` : isPrevious ? `ref1:reference_submit:${requestId}:${expiryStr}` : `${requestId}:${expiryStr}`;
    const expectedHmac = crypto
        .createHmac("sha256", getRefSecret())
        .update(payload)
        .digest("hex");

    // Timing-safe comparison
    if (!safeEqualHex(providedHmac, expectedHmac)) return null;

    // Check expiry
    const expiry = parseInt(expiryStr, 10);
    if (isNaN(expiry) || Date.now() > expiry) return null;

    return requestId;
}

const TEXT_FIELDS = ["jobTitle", "employmentStartDate", "employmentEndDate", "reasonForLeaving", "dutiesDescription", "safeguardingDetails", "disciplinaryDetails", "additionalComments", "refereeSignature"] as const;
const RATING_FIELDS = ["attendanceRating", "punctualityRating", "competenceRating", "conductRating", "teamworkRating", "reliabilityRating"] as const;
const BOOLEAN_FIELDS = ["safeguardingConcerns", "disciplinaryActions"] as const;
const ALLOWED_KEYS = new Set<string>(["token", ...TEXT_FIELDS, ...RATING_FIELDS, ...BOOLEAN_FIELDS, "wouldReemploy", "suitableForVulnerableAdults", "overallRecommendation"]);

export type ReferenceSubmissionResponses = {
    jobTitle?: string; employmentStartDate?: string; employmentEndDate?: string; reasonForLeaving?: string;
    dutiesDescription?: string; attendanceRating?: string; punctualityRating?: string; competenceRating?: string;
    conductRating?: string; teamworkRating?: string; reliabilityRating?: string; wouldReemploy?: string;
    safeguardingConcerns?: boolean; safeguardingDetails?: string; disciplinaryActions?: boolean;
    disciplinaryDetails?: string; suitableForVulnerableAdults?: string; overallRecommendation?: string;
    additionalComments?: string; refereeSignature?: string;
};

export function parseReferenceSubmission(input: unknown): { token: string; responses: ReferenceSubmissionResponses } | null {
    if (!input || typeof input !== "object" || Array.isArray(input)) return null;
    const body = input as Record<string, unknown>;
    if (Object.keys(body).some((key) => !ALLOWED_KEYS.has(key)) || typeof body.token !== "string" || !body.token) return null;
    const responses: Record<string, string | boolean> = {};
    for (const key of TEXT_FIELDS) {
        const value = body[key];
        if (value !== undefined && (typeof value !== "string" || value.length > 5000)) return null;
        if (typeof value === "string") responses[key] = value.trim();
    }
    for (const key of RATING_FIELDS) {
        const value = body[key];
        if (value !== undefined && (typeof value !== "string" || !RATING_OPTIONS.includes(value as typeof RATING_OPTIONS[number]))) return null;
        if (typeof value === "string") responses[key] = value;
    }
    for (const key of BOOLEAN_FIELDS) {
        const value = body[key];
        if (value !== undefined && typeof value !== "boolean") return null;
        if (typeof value === "boolean") responses[key] = value;
    }
    const enums: Record<string, readonly string[]> = {
        wouldReemploy: ["yes", "no", "unsure"],
        suitableForVulnerableAdults: SUITABILITY_OPTIONS.map((item) => item.value),
        overallRecommendation: RECOMMENDATION_OPTIONS.map((item) => item.value),
    };
    for (const [key, allowed] of Object.entries(enums)) {
        const value = body[key];
        if (value !== undefined && (typeof value !== "string" || !allowed.includes(value))) return null;
        if (typeof value === "string") responses[key] = value;
    }
    if (typeof responses.refereeSignature !== "string" || !responses.refereeSignature) return null;
    return { token: body.token, responses: responses as ReferenceSubmissionResponses };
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

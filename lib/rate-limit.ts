import { prisma } from "./prisma"; // adjust import as needed if not in same dir, but rate-limit is usually in lib

interface RateLimitOptions {
    /** Maximum requests allowed in the window. */
    maxRequests: number;
    /** Window duration in seconds. */
    windowSeconds: number;
}

interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetAt: number;
}

/**
 * Check if a request from `key` (e.g. IP address) is within rate limits.
 * Uses shared DB storage to work across multiple instances.
 */
export async function checkRateLimit(
    key: string,
    options: RateLimitOptions
): Promise<RateLimitResult> {
    const now = new Date();
    
    // Attempt to clean up old rate limits occasionally to avoid DB bloat
    // In production, you might want to move this to a cron job.
    if (Math.random() < 0.05) {
        prisma.rateLimit.deleteMany({
            where: { resetAt: { lt: now } }
        }).catch(() => {}); // Fire and forget
    }

    try {
        const record = await prisma.rateLimit.findUnique({ where: { key } });

        if (!record || now > record.resetAt) {
            // First request or window expired — start fresh
            const resetAt = new Date(now.getTime() + options.windowSeconds * 1000);
            await prisma.rateLimit.upsert({
                where: { key },
                update: { count: 1, resetAt },
                create: { key, count: 1, resetAt }
            });
            return { allowed: true, remaining: options.maxRequests - 1, resetAt: resetAt.getTime() };
        }

        // Within existing window
        const updatedCount = record.count + 1;
        await prisma.rateLimit.update({
            where: { key },
            data: { count: updatedCount }
        });

        if (updatedCount > options.maxRequests) {
            return { allowed: false, remaining: 0, resetAt: record.resetAt.getTime() };
        }

        return {
            allowed: true,
            remaining: options.maxRequests - updatedCount,
            resetAt: record.resetAt.getTime(),
        };
    } catch (e) {
        console.error("Rate limiting DB error (failing open):", e);
        // Fail open if the database is unreachable
        return { allowed: true, remaining: 1, resetAt: Date.now() + 60000 };
    }
}

// ── Pre-configured limiters ──

/** Login: 20 attempts per 15 minutes per IP. */
export function checkLoginRateLimit(ip: string): Promise<RateLimitResult> {
    return checkRateLimit(`login:${ip}`, { maxRequests: 20, windowSeconds: 15 * 60 });
}

/** Public form submissions: 10 per 15 minutes per IP. */
export function checkFormRateLimit(ip: string): Promise<RateLimitResult> {
    return checkRateLimit(`form:${ip}`, { maxRequests: 10, windowSeconds: 15 * 60 });
}

/** API reads: 100 per minute per IP. */
export function checkApiRateLimit(ip: string): Promise<RateLimitResult> {
    return checkRateLimit(`api:${ip}`, { maxRequests: 100, windowSeconds: 60 });
}

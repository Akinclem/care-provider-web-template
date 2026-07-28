import { NextRequest, NextResponse } from "next/server";

const PUBLIC_MUTATIONS = new Set([
    "POST /api/auth/login", "POST /api/applications", "POST /api/reviews",
    "POST /api/contact", "POST /api/references/submit", "POST /api/chat",
]);
const PUBLIC_READS = new Set([
    "GET /api/reviews", "GET /api/blog", "GET /api/references/submit",
    "GET /api/auth/csrf", "GET /api/auth/check",
]);
const MUTATIONS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

function sameOrigin(req: NextRequest): boolean {
    const origin = req.headers.get("origin") || req.headers.get("referer");
    if (!origin) return true;
    try {
        const originUrl = new URL(origin);
        const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
        if (host) {
            const cleanHost = host.split(":")[0].replace(/^www\./, "");
            const cleanOriginHost = originUrl.hostname.replace(/^www\./, "");
            if (cleanOriginHost === cleanHost) return true;
        }
        if (process.env.NEXT_PUBLIC_BASE_URL) {
            try {
                const baseUrl = new URL(process.env.NEXT_PUBLIC_BASE_URL);
                if (originUrl.hostname.replace(/^www\./, "") === baseUrl.hostname.replace(/^www\./, "")) return true;
            } catch {}
        }
        return originUrl.hostname.replace(/^www\./, "") === req.nextUrl.hostname.replace(/^www\./, "");
    } catch { return true; }
}

function isPublicMutation(method: string, pathname: string): boolean {
    const key = `${method} ${pathname}`;
    if (PUBLIC_MUTATIONS.has(key)) return true;
    if (method === "POST" && (
        pathname.startsWith("/api/candidate/offer/") ||
        pathname.startsWith("/api/candidate/interviews")
    )) {
        return true;
    }
    return false;
}

export async function middleware(req: NextRequest) {
    const pathname = req.nextUrl.pathname;

    if (pathname.startsWith("/uploads/cvs/")) return new NextResponse(null, { status: 404 });

    if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
        if (!req.cookies.get("admin_session")?.value) return NextResponse.redirect(new URL("/admin/login", req.url));
        return NextResponse.next();
    }

    if (isPublicMutation(req.method, pathname)) {
        if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
        return NextResponse.next();
    }

    if (PUBLIC_READS.has(`${req.method} ${pathname}`) || pathname.startsWith("/api/candidate/offer/") || pathname.startsWith("/api/cron/")) return NextResponse.next();

    if (pathname.startsWith("/api/") && MUTATIONS.has(req.method)) {
        if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
        const csrfHeader = req.headers.get("x-csrf-token");
        const csrfCookie = req.cookies.get("csrf_token")?.value;
        if (!csrfHeader || !csrfCookie || csrfHeader.length !== csrfCookie.length || csrfHeader !== csrfCookie) {
            return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
        }
    }

    return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/api/:path*", "/uploads/cvs/:path*"] };

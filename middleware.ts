import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PATHS = ["/admin"];
const PUBLIC_ADMIN_PATHS = ["/admin/login"];
const PROTECTED_API_PATHS = [
    "/api/admin",
    "/api/applications",
    "/api/references",
    "/api/staff",
    "/api/clients",
    "/api/scheduling",
    "/api/compliance",
];

// API paths that allow unauthenticated POST (public submissions)
const PUBLIC_POST_PATHS = [
    "/api/applications",
    "/api/reviews",
    "/api/contact",
    "/api/references/submit",
];

// API paths that allow unauthenticated GET with approved filter
const PUBLIC_GET_PATHS = [
    "/api/reviews",
    "/api/references/submit",
    "/api/blog",
];

export function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // Protect admin pages (except login)
    if (pathname.startsWith("/admin")) {
        if (PUBLIC_ADMIN_PATHS.some((p) => pathname === p)) {
            return NextResponse.next();
        }
        const session = req.cookies.get("admin_session")?.value;
        if (!session) {
            return NextResponse.redirect(new URL("/admin/login", req.url));
        }
        return NextResponse.next();
    }

    // Protect admin API routes
    if (PROTECTED_API_PATHS.some((p) => pathname.startsWith(p))) {
        const method = req.method;

        // Allow public POST submissions (job applications, reviews, contact)
        if (method === "POST" && PUBLIC_POST_PATHS.some((p) => pathname === p)) {
            return NextResponse.next();
        }

        // Allow public GET of approved reviews
        if (method === "GET" && PUBLIC_GET_PATHS.some((p) => pathname === p)) {
            return NextResponse.next();
        }

        // All other methods (GET applications, PATCH, DELETE) require auth
        const session = req.cookies.get("admin_session")?.value;
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
    }

    // Protect review management API (PATCH/DELETE individual reviews)
    if (pathname.startsWith("/api/reviews/")) {
        const session = req.cookies.get("admin_session")?.value;
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*", "/api/admin/:path*", "/api/applications/:path*", "/api/reviews/:path*", "/api/staff/:path*", "/api/clients/:path*", "/api/scheduling/:path*", "/api/compliance/:path*", "/api/blog/:path*"],
};

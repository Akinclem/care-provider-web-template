import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { requirePortal } from "@/lib/security";

// GET /api/admin/staff — list all admin users
export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"]);
    if (auth.response) return auth.response;

    const staff = await prisma.adminUser.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            active: true,
            lastLoginAt: true,
            createdAt: true,
        },
        orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ staff });
}

// POST /api/admin/staff — create a new admin user
export async function POST(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"], true);
    if (auth.response) return auth.response;
    const user = auth.user;

    const { name, email, password, role } = await req.json();

    if (!name || !email || !password || !role) {
        return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    const VALID_ROLES = ["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "CARE_COORDINATOR", "QA_MANAGER"];
    if (!VALID_ROLES.includes(role)) {
        return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    if (password.length < 10) {
        return NextResponse.json({ error: "Password must be at least 10 characters." }, { status: 400 });
    }

    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (existing) {
        return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const newUser = await prisma.adminUser.create({
        data: { name, email, passwordHash, role, active: true },
        select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
    });

    await prisma.auditLog.create({
        data: {
            userId: user.id,
            userName: user.name,
            userRole: user.role,
            action: "staff.create",
            entityType: "AdminUser",
            entityId: newUser.id,
            details: JSON.stringify({ name, email, role }),
        },
    });

    return NextResponse.json({ staff: newUser }, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { requirePortal } from "@/lib/security";

type Params = { params: Promise<{ id: string }> };

// PATCH /api/admin/staff/[id] — update name, role, active status, or password
export async function PATCH(req: NextRequest, { params }: Params) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"], true);
    if (auth.response) return auth.response;
    const user = auth.user;

    const { id } = await params;
    const body = await req.json();
    const { name, role, active, password } = body;

    const VALID_ROLES = ["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "CARE_COORDINATOR", "QA_MANAGER"];

    // Build the update payload dynamically
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: Record<string, any> = {};
    if (name !== undefined) data.name = name;
    if (role !== undefined) {
        if (!VALID_ROLES.includes(role)) {
            return NextResponse.json({ error: "Invalid role." }, { status: 400 });
        }
        data.role = role;
    }
    if (active !== undefined) data.active = active;
    if (password !== undefined) {
        if (password.length < 10) {
            return NextResponse.json({ error: "Password must be at least 10 characters." }, { status: 400 });
        }
        data.passwordHash = await bcrypt.hash(password, 12);
    }

    if (Object.keys(data).length === 0) {
        return NextResponse.json({ error: "No fields to update." }, { status: 400 });
    }

    // Prevent demoting or deactivating the last SUPER_ADMIN
    if ((role && role !== "SUPER_ADMIN") || active === false) {
        const target = await prisma.adminUser.findUnique({ where: { id } });
        if (target?.role === "SUPER_ADMIN") {
            const superAdmins = await prisma.adminUser.count({
                where: { role: "SUPER_ADMIN", active: true },
            });
            if (superAdmins <= 1) {
                return NextResponse.json(
                    { error: "Cannot demote or deactivate the last Super Admin." },
                    { status: 409 }
                );
            }
        }
    }

    const updated = await prisma.adminUser.update({
        where: { id },
        data,
        select: { id: true, name: true, email: true, role: true, active: true, lastLoginAt: true, createdAt: true },
    });

    await prisma.auditLog.create({
        data: {
            userId: user.id,
            userName: user.name,
            userRole: user.role,
            action: "staff.update",
            entityType: "AdminUser",
            entityId: id,
            details: JSON.stringify({ changed: Object.keys(body).filter(k => k !== "password") }),
        },
    });

    return NextResponse.json({ staff: updated });
}

// DELETE /api/admin/staff/[id] — permanently delete (use deactivate for soft delete)
export async function DELETE(_req: NextRequest, _context: Params) {
    return NextResponse.json({ error: "Account deletion is disabled. Deactivate the account to preserve audit history." }, { status: 405, headers: { Allow: "PATCH" } });
}

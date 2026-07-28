import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePortal } from "@/lib/security";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePortal(request, ["SUPER_ADMIN"], true);
  if (auth.response) return auth.response;
  const user = auth.user;
  const { id } = await params;

  try {
    const data = await request.json();

    // preferredQualifications arrives as a JSON string from the client — store as-is
    const prefQuals =
      typeof data.preferredQualifications === "string"
        ? data.preferredQualifications          // already "[\"...\"]"
        : JSON.stringify(data.preferredQualifications ?? []);

    const job = await prisma.jobListing.update({
      where: { id },
      data: {
        title: data.title,
        slug: data.slug,
        type: data.type,
        location: data.location,
        description: data.description,
        active: data.active,
        requiresSSSC: data.requiresSSSC,
        preferredQualifications: prefQuals,
      },
    });

    // Log — userName and userRole are required by AuditLog schema
    await prisma.auditLog.create({
      data: {
        userId:     user.id,
        userName:   user.name,
        userRole:   user.role,
        action:     "UPDATE_JOB",
        entityType: "JobListing",
        entityId:   job.id,
        details:    JSON.stringify({ title: job.title }),
      },
    });

    return NextResponse.json(job);
  } catch (error) {
    console.error("Failed to update job:", error);
    return NextResponse.json({ error: "Failed to update job" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePortal(request, ["SUPER_ADMIN"], true);
  if (auth.response) return auth.response;
  const user = auth.user;
  const { id } = await params;

  try {
    const job = await prisma.jobListing.update({
      where: { id },
      data: { active: false },
    });

    // Log — userName and userRole are required by AuditLog schema
    await prisma.auditLog.create({
      data: {
        userId:     user.id,
        userName:   user.name,
        userRole:   user.role,
        action:     "ARCHIVE_JOB",
        entityType: "JobListing",
        entityId:   id,
        details:    JSON.stringify({ title: job.title }),
      },
    });

    return NextResponse.json({ success: true, archived: true });
  } catch (error) {
    console.error("Failed to delete job:", error);
    return NextResponse.json({ error: "Failed to delete job" }, { status: 500 });
  }
}

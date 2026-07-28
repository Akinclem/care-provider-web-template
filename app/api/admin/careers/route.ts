import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePortal } from "@/lib/security";

export async function GET(request: NextRequest) {
  const auth = await requirePortal(request, ["SUPER_ADMIN"]);
  if (auth.response) return auth.response;

  try {
    const jobs = await prisma.jobListing.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(jobs);
  } catch (error) {
    console.error("Failed to fetch jobs:", error);
    return NextResponse.json({ error: "Failed to fetch jobs" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requirePortal(request, ["SUPER_ADMIN"], true);
  if (auth.response) return auth.response;
  const user = auth.user;

  try {
    const data = await request.json();

    // preferredQualifications arrives as a JSON string from the client — store as-is
    const prefQuals =
      typeof data.preferredQualifications === "string"
        ? data.preferredQualifications
        : JSON.stringify(data.preferredQualifications ?? []);

    const job = await prisma.jobListing.create({
      data: {
        title:                   data.title,
        slug:                    data.slug,
        type:                    data.type,
        location:                data.location,
        description:             data.description,
        active:                  data.active ?? true,
        requiresSSSC:            data.requiresSSSC ?? false,
        preferredQualifications: prefQuals,
      },
    });

    // Log — userName and userRole are required by AuditLog schema
    await prisma.auditLog.create({
      data: {
        userId:     user.id,
        userName:   user.name,
        userRole:   user.role,
        action:     "CREATE_JOB",
        entityType: "JobListing",
        entityId:   job.id,
        details:    JSON.stringify({ title: job.title }),
      },
    });

    return NextResponse.json(job);
  } catch (error) {
    console.error("Failed to create job:", error);
    return NextResponse.json({ error: "Failed to create job" }, { status: 500 });
  }
}

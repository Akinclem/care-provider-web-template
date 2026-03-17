import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const in14Days = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const nowISO = now.toISOString().split("T")[0];
    const in30ISO = in30Days.toISOString().split("T")[0];
    const in14ISO = in14Days.toISOString().split("T")[0];

    // Active staff count
    const activeStaff = await prisma.staff.count({
      where: { status: "active" },
    });

    // All staff for PVG/SSSC data
    const allStaff = await prisma.staff.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        pvgMember: true,
        pvgMembershipNumber: true,
        pvgVerified: true,
        pvgVerifiedDate: true,
        ssscRegistered: true,
        ssscNumber: true,
        ssscVerified: true,
        ssscExpiryDate: true,
      },
    });

    // Documents with expiry dates
    const expiringDocs = await prisma.staffDocument.findMany({
      where: {
        expiryDate: { not: null },
      },
      include: {
        staff: { select: { firstName: true, lastName: true } },
      },
    });

    // Training records
    const allTraining = await prisma.trainingRecord.findMany();
    const completedTraining = allTraining.filter((t) => t.status === "completed");
    const trainingCompletionRate =
      allTraining.length > 0
        ? Math.round((completedTraining.length / allTraining.length) * 100)
        : 0;

    // Supervisions
    const allSupervisions = await prisma.supervisionRecord.findMany();
    const upcomingSupervisions = allSupervisions.filter((s) => {
      return s.status === "scheduled" && s.scheduledDate >= nowISO && s.scheduledDate <= in14ISO;
    }).length;

    // Build alerts
    type Alert = {
      staffId: string;
      staffName: string;
      type: string;
      item: string;
      expiryDate: string;
      daysRemaining: number;
      severity: "warning" | "critical";
    };

    const alerts: Alert[] = [];

    // Document expiry alerts
    for (const doc of expiringDocs) {
      if (!doc.expiryDate) continue;
      const expiry = new Date(doc.expiryDate);
      const daysRemaining = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (daysRemaining <= 30) {
        alerts.push({
          staffId: doc.staffId,
          staffName: `${doc.staff.firstName} ${doc.staff.lastName}`,
          type: "document",
          item: doc.name || doc.type,
          expiryDate: doc.expiryDate,
          daysRemaining,
          severity: daysRemaining <= 0 ? "critical" : "warning",
        });
      }
    }

    // Training expiry alerts
    for (const tr of allTraining) {
      if (!tr.expiryDate) continue;
      const expiry = new Date(tr.expiryDate);
      const daysRemaining = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (daysRemaining <= 30) {
        alerts.push({
          staffId: tr.staffId,
          staffName: tr.staffName,
          type: "training",
          item: tr.courseName,
          expiryDate: tr.expiryDate,
          daysRemaining,
          severity: daysRemaining <= 0 ? "critical" : "warning",
        });
      }
    }

    // SSSC expiry alerts
    for (const s of allStaff) {
      if (s.ssscExpiryDate) {
        const expiry = new Date(s.ssscExpiryDate);
        const daysRemaining = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (daysRemaining <= 30) {
          alerts.push({
            staffId: s.id,
            staffName: `${s.firstName} ${s.lastName}`,
            type: "sssc_registration",
            item: "SSSC Registration",
            expiryDate: s.ssscExpiryDate,
            daysRemaining,
            severity: daysRemaining <= 0 ? "critical" : "warning",
          });
        }
      }
    }

    // Sort alerts by urgency (most overdue first)
    alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);

    const expiringItems = alerts.filter((a) => a.severity === "warning").length;
    const overdueItems = alerts.filter((a) => a.severity === "critical").length;

    return NextResponse.json({
      activeStaff,
      expiringItems,
      overdueItems,
      trainingCompletionRate,
      upcomingSupervisions,
      alerts,
    });
  } catch (error) {
    console.error("Compliance stats error:", error);
    return NextResponse.json(
      { error: "Failed to load compliance stats" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { deletePrivateCv } from "@/lib/private-storage";
import { verifySystemJob } from "@/lib/security";

export async function GET(req: NextRequest) {
    if (!verifySystemJob(req, "retention")) {
        // Fallback for Vercel/Netlify cron
        const authHeader = req.headers.get("authorization");
        if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            return new NextResponse("Unauthorized", { status: 401 });
        }
    }

    try {
        const now = new Date();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(now.getMonth() - 6);

        const sevenYearsAgo = new Date();
        sevenYearsAgo.setFullYear(now.getFullYear() - 7);

        // 1. Delete rejected applications older than 6 months (unless on legal hold)
        const oldRejectedApps = await prisma.jobApplication.findMany({
            where: {
                status: "REJECTED",
                updatedAt: { lt: sixMonthsAgo },
                legalHold: false,
            },
        });

        for (const app of oldRejectedApps) {
            // Delete CV if exists
            if (app.cvFilePath) {
                await deletePrivateCv(app.cvFilePath).catch(console.error);
            }
            
            // Delete references and their tokens
            await prisma.referenceRequest.deleteMany({
                where: { applicationId: app.id }
            });

            // Delete the application
            await prisma.jobApplication.delete({
                where: { id: app.id }
            });
        }

        // 2. Staff-leaver retention: Delete terminated/resigned staff older than 7 years
        const oldStaff = await prisma.staff.findMany({
            where: {
                status: { in: ["TERMINATED", "RESIGNED"] },
                updatedAt: { lt: sevenYearsAgo },
                legalHold: false,
            },
            include: { documents: true }
        });

        for (const staff of oldStaff) {
            // Delete associated files
            for (const doc of staff.documents) {
                if (doc.filePath) {
                    await deletePrivateCv(doc.filePath).catch(console.error);
                }
            }

            // Delete staff record
            await prisma.staff.delete({
                where: { id: staff.id }
            });
        }

        return NextResponse.json({
            success: true,
            deletedRejectedApplications: oldRejectedApps.length,
            deletedOldStaffRecords: oldStaff.length
        });
    } catch (error) {
        console.error("Retention cron error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { screenApplication } from "@/lib/ats";

export async function GET() {
    const applications = await prisma.jobApplication.findMany({
        orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(applications);
}

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();

        // Honeypot spam check
        const honeypot = formData.get("website") as string;
        if (honeypot) {
            return NextResponse.json({ success: true }, { status: 201 });
        }

        // ── Extract all fields ──
        const role = formData.get("role") as string;
        const title = formData.get("title") as string;
        const firstName = formData.get("firstName") as string;
        const lastName = formData.get("lastName") as string;
        const dateOfBirth = formData.get("dateOfBirth") as string;
        const nationality = formData.get("nationality") as string;
        const email = formData.get("email") as string;
        const phone = formData.get("phone") as string;
        const address = formData.get("address") as string;
        const city = formData.get("city") as string;
        const postcode = formData.get("postcode") as string;

        if (!role || !firstName || !lastName || !email || !phone) {
            return NextResponse.json(
                { error: "Role, name, email, and phone are required." },
                { status: 400 }
            );
        }

        const rightToWork = formData.get("rightToWork") === "true";
        const rightToWorkType = (formData.get("rightToWorkType") as string) || null;
        const visaExpiryDate = (formData.get("visaExpiryDate") as string) || null;
        const shareCode = (formData.get("shareCode") as string) || null;

        const pvgMember = formData.get("pvgMember") === "true";
        const pvgWillingToApply = formData.get("pvgWillingToApply") === "true";
        const pvgMembershipNumber = (formData.get("pvgMembershipNumber") as string) || null;
        const pvgUpdateService = formData.get("pvgUpdateService") === "true";

        const ssscRegistered = formData.get("ssscRegistered") === "true";
        const ssscNumber = (formData.get("ssscNumber") as string) || null;
        const ssscWillingToReg = formData.get("ssscWillingToReg") === "true";

        const nmcRegistered = formData.get("nmcRegistered") === "true";
        const nmcPinNumber = (formData.get("nmcPinNumber") as string) || null;

        const qualifications = (formData.get("qualifications") as string) || null;
        const yearsExperience = parseInt(formData.get("yearsExperience") as string) || 0;
        const experienceDetails = (formData.get("experienceDetails") as string) || null;
        const employmentHistory = (formData.get("employmentHistory") as string) || null;
        const references = (formData.get("references") as string) || null;

        const hasDrivingLicense = formData.get("hasDrivingLicense") === "true";
        const hasOwnVehicle = formData.get("hasOwnVehicle") === "true";

        const availableDays = (formData.get("availableDays") as string) || null;
        const availableShifts = (formData.get("availableShifts") as string) || null;
        const weeklyHours = (formData.get("weeklyHours") as string) || null;
        const earliestStartDate = (formData.get("earliestStartDate") as string) || null;

        const fitForRole = formData.get("fitForRole") === "true";
        const healthConditions = (formData.get("healthConditions") as string) || null;

        const coverLetter = (formData.get("coverLetter") as string) || null;

        const criminalConvictions = formData.get("criminalConvictions") === "true";
        const convictionDetails = (formData.get("convictionDetails") as string) || null;
        const gdprConsent = formData.get("gdprConsent") === "true";
        const declarationSigned = formData.get("declarationSigned") === "true";
        const dataRetentionConsent = formData.get("dataRetentionConsent") === "true";

        const cvFile = formData.get("cv") as File | null;

        // ── CV Upload ──
        let cvFileName: string | null = null;
        let cvFilePath: string | null = null;

        if (cvFile && cvFile.size > 0) {
            const maxSize = 5 * 1024 * 1024; // 5MB
            if (cvFile.size > maxSize) {
                return NextResponse.json(
                    { error: "CV file must be under 5MB." },
                    { status: 400 }
                );
            }

            const allowedTypes = [
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            ];
            if (!allowedTypes.includes(cvFile.type)) {
                return NextResponse.json(
                    { error: "CV must be a PDF or Word document." },
                    { status: 400 }
                );
            }

            const ext = path.extname(cvFile.name) || ".pdf";
            const safeName = `${firstName}_${lastName}`.replace(/[^a-zA-Z0-9]/g, "_").substring(0, 50);
            const timestamp = Date.now();
            cvFileName = cvFile.name;
            const storedName = `${safeName}_${timestamp}${ext}`;
            cvFilePath = `/uploads/cvs/${storedName}`;

            const uploadDir = path.join(process.cwd(), "public", "uploads", "cvs");
            await mkdir(uploadDir, { recursive: true });

            const buffer = Buffer.from(await cvFile.arrayBuffer());
            await writeFile(path.join(uploadDir, storedName), buffer);
        }

        // ── ATS Screening ──
        const atsResult = screenApplication({
            role,
            rightToWork,
            rightToWorkType,
            pvgMember,
            pvgWillingToApply,
            pvgUpdateService,
            ssscRegistered,
            ssscWillingToReg,
            nmcRegistered,
            qualifications,
            yearsExperience,
            hasDrivingLicense,
            hasOwnVehicle,
            availableDays,
            availableShifts,
            weeklyHours,
            fitForRole,
            criminalConvictions,
        });

        // ── Create Application ──
        const application = await prisma.jobApplication.create({
            data: {
                role,
                title,
                firstName,
                lastName,
                dateOfBirth: dateOfBirth || "",
                nationality: nationality || "",
                email,
                phone,
                address: address || "",
                city: city || "",
                postcode: postcode || "",

                rightToWork,
                rightToWorkType,
                visaExpiryDate,
                shareCode,

                pvgMember,
                pvgWillingToApply,
                pvgMembershipNumber,
                pvgUpdateService,

                ssscRegistered,
                ssscNumber,
                ssscWillingToReg,

                nmcRegistered,
                nmcPinNumber,

                qualifications,
                yearsExperience,
                experienceDetails,
                employmentHistory,
                references,

                hasDrivingLicense,
                hasOwnVehicle,

                availableDays,
                availableShifts,
                weeklyHours,
                earliestStartDate,

                fitForRole,
                healthConditions,

                coverLetter,
                cvFileName,
                cvFilePath,

                criminalConvictions,
                convictionDetails,
                gdprConsent,
                declarationSigned,
                dataRetentionConsent,

                // ATS results
                atsScore: atsResult.score,
                atsResult: atsResult.result,
                atsBreakdown: JSON.stringify(atsResult.breakdown),
                autoScreened: true,
                screeningNotes: atsResult.screeningNotes,

                // Auto-set status based on ATS result
                status: atsResult.result === "fail" ? "rejected" : "new",
            },
        });

        return NextResponse.json({ success: true, id: application.id }, { status: 201 });
    } catch (error) {
        console.error("Application submission error:", error);
        return NextResponse.json(
            { error: "Failed to submit application. Please try again." },
            { status: 500 }
        );
    }
}

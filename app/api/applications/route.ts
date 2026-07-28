import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkFormRateLimit } from "@/lib/rate-limit";
import { screenApplication } from "@/lib/ats";
import { sendApplicationConfirmationEmail } from "@/lib/email";
import { hasStrictSameOrigin } from "@/lib/csrf";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { deletePrivateCv, PrivateStorageError, storePrivateCv } from "@/lib/private-storage";
import { transitionApplication } from "@/lib/recruitment-lifecycle";
import crypto from "crypto";

export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;
    try {
        const applications = await prisma.jobApplication.findMany({
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(applications, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        console.error("[applications] GET failed:", error);
        return NextResponse.json({ error: "Failed to fetch applications." }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    let pendingCvLocator: string | null = null;
    try {
        if (!hasStrictSameOrigin(req) || !req.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data")) {
            return NextResponse.json({ error: "Invalid submission origin or content type." }, { status: 403 });
        }

        const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-nf-client-connection-ip") || "unknown";
        const limit = await checkFormRateLimit(ip);
        if (!limit.allowed) {
            return NextResponse.json(
                { error: "Too many submissions. Please try again later." },
                { status: 429, headers: { "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)) } }
            );
        }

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

        if (!role || !firstName || !lastName || !email || !phone || !/^\S+@\S+\.\S+$/.test(email) ||
            role.length > 200 || firstName.length > 100 || lastName.length > 100 || phone.length > 50) {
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
            try {
                const stored = await storePrivateCv(cvFile);
                cvFileName = stored.displayName;
                cvFilePath = stored.locator;
                pendingCvLocator = stored.locator;
            } catch (error) {
                if (error instanceof PrivateStorageError && error.code === "CV_STORAGE_UNAVAILABLE") {
                    return NextResponse.json({ error: "CV storage is temporarily unavailable. Please try again later." }, { status: 503 });
                }
                return NextResponse.json({ error: "CV must be a valid PDF or DOCX under 5MB." }, { status: 400 });
            }
        }

        // ── ATS Screening ──
        // Fetch the job listing from DB to get dynamic requirements (SSSC, experience, etc.)
        const jobListing = await prisma.jobListing.findFirst({
            where: {
                title: role,
                active: true,
            },
        });

        let atsResult;
        let atsAutoScreened = true;
        try {
            atsResult = screenApplication({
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
            }, jobListing);
        } catch (atsError) {
            atsAutoScreened = false;
            console.error("[applications] ATS screening failed, defaulting to manual review:", atsError);
            atsResult = {
                score: 0,
                result: "review" as const,
                breakdown: {
                    rightToWork: { score: 0, max: 0, note: "ATS unavailable" },
                    pvg: { score: 0, max: 0, note: "ATS unavailable" },
                    sssc: { score: 0, max: 0, note: "ATS unavailable" },
                    qualifications: { score: 0, max: 0, note: "ATS unavailable" },
                    experience: { score: 0, max: 0, note: "ATS unavailable" },
                    availability: { score: 0, max: 0, note: "ATS unavailable" },
                    driving: { score: 0, max: 0, note: "ATS unavailable" },
                    fitness: { score: 0, max: 0, note: "ATS unavailable" },
                },
                disqualifiers: [],
                screeningNotes: "Automatic screening temporarily unavailable. Please review manually.",
            };
        }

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
                atsResult: atsResult.result.toUpperCase() as "PASS" | "REVIEW" | "FAIL",
                atsBreakdown: JSON.stringify(atsResult.breakdown),
                autoScreened: atsAutoScreened,
                screeningNotes: atsResult.screeningNotes,

                // ATS is a recommendation only; it never makes the final decision.
                status: "SUBMITTED",
            },
        });
        pendingCvLocator = null;

        const occurredAt = new Date();
        const requestId = req.headers.get("x-request-id") || crypto.randomUUID();
        await transitionApplication(prisma, {
            applicationId: application.id,
            expectedFrom: "SUBMITTED",
            to: "SCREENING",
            actorType: "SYSTEM",
            actorId: "ats:intake",
            occurredAt,
            reasonCode: atsAutoScreened ? "ATS_SCREENED" : "ATS_UNAVAILABLE_MANUAL_REVIEW",
            source: "API",
            requestId,
            correlationId: requestId,
            idempotencyKey: `application-intake:${application.id}`,
            metadata: {
                screeningRunId: requestId,
                screeningVersion: "ats-v1",
                recommendation: atsResult.result,
                autoScreened: atsAutoScreened,
            },
        });

        // Send confirmation email to applicant (non-blocking)
        sendApplicationConfirmationEmail({
            firstName,
            lastName,
            email,
            role,
        }).catch((err) => console.error("[Email] Application confirmation failed:", err));

        return NextResponse.json({ success: true, id: application.id }, { status: 201 });
    } catch (error) {
        if (pendingCvLocator) {
            try { await deletePrivateCv(pendingCvLocator); }
            catch { console.error("[applications] Failed to clean up uncommitted CV object"); }
        }
        console.error("Application submission error:", error);
        return NextResponse.json(
            { error: "Failed to submit application. Please try again." },
            { status: 500 }
        );
    }
}

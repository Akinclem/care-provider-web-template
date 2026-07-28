import type { Prisma, PrismaClient } from "@/generated/prisma";

export const APPLICATION_STATUSES = [
    "SUBMITTED", "SCREENING", "REVIEWED", "SHORTLISTED", "INTERVIEW_INVITED",
    "INTERVIEW_BOOKED", "INTERVIEW_ATTENDED", "OFFERED", "REJECTED", "WITHDRAWN",
] as const;

export type ApplicationLifecycleStatus = typeof APPLICATION_STATUSES[number];
export type RecruitmentActor = {
    actorType: "ADMIN" | "SYSTEM" | "CANDIDATE" | "REFEREE" | "MIGRATION";
    actorId: string;
    actorRole?: string;
};
export type RecruitmentSource = "PORTAL" | "CANDIDATE_TOKEN" | "REFEREE_TOKEN" | "CRON" | "MIGRATION" | "API";
export type TransitionCommand = RecruitmentActor & {
    applicationId: string;
    expectedFrom: ApplicationLifecycleStatus;
    to: ApplicationLifecycleStatus;
    occurredAt: Date;
    reasonCode: string;
    reasonText?: string;
    source: RecruitmentSource;
    requestId: string;
    correlationId?: string;
    idempotencyKey: string;
    metadata?: Record<string, unknown>;
};

const RECRUITMENT_ROLES = new Set(["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "CARE_COORDINATOR"]);
const ALLOWED: Record<ApplicationLifecycleStatus, readonly ApplicationLifecycleStatus[]> = {
    SUBMITTED: ["SCREENING", "WITHDRAWN"],
    SCREENING: ["REVIEWED", "WITHDRAWN"],
    REVIEWED: ["SHORTLISTED", "REJECTED", "WITHDRAWN"],
    SHORTLISTED: ["INTERVIEW_INVITED", "REJECTED", "WITHDRAWN"],
    INTERVIEW_INVITED: ["INTERVIEW_BOOKED", "REJECTED", "WITHDRAWN"],
    INTERVIEW_BOOKED: ["INTERVIEW_ATTENDED", "OFFERED", "REJECTED", "WITHDRAWN"],
    INTERVIEW_ATTENDED: ["OFFERED", "REJECTED", "WITHDRAWN"],
    OFFERED: ["REJECTED"],
    REJECTED: ["REVIEWED"],
    WITHDRAWN: [],
};

export class LifecycleError extends Error {
    readonly code: "INVALID_COMMAND" | "TRANSITION_NOT_ALLOWED" | "CONFLICT" | "NOT_FOUND";
    constructor(code: "INVALID_COMMAND" | "TRANSITION_NOT_ALLOWED" | "CONFLICT" | "NOT_FOUND", message: string) {
        super(message);
        this.code = code;
    }
}

function nonEmpty(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

function isAdmin(command: TransitionCommand): boolean {
    return command.actorType === "ADMIN" && nonEmpty(command.actorRole) && RECRUITMENT_ROLES.has(command.actorRole);
}

export function validateApplicationTransition(command: TransitionCommand): void {
    if (!APPLICATION_STATUSES.includes(command.expectedFrom) || !APPLICATION_STATUSES.includes(command.to)) {
        throw new LifecycleError("INVALID_COMMAND", "Unknown application status.");
    }
    if (!nonEmpty(command.actorId) || !nonEmpty(command.reasonCode) || !nonEmpty(command.requestId) || !nonEmpty(command.idempotencyKey)) {
        throw new LifecycleError("INVALID_COMMAND", "Actor, reason, request and idempotency metadata are required.");
    }
    if (!(command.occurredAt instanceof Date) || !Number.isFinite(command.occurredAt.getTime())) {
        throw new LifecycleError("INVALID_COMMAND", "A valid occurredAt time is required.");
    }
    if (!ALLOWED[command.expectedFrom].includes(command.to)) {
        const isAdminOverride = isAdmin(command) && command.expectedFrom !== "WITHDRAWN";
        if (!isAdminOverride) {
            throw new LifecycleError("TRANSITION_NOT_ALLOWED", `${command.expectedFrom} cannot transition to ${command.to}.`);
        }
    }

    const metadata = command.metadata || {};
    if (command.expectedFrom === "SUBMITTED" && command.to === "SCREENING") {
        if (!(isAdmin(command) || command.actorType === "SYSTEM") || !nonEmpty(metadata.screeningRunId) || !nonEmpty(metadata.screeningVersion)) {
            throw new LifecycleError("INVALID_COMMAND", "Screening actor, run and version metadata are required.");
        }
    } else if (command.to === "WITHDRAWN") {
        if (!(command.actorType === "CANDIDATE" || isAdmin(command)) || !nonEmpty(metadata.candidateRequestId) || !nonEmpty(metadata.requestedAt)) {
            throw new LifecycleError("INVALID_COMMAND", "Candidate withdrawal request metadata is required.");
        }
    } else if (command.expectedFrom === "REJECTED" && command.to === "REVIEWED") {
        if (command.actorRole !== "SUPER_ADMIN" || !nonEmpty(metadata.correctionReason) || !nonEmpty(metadata.sourceDecisionId)) {
            throw new LifecycleError("INVALID_COMMAND", "Only SUPER_ADMIN can correct a rejection with source-decision metadata.");
        }
    } else if (command.expectedFrom === "OFFERED" && command.to === "REJECTED") {
        if (!isAdmin(command) && command.actorType !== "CANDIDATE" && command.actorType !== "SYSTEM") {
            throw new LifecycleError("INVALID_COMMAND", "Offer rejection requires an authorised offer actor.");
        }
        if (!isAdmin(command)) {
            if (!["OFFER_DECLINED", "OFFER_WITHDRAWN", "OFFER_EXPIRED"].includes(command.reasonCode) || !nonEmpty(metadata.offerId)) {
                throw new LifecycleError("INVALID_COMMAND", "Linked offer metadata and a terminal offer reason are required.");
            }
        }
    } else if (!isAdmin(command) && command.actorType !== "SYSTEM") {
        throw new LifecycleError("INVALID_COMMAND", "A recruitment administrator must perform this transition.");
    }

    if (command.to === "INTERVIEW_BOOKED" && !nonEmpty(metadata.bookingId)) {
        if (!isAdmin(command)) {
            throw new LifecycleError("INVALID_COMMAND", "A confirmed booking ID is required.");
        }
    }
    if ((command.expectedFrom === "INTERVIEW_BOOKED" || command.expectedFrom === "INTERVIEW_ATTENDED") && !nonEmpty(metadata.interviewOutcome)) {
        if (!isAdmin(command)) {
            throw new LifecycleError("INVALID_COMMAND", "Interview outcome metadata is required.");
        }
    }
    if (["REVIEWED", "SHORTLISTED", "OFFERED", "REJECTED"].includes(command.to) && command.actorType === "ADMIN") {
        if (!nonEmpty(metadata.decisionMakerId) || !nonEmpty(metadata.decisionAt)) {
            throw new LifecycleError("INVALID_COMMAND", "Human decision-maker and decision time are required.");
        }
    }
}

type RecruitmentDb = Pick<PrismaClient, "$transaction">;

export async function transitionApplication(db: RecruitmentDb, command: TransitionCommand) {
    validateApplicationTransition(command);
    return db.$transaction(async (tx: Prisma.TransactionClient) => {
        const existing = await tx.applicationTransition.findUnique({
            where: { applicationId_idempotencyKey: { applicationId: command.applicationId, idempotencyKey: command.idempotencyKey } },
            include: { application: true },
        });
        if (existing) {
            if (existing.fromStatus !== command.expectedFrom || existing.toStatus !== command.to) {
                throw new LifecycleError("CONFLICT", "Idempotency key was already used for a different transition.");
            }
            return existing.application;
        }

        const application = await tx.jobApplication.findUnique({ where: { id: command.applicationId } });
        if (!application) throw new LifecycleError("NOT_FOUND", "Application not found.");
        if (application.status !== command.expectedFrom) throw new LifecycleError("CONFLICT", "Application status changed before this request completed.");

        const transition = await tx.applicationTransition.create({
            data: {
                applicationId: command.applicationId,
                fromStatus: command.expectedFrom,
                toStatus: command.to,
                actorType: command.actorType,
                actorId: command.actorId,
                actorRole: command.actorRole,
                occurredAt: command.occurredAt,
                reasonCode: command.reasonCode.trim(),
                reasonText: command.reasonText?.trim() || null,
                source: command.source,
                requestId: command.requestId,
                correlationId: command.correlationId,
                idempotencyKey: command.idempotencyKey,
                metadata: (command.metadata || {}) as Prisma.InputJsonValue,
            },
        });

        const isHumanDecision = command.actorType === "ADMIN" && ["REVIEWED", "SHORTLISTED", "OFFERED", "REJECTED"].includes(command.to);
        if (isHumanDecision) {
            const metadata = command.metadata || {};
            await tx.humanRecruitmentDecision.create({
                data: {
                    applicationId: command.applicationId,
                    transitionId: transition.id,
                    decision: command.to,
                    decisionMakerId: String(metadata.decisionMakerId),
                    decisionMakerRole: command.actorRole || "UNKNOWN",
                    decisionAt: new Date(String(metadata.decisionAt)),
                    reasonCode: command.reasonCode,
                    reasonText: command.reasonText?.trim() || null,
                    sourceDecisionId: typeof metadata.sourceDecisionId === "string" ? metadata.sourceDecisionId : null,
                    correctionReason: typeof metadata.correctionReason === "string" ? metadata.correctionReason : null,
                },
            });
        }

        const terminalDecision = command.to === "REJECTED" || command.to === "WITHDRAWN";
        const updated = await tx.jobApplication.updateMany({
            where: { id: command.applicationId, status: command.expectedFrom, lifecycleVersion: application.lifecycleVersion },
            data: {
                status: command.to,
                lifecycleVersion: { increment: 1 },
                ...(terminalDecision && !application.finalDecisionAt ? { finalDecisionAt: command.occurredAt } : {}),
            },
        });
        if (updated.count !== 1) throw new LifecycleError("CONFLICT", "Concurrent application transition detected.");

        await tx.recruitmentAuditEvent.create({
            data: {
                applicationId: command.applicationId,
                entityType: "JobApplication",
                entityId: command.applicationId,
                action: command.expectedFrom === "REJECTED" ? "application.reopen" : "application.transition",
                outcome: "success",
                actorType: command.actorType,
                actorId: command.actorId,
                actorRole: command.actorRole,
                occurredAt: command.occurredAt,
                reasonCode: command.reasonCode,
                source: command.source,
                requestId: command.requestId,
                correlationId: command.correlationId,
                idempotencyKey: command.idempotencyKey,
                fromValue: command.expectedFrom,
                toValue: command.to,
                details: (command.metadata || {}) as Prisma.InputJsonValue,
            },
        });
        return tx.jobApplication.findUniqueOrThrow({ where: { id: command.applicationId } });
    });
}

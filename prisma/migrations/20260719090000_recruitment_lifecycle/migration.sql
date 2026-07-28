-- Phase 2 recruitment lifecycle migration.
-- PostgreSQL runs each Prisma migration transactionally. The preflight below
-- deliberately executes before any data-changing statement.

CREATE TYPE "ApplicationStatus" AS ENUM ('SUBMITTED', 'SCREENING', 'REVIEWED', 'SHORTLISTED', 'INTERVIEW_INVITED', 'INTERVIEW_BOOKED', 'OFFERED', 'REJECTED', 'WITHDRAWN');
CREATE TYPE "AtsRecommendation" AS ENUM ('PENDING', 'PASS', 'REVIEW', 'FAIL');
CREATE TYPE "ReferenceStatus" AS ENUM ('PENDING', 'SENT', 'OPENED', 'COMPLETED', 'EXPIRED', 'REVOKED');
CREATE TYPE "StaffStatus" AS ENUM ('ONBOARDING', 'ACTIVE', 'SUSPENDED', 'TERMINATED', 'RESIGNED');
CREATE TYPE "InterviewBookingStatus" AS ENUM ('DRAFT', 'INVITED', 'SCHEDULED', 'COMPLETED', 'NO_SHOW', 'CANCELLED');
CREATE TYPE "OfferStatus" AS ENUM ('DRAFT', 'ISSUED', 'ACCEPTED', 'DECLINED', 'WITHDRAWN', 'EXPIRED');
CREATE TYPE "RecruitmentActorType" AS ENUM ('ADMIN', 'SYSTEM', 'CANDIDATE', 'REFEREE', 'MIGRATION');
CREATE TYPE "RecruitmentEventSource" AS ENUM ('PORTAL', 'CANDIDATE_TOKEN', 'REFEREE_TOKEN', 'CRON', 'MIGRATION', 'API');

DO $$
DECLARE
  unknown_app text[];
  unknown_app_ats text[];
  unknown_ref text[];
  unknown_staff text[];
  unknown_staff_ats text[];
  orphan_refs text[];
  orphan_staff text[];
BEGIN
  SELECT array_agg(DISTINCT status ORDER BY status) INTO unknown_app FROM "JobApplication"
    WHERE status NOT IN ('new','submitted','screening','reviewed','shortlisted','interview_invited','interview_booked','offered','rejected','withdrawn');
  SELECT array_agg(DISTINCT "atsResult" ORDER BY "atsResult") INTO unknown_app_ats FROM "JobApplication"
    WHERE "atsResult" NOT IN ('pending','pass','review','fail');
  SELECT array_agg(DISTINCT status ORDER BY status) INTO unknown_ref FROM "ReferenceRequest"
    WHERE status NOT IN ('pending','sent','opened','completed','expired','revoked');
  SELECT array_agg(DISTINCT status ORDER BY status) INTO unknown_staff FROM "Staff"
    WHERE status NOT IN ('onboarding','active','suspended','terminated','resigned');
  SELECT array_agg(DISTINCT "atsResult" ORDER BY "atsResult") INTO unknown_staff_ats FROM "Staff"
    WHERE "atsResult" NOT IN ('pending','pass','review','fail');
  SELECT array_agg(r.id ORDER BY r.id) INTO orphan_refs FROM "ReferenceRequest" r
    LEFT JOIN "JobApplication" a ON a.id = r."applicationId" WHERE a.id IS NULL;
  SELECT array_agg(s.id ORDER BY s.id) INTO orphan_staff FROM "Staff" s
    LEFT JOIN "JobApplication" a ON a.id = s."applicationId" WHERE a.id IS NULL;

  IF unknown_app IS NOT NULL OR unknown_app_ats IS NOT NULL OR unknown_ref IS NOT NULL OR
     unknown_staff IS NOT NULL OR unknown_staff_ats IS NOT NULL OR orphan_refs IS NOT NULL OR orphan_staff IS NOT NULL THEN
    RAISE EXCEPTION 'recruitment lifecycle preflight failed: application_status=%, application_ats=%, reference_status=%, staff_status=%, staff_ats=%, orphan_reference_ids=%, orphan_staff_ids=%',
      unknown_app, unknown_app_ats, unknown_ref, unknown_staff, unknown_staff_ats, orphan_refs, orphan_staff;
  END IF;
END $$;

ALTER TABLE "JobApplication" ALTER COLUMN status DROP DEFAULT;
ALTER TABLE "JobApplication" ALTER COLUMN status TYPE "ApplicationStatus" USING (
  CASE status
    WHEN 'new' THEN 'SUBMITTED' WHEN 'submitted' THEN 'SUBMITTED' WHEN 'screening' THEN 'SCREENING'
    WHEN 'reviewed' THEN 'REVIEWED' WHEN 'shortlisted' THEN 'SHORTLISTED'
    WHEN 'interview_invited' THEN 'INTERVIEW_INVITED' WHEN 'interview_booked' THEN 'INTERVIEW_BOOKED'
    WHEN 'offered' THEN 'OFFERED' WHEN 'rejected' THEN 'REJECTED' WHEN 'withdrawn' THEN 'WITHDRAWN'
  END::"ApplicationStatus"
);
ALTER TABLE "JobApplication" ALTER COLUMN status SET DEFAULT 'SUBMITTED';
ALTER TABLE "JobApplication" ALTER COLUMN "atsResult" DROP DEFAULT;
ALTER TABLE "JobApplication" ALTER COLUMN "atsResult" TYPE "AtsRecommendation" USING upper("atsResult")::"AtsRecommendation";
ALTER TABLE "JobApplication" ALTER COLUMN "atsResult" SET DEFAULT 'PENDING';
ALTER TABLE "JobApplication" ADD COLUMN "lifecycleVersion" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "JobApplication" ADD COLUMN "finalDecisionAt" TIMESTAMP(3);
UPDATE "JobApplication" SET "finalDecisionAt" = "updatedAt" WHERE status IN ('REJECTED', 'WITHDRAWN');

ALTER TABLE "ReferenceRequest" ALTER COLUMN status DROP DEFAULT;
ALTER TABLE "ReferenceRequest" ALTER COLUMN status TYPE "ReferenceStatus" USING upper(status)::"ReferenceStatus";
ALTER TABLE "ReferenceRequest" ALTER COLUMN status SET DEFAULT 'PENDING';
ALTER TABLE "ReferenceRequest" ADD COLUMN "tokenDigest" TEXT;
ALTER TABLE "ReferenceRequest" ADD COLUMN "tokenJti" TEXT;
ALTER TABLE "ReferenceRequest" ADD COLUMN "tokenPurpose" TEXT NOT NULL DEFAULT 'reference_submit';
ALTER TABLE "ReferenceRequest" ADD COLUMN "tokenVersion" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "ReferenceRequest" ADD COLUMN "tokenIssuedAt" TIMESTAMP(3);
ALTER TABLE "ReferenceRequest" ADD COLUMN "tokenRevokedAt" TIMESTAMP(3);
ALTER TABLE "ReferenceRequest" ADD COLUMN "tokenConsumedAt" TIMESTAMP(3);
ALTER TABLE "ReferenceRequest" ADD COLUMN "tokenRevokedReason" TEXT;
-- Legacy plaintext tokens are deliberately invalidated. They are converted to
-- non-recoverable deterministic migration markers solely to preserve uniqueness.
UPDATE "ReferenceRequest" SET
  "tokenDigest" = md5('legacy-invalidated:' || token || ':' || id),
  "tokenJti" = 'legacy-' || id,
  "tokenIssuedAt" = "createdAt",
  "tokenRevokedAt" = now(),
  "tokenRevokedReason" = 'LEGACY_PLAINTEXT_TOKEN_INVALIDATED';
ALTER TABLE "ReferenceRequest" ALTER COLUMN "tokenDigest" SET NOT NULL;
ALTER TABLE "ReferenceRequest" ALTER COLUMN "tokenJti" SET NOT NULL;
ALTER TABLE "ReferenceRequest" ALTER COLUMN "tokenIssuedAt" SET NOT NULL;
ALTER TABLE "ReferenceRequest" ALTER COLUMN "tokenIssuedAt" SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "ReferenceRequest" DROP COLUMN token;
CREATE UNIQUE INDEX "ReferenceRequest_tokenDigest_key" ON "ReferenceRequest"("tokenDigest");
CREATE UNIQUE INDEX "ReferenceRequest_tokenJti_key" ON "ReferenceRequest"("tokenJti");

ALTER TABLE "Staff" ALTER COLUMN status DROP DEFAULT;
ALTER TABLE "Staff" ALTER COLUMN status TYPE "StaffStatus" USING upper(status)::"StaffStatus";
ALTER TABLE "Staff" ALTER COLUMN status SET DEFAULT 'ONBOARDING';
ALTER TABLE "Staff" ALTER COLUMN "atsResult" DROP DEFAULT;
ALTER TABLE "Staff" ALTER COLUMN "atsResult" TYPE "AtsRecommendation" USING upper("atsResult")::"AtsRecommendation";
ALTER TABLE "Staff" ALTER COLUMN "atsResult" SET DEFAULT 'PASS';
ALTER TABLE "Staff" ADD COLUMN "offerId" TEXT;
CREATE UNIQUE INDEX "Staff_offerId_key" ON "Staff"("offerId");

CREATE TABLE "ApplicationTransition" (
  id TEXT PRIMARY KEY, "applicationId" TEXT NOT NULL, "fromStatus" "ApplicationStatus" NOT NULL,
  "toStatus" "ApplicationStatus" NOT NULL, "actorType" "RecruitmentActorType" NOT NULL,
  "actorId" TEXT NOT NULL, "actorRole" TEXT, "occurredAt" TIMESTAMP(3) NOT NULL,
  "reasonCode" TEXT NOT NULL, "reasonText" TEXT, source "RecruitmentEventSource" NOT NULL,
  "requestId" TEXT NOT NULL, "correlationId" TEXT, "idempotencyKey" TEXT NOT NULL,
  metadata JSONB, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "ApplicationTransition_applicationId_idempotencyKey_key" ON "ApplicationTransition"("applicationId", "idempotencyKey");
CREATE INDEX "ApplicationTransition_applicationId_occurredAt_idx" ON "ApplicationTransition"("applicationId", "occurredAt");
CREATE INDEX "ApplicationTransition_requestId_idx" ON "ApplicationTransition"("requestId");

CREATE TABLE "HumanRecruitmentDecision" (
  id TEXT PRIMARY KEY, "applicationId" TEXT NOT NULL, "transitionId" TEXT NOT NULL,
  decision "ApplicationStatus" NOT NULL, "decisionMakerId" TEXT NOT NULL,
  "decisionMakerRole" TEXT NOT NULL, "decisionAt" TIMESTAMP(3) NOT NULL,
  "reasonCode" TEXT NOT NULL, "reasonText" TEXT, "sourceDecisionId" TEXT,
  "correctionReason" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "HumanRecruitmentDecision_transitionId_key" ON "HumanRecruitmentDecision"("transitionId");
CREATE INDEX "HumanRecruitmentDecision_applicationId_decisionAt_idx" ON "HumanRecruitmentDecision"("applicationId", "decisionAt");

CREATE TABLE "RecruitmentAuditEvent" (
  id TEXT PRIMARY KEY, "applicationId" TEXT, "entityType" TEXT NOT NULL, "entityId" TEXT NOT NULL,
  action TEXT NOT NULL, outcome TEXT NOT NULL, "actorType" "RecruitmentActorType" NOT NULL,
  "actorId" TEXT NOT NULL, "actorRole" TEXT, "occurredAt" TIMESTAMP(3) NOT NULL,
  "reasonCode" TEXT, source "RecruitmentEventSource" NOT NULL, "requestId" TEXT NOT NULL,
  "correlationId" TEXT, "idempotencyKey" TEXT, "fromValue" TEXT, "toValue" TEXT,
  details JSONB, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "RecruitmentAuditEvent_applicationId_occurredAt_idx" ON "RecruitmentAuditEvent"("applicationId", "occurredAt");
CREATE INDEX "RecruitmentAuditEvent_entityType_entityId_idx" ON "RecruitmentAuditEvent"("entityType", "entityId");
CREATE INDEX "RecruitmentAuditEvent_requestId_idx" ON "RecruitmentAuditEvent"("requestId");

CREATE TABLE "InterviewBooking" (
  id TEXT PRIMARY KEY, "applicationId" TEXT NOT NULL, status "InterviewBookingStatus" NOT NULL DEFAULT 'DRAFT',
  "organiserId" TEXT NOT NULL, "candidateTimezone" TEXT NOT NULL, "startAt" TIMESTAMP(3),
  "endAt" TIMESTAMP(3), timezone TEXT, version INTEGER NOT NULL DEFAULT 1,
  "outcomeReasonCode" TEXT, "outcomeReasonText" TEXT, "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "InterviewBooking_applicationId_status_idx" ON "InterviewBooking"("applicationId", status);
CREATE INDEX "InterviewBooking_startAt_endAt_idx" ON "InterviewBooking"("startAt", "endAt");

CREATE TABLE "Offer" (
  id TEXT PRIMARY KEY, "applicationId" TEXT NOT NULL, status "OfferStatus" NOT NULL DEFAULT 'DRAFT',
  "termsVersion" INTEGER NOT NULL, "termsSnapshot" JSONB NOT NULL, "approvedById" TEXT NOT NULL,
  "approvedAt" TIMESTAMP(3), "issuedAt" TIMESTAMP(3), "expiresAt" TIMESTAMP(3) NOT NULL,
  "respondedAt" TIMESTAMP(3), "supersedesOfferId" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE UNIQUE INDEX "Offer_applicationId_termsVersion_key" ON "Offer"("applicationId", "termsVersion");
CREATE INDEX "Offer_applicationId_status_idx" ON "Offer"("applicationId", status);
CREATE INDEX "Offer_expiresAt_idx" ON "Offer"("expiresAt");

CREATE TABLE "PortalSession" (
  id TEXT PRIMARY KEY, "adminUserId" TEXT NOT NULL, "tokenDigest" TEXT NOT NULL,
  "issuedAt" TIMESTAMP(3) NOT NULL, "expiresAt" TIMESTAMP(3) NOT NULL, "revokedAt" TIMESTAMP(3),
  "revokedReason" TEXT, "lastSeenAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "PortalSession_tokenDigest_key" ON "PortalSession"("tokenDigest");
CREATE INDEX "PortalSession_adminUserId_expiresAt_idx" ON "PortalSession"("adminUserId", "expiresAt");

ALTER TABLE "ReferenceRequest" ADD CONSTRAINT "ReferenceRequest_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "Staff" ADD CONSTRAINT "Staff_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "ApplicationTransition" ADD CONSTRAINT "ApplicationTransition_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "HumanRecruitmentDecision" ADD CONSTRAINT "HumanRecruitmentDecision_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "HumanRecruitmentDecision" ADD CONSTRAINT "HumanRecruitmentDecision_transitionId_fkey" FOREIGN KEY ("transitionId") REFERENCES "ApplicationTransition"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "RecruitmentAuditEvent" ADD CONSTRAINT "RecruitmentAuditEvent_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "InterviewBooking" ADD CONSTRAINT "InterviewBooking_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_supersedesOfferId_fkey" FOREIGN KEY ("supersedesOfferId") REFERENCES "Offer"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "Staff" ADD CONSTRAINT "Staff_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "Offer"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "PortalSession" ADD CONSTRAINT "PortalSession_adminUserId_fkey" FOREIGN KEY ("adminUserId") REFERENCES "AdminUser"(id) ON DELETE RESTRICT ON UPDATE RESTRICT;


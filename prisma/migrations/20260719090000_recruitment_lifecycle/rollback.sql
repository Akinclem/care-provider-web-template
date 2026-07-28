-- Emergency downgrade for a disposable/recovery database only.
-- Production recovery must first restore the verified pre-migration snapshot.
ALTER TABLE "Staff" DROP CONSTRAINT IF EXISTS "Staff_offerId_fkey";
ALTER TABLE "PortalSession" DROP CONSTRAINT IF EXISTS "PortalSession_adminUserId_fkey";
DROP TABLE IF EXISTS "PortalSession";
DROP TABLE IF EXISTS "HumanRecruitmentDecision";
DROP TABLE IF EXISTS "RecruitmentAuditEvent";
DROP TABLE IF EXISTS "ApplicationTransition";
DROP TABLE IF EXISTS "InterviewBooking";
DROP TABLE IF EXISTS "Offer";

ALTER TABLE "ReferenceRequest" DROP CONSTRAINT IF EXISTS "ReferenceRequest_applicationId_fkey";
ALTER TABLE "Staff" DROP CONSTRAINT IF EXISTS "Staff_applicationId_fkey";

ALTER TABLE "JobApplication" ALTER COLUMN status DROP DEFAULT;
ALTER TABLE "JobApplication" ALTER COLUMN status TYPE TEXT USING (
  CASE status
    WHEN 'SUBMITTED' THEN 'new' WHEN 'SCREENING' THEN 'new' WHEN 'REVIEWED' THEN 'reviewed'
    WHEN 'SHORTLISTED' THEN 'shortlisted' WHEN 'INTERVIEW_INVITED' THEN 'shortlisted'
    WHEN 'INTERVIEW_BOOKED' THEN 'interview_booked' WHEN 'OFFERED' THEN 'offered'
    WHEN 'REJECTED' THEN 'rejected' WHEN 'WITHDRAWN' THEN 'rejected'
  END
);
ALTER TABLE "JobApplication" ALTER COLUMN status SET DEFAULT 'new';
ALTER TABLE "JobApplication" ALTER COLUMN "atsResult" DROP DEFAULT;
ALTER TABLE "JobApplication" ALTER COLUMN "atsResult" TYPE TEXT USING lower("atsResult"::TEXT);
ALTER TABLE "JobApplication" ALTER COLUMN "atsResult" SET DEFAULT 'pending';
ALTER TABLE "JobApplication" DROP COLUMN IF EXISTS "lifecycleVersion", DROP COLUMN IF EXISTS "finalDecisionAt";

ALTER TABLE "ReferenceRequest" ALTER COLUMN status DROP DEFAULT;
ALTER TABLE "ReferenceRequest" ALTER COLUMN status TYPE TEXT USING CASE WHEN status = 'REVOKED' THEN 'expired' ELSE lower(status::TEXT) END;
ALTER TABLE "ReferenceRequest" ALTER COLUMN status SET DEFAULT 'pending';
ALTER TABLE "ReferenceRequest" ADD COLUMN token TEXT;
UPDATE "ReferenceRequest" SET token = 'revoked-after-rollback:' || id;
ALTER TABLE "ReferenceRequest" ALTER COLUMN token SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "ReferenceRequest_token_key" ON "ReferenceRequest"(token);
ALTER TABLE "ReferenceRequest" DROP COLUMN "tokenDigest", DROP COLUMN "tokenJti", DROP COLUMN "tokenPurpose",
  DROP COLUMN "tokenVersion", DROP COLUMN "tokenIssuedAt", DROP COLUMN "tokenRevokedAt",
  DROP COLUMN "tokenConsumedAt", DROP COLUMN "tokenRevokedReason";

ALTER TABLE "Staff" ALTER COLUMN status DROP DEFAULT;
ALTER TABLE "Staff" ALTER COLUMN status TYPE TEXT USING lower(status::TEXT);
ALTER TABLE "Staff" ALTER COLUMN status SET DEFAULT 'onboarding';
ALTER TABLE "Staff" ALTER COLUMN "atsResult" DROP DEFAULT;
ALTER TABLE "Staff" ALTER COLUMN "atsResult" TYPE TEXT USING lower("atsResult"::TEXT);
ALTER TABLE "Staff" ALTER COLUMN "atsResult" SET DEFAULT 'pass';
DROP INDEX IF EXISTS "Staff_offerId_key";
ALTER TABLE "Staff" DROP COLUMN IF EXISTS "offerId";

DROP TYPE "RecruitmentEventSource";
DROP TYPE "RecruitmentActorType";
DROP TYPE "OfferStatus";
DROP TYPE "InterviewBookingStatus";
DROP TYPE "StaffStatus";
DROP TYPE "ReferenceStatus";
DROP TYPE "AtsRecommendation";
DROP TYPE "ApplicationStatus";

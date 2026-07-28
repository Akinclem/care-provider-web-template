-- CreateTable
CREATE TABLE "JobApplication" (
    "id" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'new',
    "title" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "dateOfBirth" TEXT NOT NULL,
    "nationality" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "postcode" TEXT NOT NULL,
    "rightToWork" BOOLEAN NOT NULL DEFAULT false,
    "rightToWorkType" TEXT,
    "visaExpiryDate" TEXT,
    "shareCode" TEXT,
    "pvgMember" BOOLEAN NOT NULL DEFAULT false,
    "pvgWillingToApply" BOOLEAN NOT NULL DEFAULT false,
    "pvgMembershipNumber" TEXT,
    "pvgUpdateService" BOOLEAN NOT NULL DEFAULT false,
    "ssscRegistered" BOOLEAN NOT NULL DEFAULT false,
    "ssscNumber" TEXT,
    "ssscWillingToReg" BOOLEAN NOT NULL DEFAULT false,
    "nmcRegistered" BOOLEAN NOT NULL DEFAULT false,
    "nmcPinNumber" TEXT,
    "qualifications" TEXT,
    "yearsExperience" INTEGER NOT NULL DEFAULT 0,
    "experienceDetails" TEXT,
    "employmentHistory" TEXT,
    "references" TEXT,
    "hasDrivingLicense" BOOLEAN NOT NULL DEFAULT false,
    "hasOwnVehicle" BOOLEAN NOT NULL DEFAULT false,
    "availableDays" TEXT,
    "availableShifts" TEXT,
    "weeklyHours" TEXT,
    "earliestStartDate" TEXT,
    "fitForRole" BOOLEAN NOT NULL DEFAULT false,
    "healthConditions" TEXT,
    "coverLetter" TEXT,
    "cvFileName" TEXT,
    "cvFilePath" TEXT,
    "criminalConvictions" BOOLEAN NOT NULL DEFAULT false,
    "convictionDetails" TEXT,
    "gdprConsent" BOOLEAN NOT NULL DEFAULT false,
    "declarationSigned" BOOLEAN NOT NULL DEFAULT false,
    "dataRetentionConsent" BOOLEAN NOT NULL DEFAULT false,
    "atsScore" INTEGER NOT NULL DEFAULT 0,
    "atsResult" TEXT NOT NULL DEFAULT 'pending',
    "atsBreakdown" TEXT,
    "autoScreened" BOOLEAN NOT NULL DEFAULT false,
    "screeningNotes" TEXT,
    "interviewDate" TIMESTAMP(3),
    "interviewNotes" TEXT,
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JobApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "reviewerName" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "adminReply" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferenceRequest" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "applicantName" TEXT NOT NULL,
    "applicantRole" TEXT NOT NULL,
    "refereeName" TEXT NOT NULL,
    "refereeEmail" TEXT NOT NULL,
    "refereePhone" TEXT,
    "refereeOrg" TEXT NOT NULL,
    "refereeRelation" TEXT NOT NULL,
    "isEmployer" BOOLEAN NOT NULL DEFAULT true,
    "token" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "sentAt" TIMESTAMP(3),
    "openedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "reminderSentAt" TIMESTAMP(3),
    "reminderCount" INTEGER NOT NULL DEFAULT 0,
    "jobTitle" TEXT,
    "employmentStartDate" TEXT,
    "employmentEndDate" TEXT,
    "reasonForLeaving" TEXT,
    "dutiesDescription" TEXT,
    "attendanceRating" TEXT,
    "punctualityRating" TEXT,
    "competenceRating" TEXT,
    "conductRating" TEXT,
    "teamworkRating" TEXT,
    "reliabilityRating" TEXT,
    "wouldReemploy" TEXT,
    "safeguardingConcerns" BOOLEAN,
    "safeguardingDetails" TEXT,
    "disciplinaryActions" BOOLEAN,
    "disciplinaryDetails" TEXT,
    "suitableForVulnerableAdults" TEXT,
    "overallRecommendation" TEXT,
    "additionalComments" TEXT,
    "refereeSignature" TEXT,
    "refereeConfirmDate" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReferenceRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactEnquiry" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "type" TEXT NOT NULL DEFAULT 'General enquiry',
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'new',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContactEnquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Staff" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "staffNumber" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "dateOfBirth" TEXT NOT NULL,
    "nationality" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "postcode" TEXT NOT NULL,
    "emergencyContact" TEXT,
    "niNumber" TEXT,
    "role" TEXT NOT NULL,
    "contractType" TEXT NOT NULL DEFAULT 'permanent',
    "weeklyHours" TEXT,
    "startDate" TEXT,
    "probationEndDate" TEXT,
    "status" TEXT NOT NULL DEFAULT 'onboarding',
    "rightToWork" BOOLEAN NOT NULL DEFAULT false,
    "rightToWorkType" TEXT,
    "rightToWorkVerified" BOOLEAN NOT NULL DEFAULT false,
    "rightToWorkExpiry" TEXT,
    "pvgMember" BOOLEAN NOT NULL DEFAULT false,
    "pvgMembershipNumber" TEXT,
    "pvgVerified" BOOLEAN NOT NULL DEFAULT false,
    "pvgVerifiedDate" TEXT,
    "ssscRegistered" BOOLEAN NOT NULL DEFAULT false,
    "ssscNumber" TEXT,
    "ssscVerified" BOOLEAN NOT NULL DEFAULT false,
    "ssscExpiryDate" TEXT,
    "nmcRegistered" BOOLEAN NOT NULL DEFAULT false,
    "nmcPinNumber" TEXT,
    "hasDrivingLicense" BOOLEAN NOT NULL DEFAULT false,
    "hasOwnVehicle" BOOLEAN NOT NULL DEFAULT false,
    "onboardingChecklist" TEXT,
    "atsScore" INTEGER NOT NULL DEFAULT 0,
    "atsResult" TEXT NOT NULL DEFAULT 'pass',
    "isManager" BOOLEAN NOT NULL DEFAULT false,
    "isDeputyManager" BOOLEAN NOT NULL DEFAULT false,
    "isCareCoordinator" BOOLEAN NOT NULL DEFAULT false,
    "isOperationalManager" BOOLEAN NOT NULL DEFAULT false,
    "isAccountant" BOOLEAN NOT NULL DEFAULT false,
    "isHrAdmin" BOOLEAN NOT NULL DEFAULT false,
    "weekdayRate" DOUBLE PRECISION,
    "eveningRate" DOUBLE PRECISION,
    "weekendRate" DOUBLE PRECISION,
    "bankHolidayRate" DOUBLE PRECISION,
    "sleepInRate" DOUBLE PRECISION,
    "mileageRate" DOUBLE PRECISION,
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Staff_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StaffDocument" (
    "id" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL DEFAULT 0,
    "mimeType" TEXT,
    "expiryDate" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedBy" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "notes" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlogPost" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "coverImage" TEXT,
    "author" TEXT NOT NULL DEFAULT 'Care Business Group',
    "category" TEXT NOT NULL DEFAULT 'Care Advice',
    "tags" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "readingTime" INTEGER NOT NULL DEFAULT 5,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChatConversation" (
    "id" TEXT NOT NULL,
    "visitorName" TEXT,
    "visitorEmail" TEXT,
    "visitorPhone" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "leadScore" INTEGER NOT NULL DEFAULT 0,
    "summary" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChatConversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "JobApplication_email_idx" ON "JobApplication"("email");

-- CreateIndex
CREATE INDEX "JobApplication_status_idx" ON "JobApplication"("status");

-- CreateIndex
CREATE INDEX "JobApplication_atsResult_idx" ON "JobApplication"("atsResult");

-- CreateIndex
CREATE INDEX "JobApplication_createdAt_idx" ON "JobApplication"("createdAt");

-- CreateIndex
CREATE INDEX "Review_approved_idx" ON "Review"("approved");

-- CreateIndex
CREATE UNIQUE INDEX "ReferenceRequest_token_key" ON "ReferenceRequest"("token");

-- CreateIndex
CREATE INDEX "ReferenceRequest_applicationId_idx" ON "ReferenceRequest"("applicationId");

-- CreateIndex
CREATE INDEX "ReferenceRequest_status_idx" ON "ReferenceRequest"("status");

-- CreateIndex
CREATE INDEX "ContactEnquiry_status_idx" ON "ContactEnquiry"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Staff_applicationId_key" ON "Staff"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "Staff_staffNumber_key" ON "Staff"("staffNumber");

-- CreateIndex
CREATE INDEX "Staff_email_idx" ON "Staff"("email");

-- CreateIndex
CREATE INDEX "Staff_status_idx" ON "Staff"("status");

-- CreateIndex
CREATE INDEX "StaffDocument_staffId_idx" ON "StaffDocument"("staffId");

-- CreateIndex
CREATE INDEX "StaffDocument_category_idx" ON "StaffDocument"("category");

-- CreateIndex
CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");

-- CreateIndex
CREATE INDEX "BlogPost_published_idx" ON "BlogPost"("published");

-- CreateIndex
CREATE INDEX "BlogPost_category_idx" ON "BlogPost"("category");

-- AddForeignKey
ALTER TABLE "StaffDocument" ADD CONSTRAINT "StaffDocument_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "ChatConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

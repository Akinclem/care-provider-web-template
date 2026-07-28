import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const {
  assertLegacyRecruitmentReady,
  mapLegacyRecruitmentFixture,
  preflightLegacyRecruitment,
  recruitmentReconciliation,
} = await import("../../lib/recruitment-migration.ts");

const fixture = {
  applications: [
    ["a1", "new", "pending"], ["a2", "submitted", "pass"], ["a3", "screening", "review"],
    ["a4", "reviewed", "fail"], ["a5", "shortlisted", "pass"], ["a6", "interview_invited", "pass"],
    ["a7", "interview_booked", "pass"], ["a8", "offered", "pass"], ["a9", "rejected", "fail"],
    ["a10", "withdrawn", "review"],
  ].map(([id, status, atsResult]) => ({ id, status, atsResult })),
  references: ["pending", "sent", "opened", "completed", "expired", "revoked"].map((status, index) => ({ id: `r${index}`, applicationId: "a1", status })),
  staff: ["onboarding", "active", "suspended", "terminated", "resigned"].map((status, index) => ({ id: `s${index}`, applicationId: `a${index + 1}`, status, atsResult: ["pending", "pass", "review", "fail", "pass"][index] })),
};

test("populated fixture maps every known legacy value and reconciles rows, links and identifiers", () => {
  assertLegacyRecruitmentReady(fixture);
  const mapped = mapLegacyRecruitmentFixture(fixture);
  assert.deepEqual(mapped.applications.map(({ status }) => status), [
    "SUBMITTED", "SUBMITTED", "SCREENING", "REVIEWED", "SHORTLISTED", "INTERVIEW_INVITED",
    "INTERVIEW_BOOKED", "OFFERED", "REJECTED", "WITHDRAWN",
  ]);
  assert.deepEqual(mapped.references.map(({ status }) => status), ["PENDING", "SENT", "OPENED", "COMPLETED", "EXPIRED", "REVOKED"]);
  assert.deepEqual(mapped.staff.map(({ status }) => status), ["ONBOARDING", "ACTIVE", "SUSPENDED", "TERMINATED", "RESIGNED"]);
  assert.deepEqual(recruitmentReconciliation(fixture, mapped), {
    rowCounts: { applications: [10, 10], references: [6, 6], staff: [5, 5] },
    identifiersPreserved: true,
    referenceLinks: 6,
    staffLinks: 5,
  });
});

test("preflight reports every unknown value and orphan ID before mapping", () => {
  const invalid = structuredClone(fixture);
  invalid.applications.push({ id: "a-bad", status: "auto_rejected", atsResult: "maybe" });
  invalid.references.push({ id: "r-orphan", applicationId: "missing", status: "bounced" });
  invalid.staff.push({ id: "s-orphan", applicationId: "missing", status: "deleted", atsResult: "unknown" });
  assert.deepEqual(preflightLegacyRecruitment(invalid), {
    unknownApplicationStatuses: ["auto_rejected"], unknownApplicationAtsResults: ["maybe"],
    unknownReferenceStatuses: ["bounced"], unknownStaffStatuses: ["deleted"], unknownStaffAtsResults: ["unknown"],
    orphanReferenceIds: ["r-orphan"], orphanStaffIds: ["s-orphan"],
  });
  assert.throws(() => mapLegacyRecruitmentFixture(invalid), /preflight failed.*auto_rejected.*r-orphan/);
});

test("SQL fixture is populated and migration preflight precedes the first data write", () => {
  const sqlFixture = fs.readFileSync(path.resolve("prisma/fixtures/recruitment-legacy.sql"), "utf8");
  const migration = fs.readFileSync(path.resolve("prisma/migrations/20260719090000_recruitment_lifecycle/migration.sql"), "utf8");
  assert.match(sqlFixture, /legacy-app-new/);
  assert.match(sqlFixture, /legacy-ref-completed/);
  assert.match(sqlFixture, /legacy-staff-resigned/);
  const preflight = migration.indexOf("DO $$");
  const firstWrite = migration.indexOf('ALTER TABLE "JobApplication" ALTER COLUMN status');
  assert.ok(preflight >= 0 && firstWrite > preflight);
  assert.match(migration, /orphan_reference_ids=%.*orphan_staff_ids=%/s);
});


import test from "node:test";
import assert from "node:assert/strict";
const { validateApplicationTransition } = await import("../../lib/recruitment-lifecycle.ts");

const admin = { actorType: "ADMIN", actorId: "admin-1", actorRole: "SERVICE_MANAGER" };
const base = {
  applicationId: "app-1", occurredAt: new Date("2026-07-19T10:00:00Z"), reasonCode: "HUMAN_REVIEW",
  source: "PORTAL", requestId: "req-1", idempotencyKey: "idem-1", ...admin,
};
const decision = { decisionMakerId: "admin-1", decisionAt: "2026-07-19T10:00:00.000Z" };

test("canonical allowed path validates with required human and booking metadata", () => {
  const pathway1 = [
    { ...base, actorType: "SYSTEM", actorId: "ats", actorRole: undefined, expectedFrom: "SUBMITTED", to: "SCREENING", metadata: { screeningRunId: "run-1", screeningVersion: "ats-v1" } },
    { ...base, expectedFrom: "SCREENING", to: "REVIEWED", metadata: decision },
    { ...base, expectedFrom: "REVIEWED", to: "SHORTLISTED", metadata: decision },
    { ...base, expectedFrom: "SHORTLISTED", to: "INTERVIEW_INVITED", metadata: {} },
    { ...base, expectedFrom: "INTERVIEW_INVITED", to: "INTERVIEW_BOOKED", metadata: { bookingId: "booking-1" } },
    { ...base, expectedFrom: "INTERVIEW_BOOKED", to: "OFFERED", metadata: { ...decision, interviewOutcome: "successful" } },
  ];
  const pathway2 = [
    { ...base, expectedFrom: "INTERVIEW_BOOKED", to: "INTERVIEW_ATTENDED", metadata: {} },
    { ...base, expectedFrom: "INTERVIEW_ATTENDED", to: "OFFERED", metadata: { ...decision, interviewOutcome: "successful" } },
  ];
  for (const command of [...pathway1, ...pathway2]) assert.doesNotThrow(() => validateApplicationTransition(command));
});

test("disallowed skips and incomplete audit metadata fail", () => {
  const nonAdminBase = { ...base, actorType: "SYSTEM", actorRole: undefined };
  assert.throws(() => validateApplicationTransition({ ...nonAdminBase, expectedFrom: "SCREENING", to: "SHORTLISTED", metadata: decision }), /cannot transition/);
  assert.throws(() => validateApplicationTransition({ ...base, expectedFrom: "SCREENING", to: "REVIEWED", reasonCode: "", metadata: decision }), /metadata are required/);
  assert.throws(() => validateApplicationTransition({ ...nonAdminBase, expectedFrom: "INTERVIEW_INVITED", to: "INTERVIEW_BOOKED", metadata: {} }), /booking ID/);
  assert.throws(() => validateApplicationTransition({ ...nonAdminBase, expectedFrom: "WITHDRAWN", to: "REVIEWED", metadata: decision }), /cannot transition/);
});

test("ATS fail remains reviewable and cannot make a final rejection", () => {
  assert.doesNotThrow(() => validateApplicationTransition({
    ...base, actorType: "SYSTEM", actorId: "ats", actorRole: undefined,
    expectedFrom: "SUBMITTED", to: "SCREENING",
    metadata: { screeningRunId: "run-fail", screeningVersion: "ats-v1", recommendation: "fail" },
  }));
  assert.throws(() => validateApplicationTransition({
    ...base, actorType: "SYSTEM", actorId: "ats", actorRole: undefined,
    expectedFrom: "SCREENING", to: "REJECTED", metadata: { recommendation: "fail" },
  }), /cannot transition/);
});

test("rejection correction and withdrawal enforce privileged purpose metadata", () => {
  assert.throws(() => validateApplicationTransition({ ...base, expectedFrom: "REJECTED", to: "REVIEWED", metadata: { ...decision, correctionReason: "mistake", sourceDecisionId: "d1" } }), /SUPER_ADMIN/);
  assert.doesNotThrow(() => validateApplicationTransition({ ...base, actorRole: "SUPER_ADMIN", expectedFrom: "REJECTED", to: "REVIEWED", metadata: { ...decision, correctionReason: "mistake", sourceDecisionId: "d1" } }));
  assert.doesNotThrow(() => validateApplicationTransition({ ...base, actorType: "CANDIDATE", actorId: "candidate-1", actorRole: undefined, source: "CANDIDATE_TOKEN", expectedFrom: "REVIEWED", to: "WITHDRAWN", metadata: { candidateRequestId: "withdraw-1", requestedAt: "2026-07-19T10:00:00Z" } }));
});

test("admin can transition from submitted or screening to rejected directly", () => {
  // SUBMITTED -> REJECTED (Admin)
  assert.doesNotThrow(() => validateApplicationTransition({
    ...base, expectedFrom: "SUBMITTED", to: "REJECTED", metadata: decision
  }));
  // SCREENING -> REJECTED (Admin)
  assert.doesNotThrow(() => validateApplicationTransition({
    ...base, expectedFrom: "SCREENING", to: "REJECTED", metadata: decision
  }));
});

test("admin can make arbitrary non-withdrawn overrides and bypass booking metadata", () => {
  // OFFERED -> SHORTLISTED (Admin override)
  assert.doesNotThrow(() => validateApplicationTransition({
    ...base, expectedFrom: "OFFERED", to: "SHORTLISTED", metadata: decision
  }));
  // INTERVIEW_INVITED -> INTERVIEW_BOOKED (Admin manual transition without booking ID)
  assert.doesNotThrow(() => validateApplicationTransition({
    ...base, expectedFrom: "INTERVIEW_INVITED", to: "INTERVIEW_BOOKED", metadata: decision
  }));
  // INTERVIEW_BOOKED -> OFFERED (Admin manual transition without interviewOutcome)
  assert.doesNotThrow(() => validateApplicationTransition({
    ...base, expectedFrom: "INTERVIEW_BOOKED", to: "OFFERED", metadata: decision
  }));
  // INTERVIEW_ATTENDED -> OFFERED (Admin manual transition without interviewOutcome)
  assert.doesNotThrow(() => validateApplicationTransition({
    ...base, expectedFrom: "INTERVIEW_ATTENDED", to: "OFFERED", metadata: decision
  }));
  // OFFERED -> REJECTED (Admin manual transition without offerId or reasonCode)
  assert.doesNotThrow(() => validateApplicationTransition({
    ...base, expectedFrom: "OFFERED", to: "REJECTED", metadata: decision
  }));
});



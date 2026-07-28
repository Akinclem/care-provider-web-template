import test from "node:test";
import assert from "node:assert/strict";

process.env.ADMIN_SESSION_SECRET = "test-session-secret-with-sufficient-entropy";
process.env.REFERENCE_TOKEN_SECRET = "test-reference-secret-with-sufficient-entropy";
process.env.SYSTEM_JOB_SECRET = "test-system-secret-with-sufficient-entropy";

test("forged and malformed portal sessions fail verification", async () => {
  const { createSessionToken, verifySessionToken } = await import("../../lib/auth.ts");
  const valid = createSessionToken({ id: "admin-1", name: "Admin", role: "SUPER_ADMIN" }, "hash-one");
  assert.equal(verifySessionToken(valid)?.id, "admin-1");
  assert.equal(typeof verifySessionToken(valid)?.issuedAt, "number");
  assert.equal(verifySessionToken(valid.endsWith("0") ? `${valid.slice(0, -1)}1` : `${valid.slice(0, -1)}0`), null);
  assert.equal(verifySessionToken("malformed"), null);
  assert.equal(verifySessionToken(`${valid}.extra`), null);
  const expired = createSessionToken(
    { id: "admin-1", name: "Admin", role: "SUPER_ADMIN" },
    "hash-one",
    Date.now() - (8 * 60 * 60 * 1000) - 1,
  );
  assert.equal(verifySessionToken(expired), null);
});

test("portal reload enforces active, revocation time, current role and password version", async () => {
  const auth = await import("../../lib/auth.ts");
  const issuedAt = Date.now();
  const base = { id: "admin-1", name: "Admin", role: "SUPER_ADMIN", active: true, passwordHash: "hash-one", updatedAt: new Date(issuedAt - 1) };
  const token = auth.createSessionToken(base, base.passwordHash, issuedAt);
  auth.setAdminUserLoaderForTests(async () => base);
  assert.equal((await auth.authenticateSessionToken(token))?.role, "SUPER_ADMIN");
  auth.setAdminUserLoaderForTests(async () => ({ ...base, active: false }));
  assert.equal(await auth.authenticateSessionToken(token), null);
  auth.setAdminUserLoaderForTests(async () => ({ ...base, role: "QA_MANAGER", updatedAt: new Date(issuedAt + 1) }));
  assert.equal(await auth.authenticateSessionToken(token), null);
  auth.setAdminUserLoaderForTests(async () => ({ ...base, updatedAt: new Date(issuedAt + 2) }));
  assert.equal(await auth.authenticateSessionToken(token), null, "reverting a role must not revive the old token");
  auth.setAdminUserLoaderForTests(async () => ({ ...base, updatedAt: new Date(issuedAt) }));
  assert.equal(await auth.authenticateSessionToken(token), null, "logout timestamp must revoke copied tokens");
  auth.setAdminUserLoaderForTests(async () => ({ ...base, passwordHash: "hash-two" }));
  assert.equal(await auth.authenticateSessionToken(token), null);
  auth.setAdminUserLoaderForTests(null);
});

test("logout advances the database revocation boundary before clearing the cookie", async () => {
  const fs = await import("node:fs/promises");
  const source = await fs.readFile("app/api/auth/logout/route.ts", "utf8");
  const update = source.indexOf("prisma.adminUser.update");
  const clear = source.indexOf("clearSessionCookie()");
  assert.ok(update >= 0 && clear > update);
  assert.match(source, /updatedAt:\s*new Date\(Math\.max\(Date\.now\(\), user\.sessionIssuedAt\)\)/);
});

test("a referee purpose token never authenticates as an AdminUser", async () => {
  const auth = await import("../../lib/auth.ts");
  const { createReferenceToken } = await import("../../lib/references.ts");
  let databaseLoads = 0;
  auth.setAdminUserLoaderForTests(async () => { databaseLoads += 1; return null; });
  assert.equal(await auth.authenticateSessionToken(createReferenceToken("reference-1").token), null);
  assert.equal(databaseLoads, 0);
  auth.setAdminUserLoaderForTests(null);
});

test("SYSTEM bearer is audience, purpose and expiry scoped", async () => {
  const { createSystemJobToken, verifySystemJob } = await import("../../lib/security.ts");
  const token = createSystemJobToken("reference-reminders", Date.now() + 60_000);
  const request = new Request("https://example.test/api/cron/reference-reminders", { headers: { authorization: `Bearer ${token}` } });
  assert.equal(verifySystemJob(request, "reference-reminders")?.type, "SYSTEM");
  assert.equal(verifySystemJob(request, "expire-references"), null);
  const expired = createSystemJobToken("reference-reminders", Date.now() - 1);
  assert.equal(verifySystemJob(new Request(request.url, { headers: { authorization: `Bearer ${expired}` } }), "reference-reminders"), null);
});

test("reference submission rejects mass-assignment fields", async () => {
  const { parseReferenceSubmission } = await import("../../lib/references.ts");
  assert.equal(parseReferenceSubmission({ token: "t", refereeSignature: "Ref", status: "completed" }), null);
  assert.equal(parseReferenceSubmission({ token: "t", refereeSignature: "Ref", applicationId: "victim" }), null);
  assert.deepEqual(parseReferenceSubmission({ token: "t", refereeSignature: "Ref", attendanceRating: "good" })?.responses,
    { refereeSignature: "Ref", attendanceRating: "good" });
});

import test from "node:test";
import assert from "node:assert/strict";

test("cookie mutations require same origin and matching CSRF", async () => {
  const { hasStrictSameOrigin, validateCsrf, validateCookieMutation } = await import("../../lib/csrf.ts");
  const good = new Request("https://care.example/api/staff", { method: "POST", headers: { origin: "https://care.example", cookie: "csrf_token=abc", "x-csrf-token": "abc" } });
  assert.equal(hasStrictSameOrigin(good), true);
  assert.equal(validateCsrf(good), true);
  assert.equal(validateCookieMutation(good), true);
  assert.equal(validateCookieMutation(new Request(good.url, { method: "POST", headers: { origin: "https://evil.example", cookie: "csrf_token=abc", "x-csrf-token": "abc" } })), false);
  assert.equal(validateCsrf(new Request(good.url, { headers: { cookie: "csrf_token=a", "x-csrf-token": "longer" } })), false);
});

test("portal handler guard rejects cross-origin and accepts protected same-origin mutation", async () => {
  process.env.ADMIN_SESSION_SECRET = "test-session-secret-with-sufficient-entropy";
  const auth = await import("../../lib/auth.ts");
  const { requirePortal } = await import("../../lib/security.ts");
  const issuedAt = Date.now();
  const user = { id: "admin-csrf", name: "Admin", role: "SUPER_ADMIN", active: true, passwordHash: "hash", updatedAt: new Date(issuedAt - 1) };
  auth.setAdminUserLoaderForTests(async () => user);
  const token = auth.createSessionToken(user, user.passwordHash, issuedAt);
  const headers = { cookie: `admin_session=${token}; csrf_token=csrf`, "x-csrf-token": "csrf" };
  const bad = await requirePortal(new Request("https://care.example/api/admin/staff", { method: "POST", headers: { ...headers, origin: "https://evil.example" } }), ["SUPER_ADMIN"], true);
  assert.equal(bad.response?.status, 403);
  const good = await requirePortal(new Request("https://care.example/api/admin/staff", { method: "POST", headers: { ...headers, origin: "https://care.example" } }), ["SUPER_ADMIN"], true);
  assert.equal(good.user?.id, user.id);
  auth.setAdminUserLoaderForTests(null);
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const schema = fs.readFileSync(path.resolve("prisma/schema.prisma"), "utf8");
const migration = fs.readFileSync(path.resolve("prisma/migrations/20260719090000_recruitment_lifecycle/migration.sql"), "utf8");

test("application-owned recruitment records use real restrict foreign keys", () => {
  for (const model of ["ReferenceRequest", "Staff", "ApplicationTransition", "HumanRecruitmentDecision", "InterviewBooking", "Offer"]) {
    const relation = new RegExp(`model ${model} \\{[\\s\\S]*?JobApplication[^\\n]*@relation\\(fields: \\[applicationId\\], references: \\[id\\], onDelete: Restrict, onUpdate: Restrict\\)`);
    assert.match(schema, relation, `${model} must restrict deletion/update of its application parent`);
    assert.match(migration, new RegExp(`ALTER TABLE "${model}" ADD CONSTRAINT "${model}_applicationId_fkey"`));
  }
});

test("staff has unique application and offer linkage and offers supersede restrictively", () => {
  assert.match(schema, /applicationId\s+String\s+@unique/);
  assert.match(schema, /offerId\s+String\?\s+@unique/);
  assert.match(schema, /offer\s+Offer\?\s+@relation\(fields: \[offerId\], references: \[id\], onDelete: Restrict, onUpdate: Restrict\)/);
  assert.match(schema, /supersedesOffer\s+Offer\?\s+@relation\("OfferSupersession"[^\n]*onDelete: Restrict/);
  assert.match(migration, /Staff_offerId_fkey.*ON DELETE RESTRICT/s);
});

test("session and referee bearer metadata are revocable and plaintext referee token is removed", () => {
  assert.match(schema, /model PortalSession[\s\S]*tokenDigest\s+String\s+@unique[\s\S]*revokedAt\s+DateTime\?/);
  assert.match(schema, /model ReferenceRequest[\s\S]*tokenDigest\s+String\s+@unique[\s\S]*tokenJti\s+String\s+@unique[\s\S]*tokenConsumedAt\s+DateTime\?/);
  const referenceBlock = schema.match(/model ReferenceRequest \{[\s\S]*?\n\}/)?.[0] || "";
  assert.doesNotMatch(referenceBlock, /\n\s*token\s+String/);
  assert.match(migration, /DROP COLUMN token/);
});


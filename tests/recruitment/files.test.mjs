import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

test("CV signatures, private storage, traversal and cleanup controls", async () => {
  const storage = await import("../../lib/private-storage.ts");
  assert.equal(storage.inspectCv(Buffer.from("not a pdf")), null);
  const pdf = Buffer.from("%PDF-1.7\nbody\n%%EOF");
  assert.equal(storage.inspectCv(pdf)?.extension, ".pdf");
  assert.equal(storage.inspectCv(Buffer.from("PK\x03\x04[Content_Types].xml word/document.xml vbaProject.bin")), null);
  assert.equal(storage.safeDownloadName("../../candidate.exe", ".pdf"), "candidate.pdf");

  const objects = new Map();
  let deleted = null;
  let storedMetadata = null;
  storage.setPrivateStorageAdapterForTests({
    kind: "test",
    async put(key, data, metadata) { objects.set(key, Buffer.from(data)); storedMetadata = metadata; },
    async get(key) { return objects.get(key) || null; },
    async delete(key) { deleted = key; objects.delete(key); },
  });
  const stored = await storage.storePrivateCv(new File([pdf], "../../candidate.exe", { type: "application/x-msdownload" }));
  assert.match(stored.locator, /^private:cvs\/[a-f0-9-]+\.pdf$/);
  assert.equal(stored.displayName, "candidate.pdf");
  assert.equal(storedMetadata.contentType, "application/pdf");
  assert.match(storedMetadata.checksumSha256, /^[a-f0-9]{64}$/);
  assert.ok(Number.isFinite(Date.parse(storedMetadata.uploadedAt)));
  assert.deepEqual((await storage.readPrivateCv(stored.locator))?.data, pdf);
  assert.equal(await storage.readPrivateCv("private:cvs/../../secret.pdf"), null);
  await storage.deletePrivateCv(stored.locator);
  assert.match(deleted, /^[a-f0-9-]+\.pdf$/);
  assert.equal(await storage.readPrivateCv(stored.locator), null);
  storage.setPrivateStorageAdapterForTests(null);
});

test("legacy CV locators stay contained and production storage fails closed without a durable adapter", async () => {
  const storage = await import("../../lib/private-storage.ts");
  const legacyDirectory = "public/uploads/cvs";
  const legacyName = `phase1-legacy-${process.pid}.pdf`;
  const legacyPath = `${legacyDirectory}/${legacyName}`;
  const pdf = Buffer.from("%PDF-1.7\nlegacy\n%%EOF");
  await fs.mkdir(legacyDirectory, { recursive: true });
  await fs.writeFile(legacyPath, pdf);
  try {
    assert.deepEqual((await storage.readPrivateCv(`/uploads/cvs/${legacyName}`))?.data, pdf);
    assert.equal(await storage.readPrivateCv("/uploads/cvs/../secret.pdf"), null);
    assert.equal(await storage.readPrivateCv("/uploads/cvs/../../package.json"), null);
  } finally {
    await fs.unlink(legacyPath);
  }

  const previous = {
    NODE_ENV: process.env.NODE_ENV,
    NETLIFY: process.env.NETLIFY,
    PRIVATE_UPLOAD_ROOT: process.env.PRIVATE_UPLOAD_ROOT,
  };
  storage.setPrivateStorageAdapterForTests(null);
  process.env.NODE_ENV = "production";
  delete process.env.NETLIFY;
  delete process.env.PRIVATE_UPLOAD_ROOT;
  try {
    await assert.rejects(
      storage.storePrivateCv(new File([pdf], "candidate.pdf", { type: "application/pdf" })),
      (error) => error?.code === "CV_STORAGE_UNAVAILABLE",
    );
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

test("CV handler is authenticated and application failure path compensates storage", async () => {
  const download = await fs.readFile("app/api/admin/applications/[id]/cv/route.ts", "utf8");
  const application = await fs.readFile("app/api/applications/route.ts", "utf8");
  assert.match(download, /requirePortal\(req, RECRUITMENT_ROLES\)/);
  assert.match(download, /readPrivateCv\(application\.cvFilePath\)/);
  assert.doesNotMatch(download, /public\/uploads/);
  assert.match(application, /await deletePrivateCv\(pendingCvLocator\)/);
});

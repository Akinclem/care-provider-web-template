import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("every API method has exactly one enforced principal classification", () => {
  const result = spawnSync(process.execPath, ["scripts/audit-route-inventory.mjs", "--check"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /\d+ methods classified exactly once/);
});

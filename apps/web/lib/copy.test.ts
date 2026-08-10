import assert from "node:assert/strict";
import { test } from "node:test";
import { statusLabel } from "./copy";

test("statusLabel maps known statuses", () => {
  assert.equal(statusLabel("needs_manual"), "Needs manual");
  assert.equal(statusLabel("unknown"), "unknown");
});

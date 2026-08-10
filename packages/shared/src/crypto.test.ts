import assert from "node:assert/strict";
import { test } from "node:test";
import { decryptJson, decryptPii, encryptJson, encryptPii } from "./crypto.js";

test("encrypt/decrypt roundtrip", () => {
  const secret = "test-secret-key-for-unit-tests";
  const original = "Jane Q. Public";
  const encrypted = encryptPii(original, secret);
  assert.notEqual(encrypted, original);
  assert.equal(decryptPii(encrypted, secret), original);
});

test("encryptJson roundtrip", () => {
  const secret = "test-secret-key-for-unit-tests";
  const original = { firstName: "Jane", emails: ["jane@example.com"] };
  const encrypted = encryptJson(original, secret);
  assert.deepEqual(decryptJson(encrypted, secret), original);
});

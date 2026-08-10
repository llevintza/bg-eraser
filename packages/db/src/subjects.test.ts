import assert from "node:assert/strict";
import { test } from "node:test";
import { decryptSubjectPii, encryptSubjectPii } from "./subjects.js";

test("subject PII encrypt helpers", () => {
  process.env.PII_ENCRYPTION_KEY = "unit-test-encryption-key";
  const pii = {
    firstName: "Jane",
    lastName: "Public",
    emails: ["jane.q.public@example.com"],
    phones: [],
    addresses: [],
  };
  const cipher = encryptSubjectPii(pii);
  assert.notEqual(cipher, JSON.stringify(pii));
  assert.deepEqual(decryptSubjectPii(cipher), pii);
});

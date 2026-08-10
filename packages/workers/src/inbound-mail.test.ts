import assert from "node:assert/strict";
import { test } from "node:test";
import { extractCorrelation } from "./inbound-mail-processor.js";

test("extractCorrelation finds token in subject", () => {
  const token = extractCorrelation("Re: Personal data deletion — Jane [bg-abcdef123456]");
  assert.equal(token, "bg-abcdef123456");
});

test("extractCorrelation returns null when missing", () => {
  assert.equal(extractCorrelation("Hello there"), null);
});

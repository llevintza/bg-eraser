import assert from "node:assert/strict";
import { test } from "node:test";
import { buildRemovalEmail } from "./email-adapter.js";
import { buildFormPlan } from "./form-adapter.js";
import { getBroker, getEnabledBrokers, loadBrokerCatalog } from "./load.js";
import { renderTemplate } from "./templates.js";

const sampleSubject = {
  firstName: "Jane",
  lastName: "Public",
  middleName: "Q",
  emails: ["jane.q.public@example.com"],
  phones: ["+1-555-0100"],
  addresses: [
    {
      line1: "123 Example St",
      city: "Springfield",
      region: "IL",
      postalCode: "62701",
      country: "US",
    },
  ],
};

test("catalog loads at least 10 brokers", () => {
  const brokers = loadBrokerCatalog();
  assert.ok(brokers.length >= 10);
});

test("all broker slugs are unique", () => {
  const brokers = loadBrokerCatalog();
  const slugs = brokers.map((b) => b.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("enabled brokers include email and form methods", () => {
  const enabled = getEnabledBrokers();
  assert.ok(enabled.some((b) => b.method === "email"));
  assert.ok(enabled.some((b) => b.method === "form"));
});

test("template rendering", () => {
  const out = renderTemplate("Hello {{subject.firstName}} {{subject.lastName}}", sampleSubject);
  assert.equal(out, "Hello Jane Public");
});

test("email adapter builds message", () => {
  const broker = getBroker("acxiom");
  assert.ok(broker);
  const email = buildRemovalEmail(broker, sampleSubject, "corr-123");
  assert.equal(email.to, "consumerprivacy@acxiom.com");
  assert.match(email.subject, /corr-123/);
  assert.match(email.body, /Jane Q Public/);
});

test("form adapter marks manual brokers", () => {
  const broker = getBroker("radaris");
  assert.ok(broker);
  const plan = buildFormPlan(broker, sampleSubject);
  assert.equal(plan.needsManual, true);
});

test("form adapter resolves field tokens", () => {
  const broker = getBroker("spokeo");
  assert.ok(broker);
  const plan = buildFormPlan(broker, sampleSubject);
  const fill = plan.steps.find((s) => s.action === "fill" && s.value.includes("Jane"));
  assert.ok(fill);
});

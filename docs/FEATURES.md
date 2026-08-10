# Features

Feature inventory for BG Eraser. Each feature has a **status** and **evaluation** criteria so delivery can be judged, not just claimed.

## Status legend

| Status | Meaning |
|--------|---------|
| `shipped` | Available in `main`, covered by automated tests and/or a recorded manual eval |
| `partial` | Code exists; missing production wiring, coverage, or evaluation |
| `planned` | On the roadmap; not started or only stubbed |
| `wontfix` | Explicitly out of scope for the foreseeable roadmap |

Update this file when status changes. Link PRs in the Notes column when helpful.

---

## 1. Identity, access, and profiles

| ID | Feature | Status | Evaluation criteria | Notes |
|----|---------|--------|---------------------|-------|
| F1.1 | Invite-only magic-link login | `partial` | Allowed email can sign in; non-allowed denied; works with SES or mock log | Auth.js + `AUTH_ALLOWED_EMAILS` |
| F1.2 | Multi-subject household profiles | `partial` | Operator can create ≥2 subjects under one user; list/detail work | UI + Prisma models |
| F1.3 | Authorization acknowledgment | `partial` | Subject cannot be created without ack; text stored with timestamp | Not legal review |
| F1.4 | PII encrypted at rest | `partial` | Ciphertext ≠ plaintext in DB; decrypt roundtrip unit tests pass | App-level AES-GCM; KMS integration planned |
| F1.5 | Role separation (operator vs member) | `planned` | Distinct permissions for deploy/ops vs profile owner | — |

## 2. Broker catalog and adapters

| ID | Feature | Status | Evaluation criteria | Notes |
|----|---------|--------|---------------------|-------|
| F2.1 | Versioned YAML broker catalog | `shipped` | Schema validation + catalog unit tests in CI | 11 seeds |
| F2.2 | Email adapter (CCPA/GDPR-style template) | `partial` | Renders identity + correlation token; SES send in non-mock | Live broker reply not required for `partial`→`shipped` |
| F2.3 | Playwright form adapter | `partial` | Executes steps; stores screenshot/HTML evidence key | Selectors unverified live |
| F2.4 | `needs_manual` brokers | `shipped` | Manual brokers appear in dashboard queue with deep link | CAPTCHA-heavy seeds |
| F2.5 | Catalog size ≥ 25 enabled brokers | `planned` | Count of `enabled: true` ≥ 25 with owner sign-off | — |
| F2.6 | Catalog size ≥ 100 enabled brokers | `planned` | Same, ≥ 100 | Stretch / Phase 3+ |
| F2.7 | Broker health score (success over window) | `planned` | Per-broker success/fail rates visible in UI | Needs telemetry |

## 3. Removal engine and lifecycle

| ID | Feature | Status | Evaluation criteria | Notes |
|----|---------|--------|---------------------|-------|
| F3.1 | Enqueue all enabled brokers for a subject | `partial` | Creates `RemovalRequest` rows; mock or SQS path runs | — |
| F3.2 | Per-broker retry | `partial` | Retry resets status and re-dispatches | — |
| F3.3 | Correlation tokens in outbound mail | `shipped` | Token unique; present in subject/body | Unit coverage via catalog tests |
| F3.4 | Inbound reply matching | `partial` | Sample raw mail with token → request `completed` | Needs live SES inbound eval |
| F3.5 | Recurrence re-queue | `partial` | Due requests re-enqueued on schedule | EventBridge wired in CDK |
| F3.6 | Evidence vault (S3) | `partial` | Object written for form runs; readable by operator role | Mock logs only locally |
| F3.7 | Measured removal success rate | `planned` | Documented eval set (≥10 brokers) with pass/fail recorded | Block marketing claims until done |

## 4. Operator experience

| ID | Feature | Status | Evaluation criteria | Notes |
|----|---------|--------|---------------------|-------|
| F4.1 | Dashboard progress summary | `partial` | Counts done / manual / failed per subject | — |
| F4.2 | Needs-manual work queue | `partial` | Lists items with broker + error | — |
| F4.3 | Audit event timeline per request | `planned` | UI shows `RemovalEvent` history | Events stored; UI thin |
| F4.4 | Alerts (email/Slack) on failures | `planned` | Operator notified on repeated fail | — |

## 5. Platform and self-hosting

| ID | Feature | Status | Evaluation criteria | Notes |
|----|---------|--------|---------------------|-------|
| F5.1 | Local docker-compose Postgres | `shipped` | `docker compose up` + migrate works | — |
| F5.2 | AWS CDK full stack | `partial` | `cdk synth` succeeds; deploy guide accurate | Placeholders remain |
| F5.3 | Secrets Manager / KMS wiring | `planned` | No plaintext secrets in task defs | — |
| F5.4 | One-click / scripted bootstrap | `planned` | Documented script creates secrets + migrates | — |
| F5.5 | Public CI green on `main` | `partial` | GitHub Actions passes on public repo | Workflow at `.github/workflows/ci.yml`; promote to `shipped` after first green run + required check |
| F5.6 | Threat model + security basics | `planned` | SECURITY.md + threat model doc reviewed | — |

## 6. Explicit non-features

| ID | Item | Status | Rationale |
|----|------|--------|-----------|
| X1 | Stripe / public SaaS signup | `wontfix` | Household self-host focus |
| X2 | CAPTCHA farms | `wontfix` | Ethics, cost, fragility; use manual queue |
| X3 | Building our own people-search index | `wontfix` | Opposite of product mission |
| X4 | Legal guarantee of deletion | `wontfix` | Brokers vary; not counsel |

---

## How to promote `partial` → `shipped`

1. Meet the evaluation criteria (automated and/or recorded manual test).
2. Update this table’s Status and Notes (PR required).
3. If the feature was a roadmap milestone exit criterion, check it off in [ROADMAP.md](ROADMAP.md).
4. Refresh [PRODUCT_ASSESSMENT.md](PRODUCT_ASSESSMENT.md) if the public claim surface changed.

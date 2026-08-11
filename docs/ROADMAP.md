# Roadmap

Phased plan for Unlistd. Each phase has **deliverables**, **evaluation / exit criteria**, and a target maturity bar.

Priorities may shift; when they do, update this file in the same PR as the decision (or immediately after).

## Phase overview

```mermaid
flowchart LR
  P0[Phase0_Scaffold]
  P1[Phase1_TrustworthyMVP]
  P2[Phase2_RealRemovals]
  P3[Phase3_CoverageOps]
  P4[Phase4_HardenedSelfHost]
  P0 --> P1 --> P2 --> P3 --> P4
```

| Phase | Name | Goal |
|-------|------|------|
| 0 | Scaffold | Public repo + working local skeleton |
| 1 | Trustworthy MVP | Real local/prod-path confidence without fake claims |
| 2 | Real removals | Verified email + form opt-outs with evidence |
| 3 | Coverage & ops | Larger catalog, recurrence quality, operator UX |
| 4 | Hardened self-host | Secrets, threat model, smoother AWS bootstrap |

---

## Phase 0 — Scaffold (baseline)

**Intent:** Publish an honest open-source starting point.

### Deliverables

- [x] Monorepo (web, catalog, db, jobs, workers, infra)
- [x] Invite-only auth + encrypted subjects + dashboard
- [x] Seed broker catalog (≥10) with email/form/manual mix
- [x] Worker codepaths + CDK stacks
- [x] Living docs: VISION, FEATURES, ROADMAP, ASSESSMENT
- [x] Public GitHub repository `unlistd`
- [x] Agent-agnostic entrypoint (`AGENTS.md` + tool stubs)
- [x] CI green on `main` (`.github/workflows/ci.yml`, required `build` check)

### Exit criteria (evaluation)

| # | Criterion | How we evaluate |
|---|-----------|-----------------|
| E0.1 | Repo public and cloneable | `gh repo view` shows public; fresh clone works |
| E0.2 | CI green | GitHub Actions `CI` workflow passes on `main` |
| E0.3 | Docs hub complete | README links to `docs/`; FEATURES has statuses |
| E0.4 | Tests pass locally | `pnpm test && pnpm typecheck && pnpm build` |

**Status:** Phase 0 exit criteria met. Public repo + living docs + green CI with required `build` status on `main`. Dependabot opens grouped **minor/patch** PRs only; majors are never auto-proposed and are delivered as intentional stacked PRs, not drive-by merges.

**Platform hygiene (not a product phase):** Dependabot PRs are grouped (prisma, aws-sdk, types, lint-and-build, app-framework, and a catch-all production group) to reduce lockfile conflicts. Majors are ignored repo-wide — along with `semver-minor` for pre-1.0 packages, whose minor releases are the breaking ones — and instead surface in a weekly `dependency-majors` tracking issue. Upgrading a major means building a stack per [`skills/stacked-dependency-prs/SKILL.md`](../skills/stacked-dependency-prs/SKILL.md).

---

## Phase 1 — Trustworthy MVP

**Intent:** A household operator can run locally (and optionally on AWS) without being misled by mock success.

### Deliverables

- [ ] Distinguish mock vs real clearly in UI (banner when `MOCK_WORKERS=true`)
- [ ] Wire app secrets from Secrets Manager in CDK (no placeholder env in prod path)
- [ ] End-to-end local guide using docker-compose + one happy-path walkthrough
- [ ] Event timeline UI for `RemovalEvent`
- [ ] Update PRODUCT_ASSESSMENT after first external contributor can follow docs

### Exit criteria

| # | Criterion | How we evaluate |
|---|-----------|-----------------|
| E1.1 | Walkthrough | New operator completes docs walkthrough in under 60 minutes on a clean machine |
| E1.2 | Mock honesty | UI never implies broker confirmation when mock mode is on |
| E1.3 | Secrets | Production task definitions reference Secrets Manager for DB/auth/PII key |
| E1.4 | Feature statuses | F1.1–F1.4, F4.1–F4.3 moved to `shipped` or explicitly deferred with reason |

---

## Phase 2 — Real removals

**Intent:** Prove automation against live brokers on a small, measured set.

### Deliverables

- [ ] SES production (or dedicated sandbox domain) for outbound + inbound
- [ ] Eval set of ≥10 brokers (mix email/form); record results in `docs/evals/`
- [ ] Fix or mark `needs_manual` based on eval outcomes
- [ ] Evidence review path (download/presign screenshot/HTML)
- [ ] Correlation-token inbound matching verified with a real reply fixture + one live test

### Exit criteria

| # | Criterion | How we evaluate |
|---|-----------|-----------------|
| E2.1 | Eval published | `docs/evals/YYYY-MM-DD.md` with pass/fail per broker |
| E2.2 | Email path | ≥3 email brokers: send accepted by SES; ≥1 reply matched *or* manual confirm documented |
| E2.3 | Form path | ≥3 form brokers: evidence artifact stored; success detector validated or demoted to manual |
| E2.4 | No vanity metrics | README still does not claim unverified success rates |

---

## Phase 3 — Coverage and operations

**Intent:** Grow useful coverage and keep listings from quietly returning.

### Deliverables

- [ ] ≥25 enabled brokers (F2.5)
- [ ] Recurrence job verified in deployed account (dry-run + one forced due row)
- [ ] Per-broker health indicators (F2.7) from stored events
- [ ] Operator alerts on repeated failure (F4.4)
- [ ] Contributor playbook for adding brokers with a required smoke checklist

### Exit criteria

| # | Criterion | How we evaluate |
|---|-----------|-----------------|
| E3.1 | Catalog count | `enabled: true` ≥ 25; CI catalog tests pass |
| E3.2 | Recurrence | CloudWatch/log proof of re-queue in staging/prod |
| E3.3 | Ops signal | Failure alert received in a forced-fault test |
| E3.4 | Assessment refresh | PRODUCT_ASSESSMENT rewritten for Phase 3 reality |

---

## Phase 4 — Hardened self-host

**Intent:** Safer default AWS footprint for non-expert operators.

### Deliverables

- [ ] Threat model document (`docs/THREAT_MODEL.md`)
- [ ] KMS CMK for PII data keys (or envelope encryption upgrade)
- [ ] Bootstrap script: secrets, migrate, smoke health check
- [ ] Optional private ALB / IP allowlist guidance
- [ ] Backup/restore notes for Aurora + evidence bucket

### Exit criteria

| # | Criterion | How we evaluate |
|---|-----------|-----------------|
| E4.1 | Threat model | Reviewed checklist mapped to controls in ARCHITECTURE/SECURITY |
| E4.2 | Bootstrap | Clean AWS account reaches healthy `/api/health` via scripted steps |
| E4.3 | Restore drill | Documented restore tested once; notes updated |

---

## Near-term priority (next 2–4 weeks)

1. Start Phase 1: mock banner + secrets wiring + event timeline.
2. Schedule first Phase 2 eval session (small broker set, fake PII only).
3. Treat major dependency upgrades (Prisma 7, Next 16, TS 7, Zod 4) as intentional stacked PRs—Dependabot no longer opens majors at all; pick them up from the weekly `dependency-majors` tracking issue and merge only after CI is green on each layer, with upgrade notes.

## Doc revisions

| Date | Change |
|------|--------|
| 2026-08-10 | Initial roadmap created with Phases 0–4 and evaluation gates. |
| 2026-08-10 | Public repo published; CI temporarily mirrored under `docs/examples/` pending `workflow` token scope. |
| 2026-08-10 | CI restored under `.github/workflows/`; Dependabot grouped; `AGENTS.md` added. |

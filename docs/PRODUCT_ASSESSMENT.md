# Product assessment (current baseline)

**Date:** 2026-08-10  
**Repo state:** MVP scaffold implemented locally; first public GitHub publication.

This document is the candid baseline. Update it when a roadmap phase completes or when claims in the README would otherwise become misleading.

## Executive summary

Unlistd already has an **end-to-end skeleton**: encrypted profiles, dashboard, broker catalog, email/form worker codepaths, recurrence + inbound mail handlers, and AWS CDK stacks.

It is **not** yet a battle-tested Incogni replacement. Most “full product” paths are implemented as code and local/mock flows; live broker success, production AWS hardening, and measured coverage are still ahead.

Treat this repo as **Phase 0 complete → Phase 1 in progress**.

## What is genuinely in place

| Area | Assessment |
|------|------------|
| Monorepo + CI scaffolding | Solid (`pnpm`/`turbo`, typecheck/test/build, Dependabot) |
| Invite-only auth (magic link) | Implemented; mock mode logs links |
| Encrypted subject PII | AES-GCM helpers + Prisma storage model |
| Dashboard UX | Profiles, enqueue/retry, needs-manual list |
| Broker catalog | 11 seed brokers; schema + unit tests |
| Email removal path | SES send worker + templates + audit events |
| Form removal path | Playwright runner + evidence upload design |
| Recurrence / inbound mail | Handlers exist; need live SES/EventBridge validation |
| AWS CDK | Stacks exist; secrets/URLs still placeholders post-deploy |
| Docs (pre-roadmap) | Deploy + add-broker guides only |

## Gaps and risks

1. **Unverified live opt-outs** — form selectors are best-effort; many sites will break or require CAPTCHA (`needs_manual`).
2. **Tiny catalog vs. market** — commercial tools cite 400+ brokers; we ship ~11 seeds.
3. **CDK is a blueprint** — DATABASE_URL / AUTH / PII keys are not fully wired from Secrets Manager in task defs; operator must finish hardening.
4. **No measured success rate** — we must not advertise removal percentages until we run evaluations.
5. **Local mock ≠ production workers** — `MOCK_WORKERS=true` marks jobs submitted without SES/Playwright.
6. **Legal/compliance packaging** — authorization text exists; no counsel review, no jurisdiction-specific flows.
7. **Observability** — CloudWatch only; no operator alerting or SLO dashboards yet.
8. **Security review** — encryption and invite-only auth are starting points, not a completed threat model.

## Positioning for the public repo

Recommended public framing:

> Self-hosted toolkit to manage household PII removal requests to data brokers. Early MVP: working local app + AWS IaC. Broker automation and coverage are iterating in the open—see FEATURES and ROADMAP for what is shipped vs. planned.

Avoid framing as:

> “Incogni clone that already removes you from hundreds of brokers automatically.”

## Baseline evaluation checklist

Use this once after first public push / first AWS deploy attempt:

- [ ] Fresh clone: `pnpm install` + tests pass on CI
- [ ] Local: create profile, start removals in mock mode, statuses update
- [ ] Catalog tests: ≥10 brokers load; email + form methods present
- [ ] Docs: VISION / FEATURES / ROADMAP linked from README
- [ ] (Optional) CDK synth succeeds in a configured AWS account
- [ ] (Optional) One real email opt-out in SES sandbox/production with evidence in `RemovalEvent`

Record results as a short note under **Assessment history** below.

## Assessment history

| Date | Note |
|------|------|
| 2026-08-10 | Initial assessment at public-repo creation. Phase 0 scaffold complete; live evaluation pending. |
| 2026-08-10 | Published https://github.com/llevintza/unlistd (public). CI workflow enablement blocked on GitHub OAuth `workflow` scope; workflow text lives in `docs/examples/github-ci.yml`. |
| 2026-08-10 | Restored `.github/workflows/ci.yml`, grouped Dependabot, added `AGENTS.md`. Await first green Actions run to close Phase 0 E0.2. |
| 2026-08-10 | Phase 0 complete: CI green on `main`, required status check `build`, agent docs live. |
| 2026-08-10 | Renamed product and repository from BG Eraser to **Unlistd** (product name + trademark). Workspace scope is now `@unlistd/*`; CDK stacks are `Unlistd*`; local Postgres role/database is `unlistd`. The PII key-derivation salt is intentionally unchanged — see `packages/shared/src/crypto.ts`. |

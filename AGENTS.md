# Agent instructions (canonical)

This file is the **single source of truth** for AI coding agents working in this repository (Cursor, Claude Code, Gemini, Muse, Codex, and others). Tool-specific stubs (`CLAUDE.md`, `.cursor/rules/`, `GEMINI.md`) only point here—do not duplicate policy elsewhere.

## What this project is

**BG Eraser** (*background check & PII eraser*) is a self-hosted, open-source toolkit for household data-broker / people-search removal requests, run in the operator’s own AWS account.

Living product docs: [docs/README.md](docs/README.md).

## Before you change code

1. Read [docs/VISION.md](docs/VISION.md) (goals / non-goals) and the relevant rows in [docs/FEATURES.md](docs/FEATURES.md).
2. Check [docs/ROADMAP.md](docs/ROADMAP.md) so work maps to a phase and its exit criteria.
3. Prefer small PRs; do not merge blind major dependency bumps without CI green and intentional upgrade notes.

## Mandatory living-docs policy

Documentation is part of the product. **Update docs in the same change** when behavior, maturity, or scope shifts:

| If you change… | Also update… |
|----------------|--------------|
| User-visible behavior or feature readiness | [docs/FEATURES.md](docs/FEATURES.md) status/notes |
| Phase goals, sequencing, or exit criteria | [docs/ROADMAP.md](docs/ROADMAP.md) |
| Public claims / what works today | [docs/PRODUCT_ASSESSMENT.md](docs/PRODUCT_ASSESSMENT.md) |
| System boundaries or deploy topology | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and/or [docs/DEPLOY.md](docs/DEPLOY.md) |
| Broker YAML shape or adapter contract | [docs/ADDING_BROKERS.md](docs/ADDING_BROKERS.md) + catalog tests |
| Security posture | [SECURITY.md](SECURITY.md) (and `docs/THREAT_MODEL.md` when it exists) |
| How humans/agents should contribute | This file **and** [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) |

**Do not** claim broker coverage counts, removal success rates, or legal guarantees that have not been measured and recorded under [docs/evals/](docs/evals/).

## Safety rules

- Never commit secrets, `.env`, cloud credentials, or **real PII**. Use obvious fixtures (`Jane Q. Public`).
- Distinguish `MOCK_WORKERS=true` (dev) from real SES/Playwright paths; do not present mock success as broker confirmation.
- CAPTCHA farms / residential proxy networks are `wontfix`.
- This software is not legal advice; keep authorization copy honest.

## Verify before finishing

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

CI must be green on the PR (`build` job in `.github/workflows/ci.yml`).

## Pull requests

- Include doc updates when FEATURES/ROADMAP/ASSESSMENT status changes.
- Dependabot majors (Prisma 7, Next 16, TypeScript 7, Zod 4, etc.) need intentional upgrade PRs—not drive-by merges.
- Prefer grouped Dependabot PRs; see `.github/dependabot.yml`.

## Tooling note

If your harness looks for `CLAUDE.md`, `GEMINI.md`, or Cursor rules, load **this file** first and follow it.

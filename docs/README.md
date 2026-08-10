# BG Eraser documentation

Living product documentation for **BG Eraser** (*background check & PII eraser*): a self-hosted platform that finds and removes personal information from data brokers and people-search sites.

These docs are part of the product. They should change when behavior, scope, or priorities change—not only when code lands.

## Start here

| Doc | Purpose |
|-----|---------|
| [VISION.md](VISION.md) | Problem, users, and non-goals |
| [FEATURES.md](FEATURES.md) | Feature inventory, status, and evaluation criteria |
| [ROADMAP.md](ROADMAP.md) | Phased delivery plan and exit criteria |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System design and package map |
| [PRODUCT_ASSESSMENT.md](PRODUCT_ASSESSMENT.md) | Honest snapshot of what works today vs. gaps |
| [DEPLOY.md](DEPLOY.md) | AWS / self-host deploy guide |
| [ADDING_BROKERS.md](ADDING_BROKERS.md) | How to extend the broker catalog |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to change code *and* docs together |

## Agent instructions

Coding agents must load root [`AGENTS.md`](../AGENTS.md) (tool-agnostic). Shared skills live under [`skills/`](../skills/README.md). Stubs such as `CLAUDE.md`, `GEMINI.md`, and `.cursor/*` only redirect to those canonical files—do not fork policy per tool.

## Doc rules

1. **Status is explicit** — features use `shipped` / `partial` / `planned` / `wontfix` (see FEATURES.md).
2. **Evaluation is required** — every roadmap milestone names how we will know it succeeded.
3. **Docs land with the change** — PRs that change product behavior update the relevant doc in the same PR.
4. **No marketing drift** — do not claim broker coverage, success rates, or legal guarantees we have not measured.
5. **Public-safe** — never commit secrets, real PII, or private AWS account details.

## Changelog for docs

Significant doc-only updates should be noted in [ROADMAP.md](ROADMAP.md) under “Doc revisions” or in the PR description with `docs:` commits.

# Agent instructions (canonical)

This file is the **single source of truth** for AI coding agents working in this repository (Cursor, Claude Code, Gemini, Copilot, Muse, Codex, and others). Tool-specific hooks (`CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.claude/skills/`, `.cursor/`) exist only so each harness auto-loads this file and the shared skills—they import, symlink, or redirect, and never carry policy of their own.

## What this project is

**Unlistd** (*get unlisted from data brokers & people-search sites*) is a self-hosted, open-source toolkit for household data-broker / people-search removal requests, run in the operator’s own AWS account.

Living product docs: [docs/README.md](docs/README.md).

## Before you change code

1. Read [docs/VISION.md](docs/VISION.md) (goals / non-goals) and the relevant rows in [docs/FEATURES.md](docs/FEATURES.md).
2. Check [docs/ROADMAP.md](docs/ROADMAP.md) so work maps to a phase and its exit criteria.
3. Prefer small PRs; do not merge blind major dependency bumps without CI green and intentional upgrade notes.

## Feature delivery process

Product features follow this path (do not land features as direct commits to `main` when an issue exists):

1. **Issue** — open or use a GitHub issue with problem, design, and acceptance criteria.
2. **Branch** — `feat/<slug>` (or `fix/` / `chore/` as appropriate) from up-to-date `main`.
3. **PR** — open a pull request to `main` that references the issue (`Closes #N` / `Fixes #N`).
4. **CI** — wait for the required `build` check to pass.
5. **Docs** — update living docs in the same PR when behavior or maturity changes (see below).
6. **Merge** — merge only after review/CI; do not bypass required checks for feature work.

Exceptions: Dependabot **minor/patch** grouped updates (still require green CI); tiny docs-only or infra chore fixes may use `docs/` / `chore/` branches without a long issue when the change is mechanical—prefer an issue for anything user-facing.

### Dependency upgrades and stacked PRs

Do **not** open multiple major dependency PRs all targeting `main` (lockfile conflicts force manual rebases after every merge).

**Follow the skill:** [`skills/stacked-dependency-prs/SKILL.md`](skills/stacked-dependency-prs/SKILL.md) (agent-agnostic). It is the source of truth; the harness hooks (`.claude/skills/` symlink, `.github/copilot-instructions.md`, `.cursor/`, and the `@` imports in `CLAUDE.md` / `GEMINI.md`) exist only so each tool actually loads it.

For multi-layer upgrades (types → framework → prisma, etc.):

1. Use GitHub **stacked pull requests** (`gh extension install github/gh-stack`).
2. Build a linear stack bottom → top (safest / prerequisite layers first), branching with `git checkout -b` (never `-B`, which discards an existing layer).
3. `gh stack submit --auto --open` so each PR targets the layer below and is not left as a draft.
4. Merge **one layer at a time** with `gh stack merge <pr-number>` — bare `gh stack merge` lands the whole stack without prompting in a non-interactive shell, and never checks CI.
5. After each merge run `gh stack rebase && gh stack push`; layers do **not** rebase themselves. Re-run `pnpm install --no-frozen-lockfile` on any layer whose lockfile is now stale.

```bash
gh stack init --base main stack/deps-types stack/deps-next   # bottom → top
gh stack submit --auto --open
gh stack merge <bottom-pr-number>   # after its `build` check is green
gh stack rebase && gh stack push    # cascade the remaining layers
```

CI covers every layer: `.github/workflows/ci.yml` runs on `stack/**` as well as `main`.

Dependabot never proposes majors at all — `.github/dependabot.yml` ignores `semver-major` repo-wide (plus `semver-minor` for pre-1.0 packages, whose minors are the breaking ones). Majors surface through the weekly [`dependency-majors`](.github/workflows/dependency-majors.yml) tracking issue and land as intentional stacks.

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
| Dependency / stacked-PR procedure | [`skills/stacked-dependency-prs/SKILL.md`](skills/stacked-dependency-prs/SKILL.md) (canonical) — then re-check this file, [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md), and [docs/ROADMAP.md](docs/ROADMAP.md) for restated claims |
| Dependabot grouping or ignore rules | [`.github/dependabot.yml`](.github/dependabot.yml) **and** the Dependabot claims in this file and [docs/ROADMAP.md](docs/ROADMAP.md) |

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

- Product features: issue → `feat/<slug>` → PR → green `build` → merge (see **Feature delivery process** above).
- Include doc updates when FEATURES/ROADMAP/ASSESSMENT status changes.
- Majors (Prisma 7, Next 16, TypeScript 7, Zod 4, etc.) need intentional **stacked** upgrade PRs—not drive-by parallel merges. See [`skills/stacked-dependency-prs/SKILL.md`](skills/stacked-dependency-prs/SKILL.md). Dependabot will not open them; watch the `dependency-majors` tracking issue instead.
- Dependabot opens only grouped **minor/patch** PRs; see `.github/dependabot.yml`.

## Tooling note

If your harness looks for `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, or Cursor rules, load **this file** first and follow it. Adding a new harness means adding a hook at the path that harness actually auto-loads—not another copy of the rules.

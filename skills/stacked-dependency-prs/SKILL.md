---
name: stacked-dependency-prs
description: >-
  Delivers dependency updates as grouped, linear GitHub stacked PRs via gh stack
  instead of parallel PRs against main. Use when handling Dependabot PRs,
  npm/pnpm/yarn upgrades, lockfile conflicts after merges, major bumps (Next,
  Prisma, TypeScript, Zod), or when the user asks to stack, bundle, or rebase
  dependency PRs. Tool-agnostic: Claude Code, Cursor, Gemini, Muse, Codex, etc.
---

# Stacked dependency PRs

Agent-agnostic skill. Any coding agent should follow this file (not a vendor-specific copy). Tool stubs under `.cursor/` or `CLAUDE.md` only point here.

## Hard rules

1. **Never** open or leave multiple dependency PRs that all target the default branch (`main`) and all touch the lockfile — they force manual rebases after every merge.
2. **Bundle** related upgrades into logical layers (one concern per layer).
3. **Stack** layers with GitHub stacked PRs (`gh stack`) so each PR targets the branch below it.
4. Merge **bottom-up** (or merge the top ready PR to land a contiguous lower group). After a bottom merge, remaining PRs auto-rebase.
5. Require **green CI** on each layer before merging that layer (or the stack).
6. High-impact **majors** are intentional stacks — do not merge drive-by parallel major Dependabot PRs.

## Logical layer order (bottom → top)

1. Tooling / types (`@types/*`, light config)
2. Lint/build toolchain (`esbuild`, `turbo`, `tsx`; TypeScript major only when intentional)
3. App framework (`next`, `react`, `react-dom`, auth adapters)
4. Data layer (`prisma`, `@prisma/client`)
5. Other production majors (`zod`, `nodemailer`, …)

Safer / prerequisite layers go **below** riskier majors.

## Workflow

```bash
# One-time
gh extension install github/gh-stack

git fetch origin && git checkout main && git pull --ff-only

# Build linear branches (example)
git checkout -B stack/deps-types   # apply/rebase types bump; fix lockfile
pnpm install --no-frozen-lockfile && git add -A && git commit -m "deps(types): …"

git checkout -B stack/deps-next    # apply next bump ON TOP of types
pnpm install --no-frozen-lockfile && git add -A && git commit -m "deps(next): …"

gh stack init --base main stack/deps-types stack/deps-next
gh stack submit --auto --open

# After CI green
gh stack merge   # or merge bottom PR on github.com
```

### Adopting existing Dependabot branches

1. Close or supersede parallel Dependabot PRs that all target `main`.
2. Rebase each chosen bump onto the previous stack layer (not only onto `main`).
3. Refresh the lockfile on **every** layer after rebase (`pnpm install --no-frozen-lockfile`, or npm/yarn equivalent).
4. `gh stack init` / `gh stack submit` (or `gh stack link` when history is already linear).

### Keeping stacks healthy

```bash
gh stack rebase          # cascading rebase including trunk
gh stack push
gh stack submit --auto   # refresh PR bases / stack metadata
gh stack view
```

## What not to do

- Merge Dependabot PR A, then manually rebase B, C, D against `main` in a loop.
- Stack failing major upgrades without fixing CI on each layer.
- Mix unrelated product features into a dependency stack.

## Discovery for agents

| Entry point | Role |
|-------------|------|
| `skills/stacked-dependency-prs/SKILL.md` | **Canonical** instructions (this file) |
| `AGENTS.md` | Points all agents here |
| `CLAUDE.md` / `GEMINI.md` | Thin stubs → `AGENTS.md` |
| `.cursor/skills/…` / `.cursor/rules/…` | Cursor-only discovery stubs → this file |

If a personal skill exists under `~/.cursor/skills/`, prefer **this repo path** when working inside the project.

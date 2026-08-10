---
name: stacked-dependency-prs
description: >-
  Delivers dependency updates as grouped, linear GitHub stacked PRs via gh stack
  instead of parallel PRs against main. Use when handling Dependabot PRs,
  npm/pnpm upgrades, lockfile conflicts after merges, major bumps (Next, Prisma,
  TypeScript, Zod), or when the user asks to stack, bundle, or rebase dependency PRs.
---

# Stacked dependency PRs

## Hard rules

1. **Never** open or leave multiple dependency PRs that all target `main` and all touch the lockfile — they force manual rebases after every merge.
2. **Bundle** related upgrades into logical layers (one concern per layer).
3. **Stack** layers with GitHub stacked PRs (`gh stack`) so each PR targets the branch below it.
4. Merge **bottom-up** (or merge the top ready PR to land a contiguous lower group). After a bottom merge, remaining PRs auto-rebase.
5. Require **green CI** (`build`) on each layer before merging that layer (or the stack).
6. Dependabot **majors** for high-impact packages are intentional stacks — do not merge drive-by major Dependabot PRs in parallel.

## Logical layer order (bottom → top)

Use this order unless the repo docs say otherwise:

1. Tooling / types (`@types/*`, eslint config, etc.)
2. Lint/build toolchain minors (`esbuild`, `turbo`, `tsx`; TypeScript major only when intentional)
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
3. Run `pnpm install --no-frozen-lockfile` on **every** layer after rebase — broken lockfiles are common.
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

## Repo-specific notes (bg-eraser)

- Canonical agent policy: root `AGENTS.md`.
- Dependabot: `.github/dependabot.yml` — grouped **minor/patch**; high-impact **majors ignored** for auto PRs.
- Cursor rule: `.cursor/rules/stacked-dependency-prs.mdc`.
- Example stack pattern: `#18` (types) → `#19` (Next) targeting the types branch.

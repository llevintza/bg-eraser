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

Agent-agnostic skill. Any coding agent should follow this file (not a vendor-specific copy). Per-harness hooks — the `.claude/skills/` symlink, `@` imports in `CLAUDE.md` / `GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/` stubs — exist only so each tool loads this file; see [Discovery for agents](#discovery-for-agents).

## Hard rules

1. **Never** open or leave multiple dependency PRs that all target the default branch (`main`) and all touch the lockfile — they force manual rebases after every merge.
2. **Bundle** related upgrades into logical layers (one concern per layer).
3. **Stack** layers with GitHub stacked PRs (`gh stack`) so each PR targets the branch below it.
4. Merge **bottom-up, one layer at a time**: `gh stack merge <pr-number>`. Bare `gh stack merge` lands the *entire* stack, and in a non-interactive shell — how every coding agent runs commands — it does so without prompting.
5. After each merge, run `gh stack rebase && gh stack push`. The cascade is **not** automatic: GitHub retargets the PR base, but branch contents and `pnpm-lock.yaml` are untouched.
6. Require **green CI** on each layer before merging it. CI does run on layers — `.github/workflows/ci.yml` triggers on `stack/**` as well as `main`. Note that `gh stack merge` checks only that PRs are open and non-draft; it does **not** check CI, so confirm the `build` check yourself.
7. High-impact **majors** are intentional stacks — never drive-by parallel PRs. Dependabot does not open majors at all (`.github/dependabot.yml` ignores `semver-major` repo-wide); they surface in the weekly `dependency-majors` tracking issue.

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

# Layer 1 — types.
# Use `-b`, never `-B`: -B force-resets an existing branch, so re-running this
# recipe after a conflict silently discards a partially built layer. The remote
# then goes too, because `gh stack push` (--force-with-lease) still sees a valid
# lease. To resume an existing layer use `git switch stack/deps-types`.
git checkout -b stack/deps-types
pnpm add -D @types/node@latest          # actually apply the bump — or:
                                        #   git cherry-pick <dependabot-commit>
pnpm install --no-frozen-lockfile
# Stage only dependency files. `git add -A` sweeps unrelated working-tree edits
# into a commit labelled "deps(…)" and lands them on main via the stack.
git add package.json pnpm-lock.yaml '**/package.json'
git commit -m "deps(types): bump @types/*"

# Layer 2 — next, ON TOP of types.
# Each layer must apply its own bump. With no real change `pnpm install` produces
# no diff, `git commit` exits 1 ("nothing to commit"), and the layer's PR is empty.
git checkout -b stack/deps-next
pnpm add next@latest react@latest react-dom@latest
pnpm install --no-frozen-lockfile
git add package.json pnpm-lock.yaml '**/package.json'
git commit -m "deps(next): bump next/react"

gh stack init --base main stack/deps-types stack/deps-next
gh stack submit --auto --open   # --open is required, or the PRs are created as
                                # drafts and `gh stack merge` refuses them

# Merge bottom-up, one layer per command, each with a green `build` check.
gh stack merge <bottom-pr-number>
gh stack rebase && gh stack push   # cascade the rest — this is NOT automatic
```

### Starting from the majors tracking issue

Dependabot no longer opens major PRs, so there is usually no branch to adopt. The
weekly `dependency-majors` issue (from `.github/workflows/dependency-majors.yml`)
lists each package with its current and latest version — use that as the input,
group the entries into layers per the order above, and apply each bump yourself as
shown in the Workflow block.

### Adopting existing dependency branches

When branches *do* already exist (an older Dependabot PR, or a colleague's work):

1. Close or supersede parallel PRs that all target `main`.
2. Rebase each chosen bump onto the previous stack layer (not only onto `main`).
3. Refresh the lockfile on **every** layer after rebase (`pnpm install --no-frozen-lockfile`, or npm/yarn equivalent).
4. `gh stack init` / `gh stack submit --auto --open` (or `gh stack link` when history is already linear).

### Keeping stacks healthy

```bash
gh stack rebase                 # cascading rebase including trunk
gh stack push
gh stack submit --auto --open   # refresh PR bases / stack metadata.
                                # Keep --open: without it any NEW layer is created
                                # as a draft, and `gh stack merge` then aborts the
                                # whole stack, including approved lower layers.
gh stack view
```

## What not to do

- Merge Dependabot PR A, then manually rebase B, C, D against `main` in a loop.
- Stack failing major upgrades without fixing CI on each layer.
- Mix unrelated product features into a dependency stack.
- Run bare `gh stack merge` and assume it merged only the bottom layer.
- Use `git checkout -B` for a stack branch, or `git add -A` to stage a layer.

## Discovery for agents

This file is canonical. Every entry below is a real auto-discovery hook, because a
path that no harness loads enforces nothing — a plain markdown link to this file is
never followed by any agent.

| Harness | Auto-loads | Hook in this repo |
|---------|-----------|-------------------|
| Claude Code | `CLAUDE.md` (+ `@` imports), `.claude/skills/*/SKILL.md` | `CLAUDE.md` imports `@AGENTS.md`; `.claude/skills/stacked-dependency-prs/SKILL.md` is a **symlink** to this file |
| Gemini CLI | `GEMINI.md` (+ `@` imports) | `GEMINI.md` imports `@AGENTS.md` **and** this file (Gemini has no skill discovery) |
| GitHub Copilot | `.github/copilot-instructions.md` | Pointer to `AGENTS.md` + this file |
| Codex / Amp / Jules | `AGENTS.md` | Canonical entrypoint, links here |
| Cursor | `.cursor/rules/*.mdc` (`alwaysApply`), `.cursor/skills/` | Redirect stubs → this file |

Only the symlink and the `@` imports guarantee the content is in context; the
pointer files rely on the agent following one link, so they name this file
explicitly and carry no policy of their own.

If a personal skill exists under `~/.cursor/skills/` or `~/.claude/skills/`, prefer **this repo path** when working inside the project.

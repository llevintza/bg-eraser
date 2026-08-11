# Claude Code

The canonical agent instructions are imported below, so they are always in context.
Do not maintain a separate policy in this file.

@AGENTS.md

## Skills

The stacked-dependency-PR skill is auto-registered for Claude Code at
`.claude/skills/stacked-dependency-prs/SKILL.md`, which is a **symlink** to the
canonical `skills/stacked-dependency-prs/SKILL.md`. There is one file, so the two
cannot drift. Claude Code loads it on demand for any Dependabot / lockfile /
dependency-upgrade task.

If your checkout does not support symlinks, read
[`skills/stacked-dependency-prs/SKILL.md`](skills/stacked-dependency-prs/SKILL.md)
directly before doing any dependency work.

If contribution or docs rules change, update `AGENTS.md` (and
`docs/CONTRIBUTING.md` when human-facing text changes) — never this file.

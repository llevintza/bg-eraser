# Gemini CLI / Gemini agents

The canonical agent instructions are imported below, so they are always in context.
Do not duplicate project policy in this file.

@AGENTS.md

## Dependency work

Gemini has no skill auto-discovery, so the dependency-upgrade skill is imported
directly rather than linked. Follow it for any Dependabot PR, lockfile conflict,
npm/pnpm upgrade, or major bump.

@skills/stacked-dependency-prs/SKILL.md

If contribution or docs rules change, update `AGENTS.md` (and
`docs/CONTRIBUTING.md` when human-facing text changes) — never this file.

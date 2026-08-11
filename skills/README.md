# Agent skills

Canonical, **tool-agnostic** skills for coding agents (Claude Code, Cursor, Gemini, Copilot, Muse, Codex, and others).

| Skill | Path |
|-------|------|
| Stacked dependency PRs | [stacked-dependency-prs/SKILL.md](stacked-dependency-prs/SKILL.md) |

Root [AGENTS.md](../AGENTS.md) is the project entrypoint and links these skills.

## How harnesses find these files

`skills/` is not a path any tool auto-discovers on its own, and no agent follows a
plain markdown link. So each harness gets a hook at the path it *does* load:

| Harness | Path it auto-loads | Hook |
|---------|--------------------|------|
| Claude Code | `CLAUDE.md` (+ `@` imports), `.claude/skills/*/SKILL.md` | `CLAUDE.md` imports `@AGENTS.md`; `.claude/skills/stacked-dependency-prs/SKILL.md` **symlinks** to the canonical file |
| Gemini CLI | `GEMINI.md` (+ `@` imports) | imports `@AGENTS.md` and the skill directly (Gemini has no skill discovery) |
| GitHub Copilot | `.github/copilot-instructions.md` | pointer to `AGENTS.md` + the skill |
| Codex / Amp / Jules | `AGENTS.md` | canonical entrypoint |
| Cursor | `.cursor/rules/*.mdc` (`alwaysApply`), `.cursor/skills/` | redirect stubs |

Rules for these hooks:

1. **Never duplicate policy in them.** Symlink or import where the harness supports
   it; otherwise keep the hook to a pointer that names the canonical file.
2. **Adding a harness means adding a hook**, at the path that harness actually
   auto-loads — not another copy of the rules.
3. `.claude/skills/…/SKILL.md` is a symlink, so there is exactly one file on disk
   and the two paths cannot drift. Do not replace it with a copy.

Verify a hook actually works before trusting it — e.g. for Claude Code, confirm
`stacked-dependency-prs` appears in the session's available-skills list.

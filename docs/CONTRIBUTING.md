# Contributing

Thanks for helping with BG Eraser. This project treats **documentation as a living product artifact**.

AI coding agents (any vendor) must follow the root [AGENTS.md](../AGENTS.md). Humans can use this file; keep both in sync when contribution rules change.

## Ground rules

1. Prefer small PRs with a clear FEATURES.md / ROADMAP.md impact.
2. Do not commit secrets, `.env`, or real personal data (use `Jane Q. Public` fixtures).
3. Do not claim broker removal success without an eval note under `docs/evals/`.
4. CAPTCHA bypass services and residential proxy “farms” are out of scope (`wontfix`).
5. Do not merge untested dependency majors; CI (`build`) must be green.
6. Product features: GitHub issue → `feat/<slug>` branch → PR to `main` → CI green → merge. Do not land user-facing features as direct commits to `main` when an issue exists.

## Feature delivery

1. Open (or reuse) a GitHub issue with problem, proposed design, and acceptance criteria.
2. Create a branch from `main`: `feat/<slug>`, `fix/<slug>`, or `chore/<slug>`.
3. Open a PR linking the issue (`Closes #N`).
4. Ensure the required `build` check passes; update living docs in the same PR when behavior changes.
5. Merge only after CI (and review as applicable).

Exceptions: Dependabot PRs (minor/patch groups); mechanical docs/chore fixes may skip a long-form issue.

### Stacked dependency PRs

For multi-package major upgrades, use GitHub stacked PRs (`gh stack`). Merge one layer at a time with `gh stack merge <pr-number>`, then run `gh stack rebase && gh stack push` — layers do **not** rebase themselves after a merge. Agents (any tool): follow [`skills/stacked-dependency-prs/SKILL.md`](../skills/stacked-dependency-prs/SKILL.md) and [AGENTS.md](../AGENTS.md). Do not merge parallel dependency majors that all target `main`.

Dependabot never opens major PRs (`.github/dependabot.yml` ignores `semver-major` repo-wide). Available majors are reported weekly into a `dependency-majors` tracking issue by [`.github/workflows/dependency-majors.yml`](../.github/workflows/dependency-majors.yml).

## Development setup

See the root [README.md](../README.md) quick start and [DEPLOY.md](DEPLOY.md) for AWS.

```bash
pnpm install
pnpm test
pnpm typecheck
pnpm build
```

## Changing the product

| If you change… | Also update… |
|----------------|--------------|
| User-visible behavior | `docs/FEATURES.md` status/notes |
| Phase goals or sequencing | `docs/ROADMAP.md` |
| Public claims / maturity | `docs/PRODUCT_ASSESSMENT.md` |
| System boundaries / deploy topology | `docs/ARCHITECTURE.md` and/or `docs/DEPLOY.md` |
| Broker YAML shape | `docs/ADDING_BROKERS.md` + catalog tests |
| Security posture | `SECURITY.md` and planned `docs/THREAT_MODEL.md` |
| Agent / contributor policy | `AGENTS.md` and this file |
| Dependency / stacked-PR procedure | `skills/stacked-dependency-prs/SKILL.md` (canonical), then `AGENTS.md` and this file |
| Dependabot grouping or ignore rules | `.github/dependabot.yml`, plus the Dependabot claims in `AGENTS.md`, this file, and `docs/ROADMAP.md` |

## Adding a broker

Follow [ADDING_BROKERS.md](ADDING_BROKERS.md). Include:

- catalog unit test still green
- `needsManual: true` if CAPTCHA/anti-bot is expected
- smoke notes in the PR description

## Evaluations

Phase 2+ live tests belong in `docs/evals/YYYY-MM-DD.md` using fake identities only. Link the eval from FEATURES when promoting a path to `shipped`.

## Commit style

Use concise, imperative subjects (e.g. `Add inbound mail correlation fixture`). Prefer `docs:` prefix for documentation-only changes.

## License

By contributing, you agree your contributions are licensed under the MIT License.

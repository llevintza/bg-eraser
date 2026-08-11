# Unlistd

**Get unlisted from data brokers & people-search sites** — an open-source, self-hosted toolkit that helps a household submit and track data-broker / people-search removal requests in your own AWS account.

> Early MVP. The monorepo includes a working local app, broker catalog, workers, and AWS CDK stacks. Live broker coverage and measured success rates are **not** claimed yet — see the living docs.

## Why this exists

Commercial removal services are convenient but opaque. Unlistd keeps profiles, keys, and audit trails under your control, with automation where it is reliable and an explicit **needs manual** path where sites fight bots.

## Documentation (living)

Start with the docs hub — these files evolve with the product:

| Doc | What it answers |
|-----|-----------------|
| [AGENTS.md](AGENTS.md) | **Canonical instructions for AI coding agents** (any tool) |
| [skills/](skills/README.md) | Shared agent skills + which path each harness auto-loads |
| [docs/README.md](docs/README.md) | Doc map and rules |
| [docs/VISION.md](docs/VISION.md) | Problem, users, non-goals |
| [docs/FEATURES.md](docs/FEATURES.md) | Feature list + **evaluation criteria** + status |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Phased delivery and exit gates |
| [docs/PRODUCT_ASSESSMENT.md](docs/PRODUCT_ASSESSMENT.md) | Honest “what works today” snapshot |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design |
| [docs/DEPLOY.md](docs/DEPLOY.md) | AWS deploy |
| [docs/ADDING_BROKERS.md](docs/ADDING_BROKERS.md) | Extend the catalog |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | How to change code **and** docs |
| [docs/evals/](docs/evals/) | Recorded live removal evaluations |

## Current maturity (Phase 0)

| Area | State |
|------|--------|
| Local dashboard + encrypted profiles | Usable (mock workers supported) |
| Broker catalog | 11 seed brokers (email / form / manual) |
| Email + Playwright workers | Implemented; needs live evaluation |
| AWS CDK | Synth-able blueprint; secrets hardening on roadmap |
| Measured removal success | Not yet — Phase 2 |

Details: [docs/PRODUCT_ASSESSMENT.md](docs/PRODUCT_ASSESSMENT.md) · plan: [docs/ROADMAP.md](docs/ROADMAP.md)

## Monorepo layout

| Path | Purpose |
|------|---------|
| `apps/web` | Next.js dashboard + Auth.js |
| `packages/broker-catalog` | Broker YAML + adapters |
| `packages/db` | Prisma schema + helpers |
| `packages/jobs` | SQS enqueue helper (no Playwright) |
| `packages/shared` | Shared types + crypto |
| `packages/workers` | Email / form / recurrence / inbound handlers |
| `infra` | AWS CDK stacks |
| `docs/` | Living product documentation |

## Quick start (local)

```bash
pnpm install
cp .env.example .env
# set AUTH_SECRET, PII_ENCRYPTION_KEY, AUTH_ALLOWED_EMAILS, DATABASE_URL

docker compose up -d

pnpm db:generate
pnpm --filter @unlistd/db exec prisma migrate deploy
pnpm --filter @unlistd/shared build
pnpm --filter @unlistd/broker-catalog build
pnpm --filter @unlistd/db build
pnpm --filter @unlistd/jobs build
pnpm --filter @unlistd/workers build
pnpm --filter @unlistd/web dev
```

With `MOCK_WORKERS=true`, removal jobs are marked submitted inline (no SES/Playwright) and magic links print to the server log. The UI path is for development — do not treat mock statuses as broker confirmation.

## Disclaimer

This software is **not legal advice**. You are responsible for authority to request removals, compliance with applicable law, and verifying outcomes. Brokers change their flows; automation will fail sometimes.

## License

MIT — see [LICENSE](LICENSE).

## Trademark

**Unlistd** is the product name and trademark of the Unlistd project maintainers. The MIT license covers the source code; it does **not** grant permission to use the Unlistd name or logo.

You may state that your project is built on or compatible with Unlistd. You may not use the name in a way that implies endorsement, or as the name of a fork or hosted service, without written permission.

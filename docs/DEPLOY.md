# Deploy Unlistd to AWS

This guide deploys the CDK stacks in `infra/` to a personal AWS account (`us-east-1` by default).

For product context, maturity, and what is *not* claimed yet, read [PRODUCT_ASSESSMENT.md](PRODUCT_ASSESSMENT.md) and [ROADMAP.md](ROADMAP.md) first.

## Prerequisites

- Node 20+, pnpm 9+
- AWS CLI configured (`aws sts get-caller-identity` works)
- AWS CDK CLI (`pnpm --filter @unlistd/infra exec cdk --version` or global `npm i -g aws-cdk`)
- A domain you control for SES (recommended) and optional Route53 / ACM for HTTPS

## Stacks

| Stack | Resources |
|-------|-----------|
| `UnlistdNetwork` | VPC (public / private / isolated) |
| `UnlistdData` | Aurora Postgres Serverless v2, evidence S3 bucket, secrets |
| `UnlistdMail` | Inbound mail S3 bucket; SES identity + receipt rules when `domainName` is set |
| `UnlistdWorkers` | SQS queues, email/recurrence/inbound Lambdas, Fargate Playwright task + dispatcher |
| `UnlistdApp` | ALB + Fargate Next.js service |

> **Renamed from BG Eraser.** Stacks were previously `BgEraser*`. CloudFormation identifies stacks by name, so a `cdk deploy --all` after the rename creates a **new** set of stacks rather than updating the old ones. If you deployed under the old names, either keep using them (override the ids in `infra/bin/app.ts`) or migrate deliberately: snapshot the Aurora cluster, deploy the `Unlistd*` stacks, restore data, then destroy the `BgEraser*` stacks. The Aurora `databaseName` and the app secret name (`unlistd/app`) changed too — both force resource replacement.

## Bootstrap and deploy

```bash
pnpm install
pnpm --filter @unlistd/shared build
pnpm --filter @unlistd/broker-catalog build
pnpm --filter @unlistd/db build
pnpm --filter @unlistd/workers build

cd infra
pnpm exec cdk bootstrap
pnpm exec cdk deploy --all -c domainName=your.domain.example
```

Omit `-c domainName=...` for a first synth/deploy that skips SES domain wiring; set `SES_FROM_EMAIL` later after verifying an identity in the SES console.

## Post-deploy configuration

1. **Database URL** — Build a Postgres URL from the `UnlistdData` secret (host from Aurora writer endpoint, credentials from Secrets Manager). Run migrations from a host that can reach the VPC (bastion, ECS one-off, or temporary public access for bootstrap only):

   ```bash
   DATABASE_URL="postgresql://..." pnpm --filter @unlistd/db exec prisma migrate deploy
   ```

2. **App secrets** — In Secrets Manager / task environment set:
   - `AUTH_SECRET` (long random)
   - `PII_ENCRYPTION_KEY` (`openssl rand -base64 32`)
   - `AUTH_ALLOWED_EMAILS` (comma-separated invite list)
   - `AUTH_URL` (https URL of the ALB or custom domain)
   - `DATABASE_URL`
   - `SES_FROM_EMAIL`

3. **SES** — Move out of sandbox; verify domain SPF/DKIM; point MX for inbound if using receipt rules.

4. **DNS / TLS** — Point a hostname at the ALB; attach an ACM certificate to the HTTPS listener (extend `AppStack` or configure in console).

5. **Smoke test** — Open `/api/health`, sign in with an allowed email, create a profile with fake PII, run removals with a small broker subset.

## Costs (ballpark)

Aurora Serverless v2, NAT Gateway, Fargate, and SES will incur ongoing charges even at low traffic. For a household tool, expect tens of dollars per month depending on region and idle capacity; tear down stacks when unused.

## Tear down

```bash
cd infra
pnpm exec cdk destroy --all
```

Evidence buckets default to `RETAIN` — empty and delete manually if desired.

## Security notes

- Never commit `.env` or real PII.
- Keep the ALB private (VPN / IP allowlist) if you do not need public access.
- Rotate `PII_ENCRYPTION_KEY` only with a re-encryption migration plan.

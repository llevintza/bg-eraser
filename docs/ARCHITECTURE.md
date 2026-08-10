# Architecture

High-level design for BG Eraser. Update when component boundaries or deploy topology change.

## Context

BG Eraser is a **self-hosted** removal request platform:

- Web app for household profiles and status
- Job workers for email and browser form submissions
- Curated broker catalog as data, not hard-coded one-offs
- AWS account owned by the operator

## Runtime diagram

```mermaid
flowchart LR
  subgraph app [App]
    Web[Nextjs_dashboard]
  end
  subgraph data [Data]
    DB[(Aurora_Postgres)]
    Secrets[Secrets_Manager]
    Evidence[S3_evidence]
  end
  subgraph jobs [Jobs]
    EmailQ[SQS_email]
    FormQ[SQS_form]
    EmailW[Lambda_email]
    FormD[Lambda_dispatch]
    FormW[Fargate_Playwright]
    Sched[EventBridge_daily]
    Inbound[Lambda_inbound_mail]
  end
  subgraph external [External]
    Brokers[Data_brokers]
    SES[SES]
  end
  Web --> DB
  Web --> Secrets
  Web --> EmailQ
  Web --> FormQ
  Sched --> EmailQ
  Sched --> FormQ
  EmailQ --> EmailW
  FormQ --> FormD
  FormD --> FormW
  EmailW --> SES
  SES --> Brokers
  FormW --> Brokers
  FormW --> Evidence
  SES --> Evidence
  Inbound --> DB
```

## Package map

| Package / app | Responsibility |
|---------------|----------------|
| `apps/web` | UI, Auth.js, server actions, mock-aware dispatch |
| `packages/broker-catalog` | YAML brokers, Zod schema, email/form plan builders |
| `packages/db` | Prisma schema, subject encryption helpers, removal helpers |
| `packages/jobs` | SQS enqueue (kept free of Playwright for Next bundling) |
| `packages/shared` | Shared types + crypto primitives |
| `packages/workers` | Lambda/Fargate handlers: email, form, recurrence, inbound |
| `infra` | AWS CDK: network, data, mail, workers, app |

## Core domain objects

- **User** — authenticated operator/member (invite-only email)
- **Subject** — person whose PII is processed (encrypted blob)
- **RemovalRequest** — subject × broker lifecycle + correlation token
- **RemovalEvent** — append-only audit trail
- **Broker definition** — catalog YAML (method, steps, cadence)

## Trust and safety boundaries

1. PII is encrypted before DB write (`PII_ENCRYPTION_KEY`).
2. Public repo must never contain real PII or cloud secrets.
3. Automation failures become `failed` or `needs_manual` with evidence when possible.
4. Legal templates are helpers only — see VISION non-goals.

## Environments

| Env | Purpose |
|-----|---------|
| Local | docker-compose Postgres, `MOCK_WORKERS=true` |
| AWS personal | Full CDK stacks; real SES/SQS/Fargate |

## Related docs

- [DEPLOY.md](DEPLOY.md) — how to run on AWS
- [ADDING_BROKERS.md](ADDING_BROKERS.md) — catalog extension
- [FEATURES.md](FEATURES.md) — capability status
- [ROADMAP.md](ROADMAP.md) — hardening and coverage phases

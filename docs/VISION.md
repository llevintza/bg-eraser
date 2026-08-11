# Vision

## What Unlistd is

**Unlistd** (*get unlisted from data brokers & people-search sites*) is an open-source, self-hosted system that helps a small trusted group (you and family/friends) reduce exposure of personal information on data-broker and people-search sites.

It runs in **your** AWS account. You own the data, the keys, and the removal trail.

It is inspired by commercial services such as Incogni, but optimized for:

- personal / household use (not a billed multi-tenant SaaS)
- transparency (public repo, inspectable broker adapters)
- operator control (manual fallback when automation fails)

## Problem

Data brokers and people-search sites aggregate names, addresses, phones, relatives, and other identifiers used in background-check-style lookups. Listings reappear after opt-outs. Doing this by hand across dozens of sites does not scale for a household.

## Users

| Persona | Need |
|---------|------|
| **Operator** | Deploys and maintains the AWS stack; reviews failed/manual removals |
| **Household member** | Has a profile; authorizes removals; sees status |
| **Contributor** | Adds brokers, fixes adapters, improves docs |

## Product principles

1. **Self-hosted by default** — no vendor lock-in of PII to a third-party removal SaaS.
2. **Least surprise** — statuses and evidence must be auditable.
3. **Automation with humility** — CAPTCHA and brittle UIs become `needs_manual`, not silent failures sold as success.
4. **Legal honesty** — we provide request templates and tooling, not legal advice or guaranteed deletions.
5. **Docs as product** — roadmap and feature evaluation live in-repo and stay current.

## Non-goals (for now)

- Public signup, billing, or white-label SaaS
- Guaranteed removal rates or SLA against brokers
- CAPTCHA-solving farms / residential proxy networks
- Scraping broker databases to build a competing people-search index
- Mobile apps

## Success (north star)

A household can:

1. store encrypted profiles for a few trusted people,
2. submit and re-submit opt-out / deletion requests across a growing curated broker list,
3. see clear status (including what needs a human),
4. redeploy from this public repo with documented AWS steps,

…and we can **evaluate** each of those claims with the criteria in [FEATURES.md](FEATURES.md) and [ROADMAP.md](ROADMAP.md).

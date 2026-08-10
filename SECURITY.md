# Security Policy

## Supported versions

This project is provided as-is for self-hosting. Use the latest `main` branch.

## Reporting a vulnerability

Please open a private security advisory on GitHub or email the repository owner. Do not file public issues that include exploit details for unpatched flaws.

## Operator responsibilities

- Restrict `AUTH_ALLOWED_EMAILS` to trusted addresses.
- Protect `PII_ENCRYPTION_KEY`, database credentials, and AWS keys.
- Do not commit secrets or real PII to the public repository.
- Keep dependencies updated (Dependabot is configured).

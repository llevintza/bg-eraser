# Adding brokers

Brokers live as YAML files in [`packages/broker-catalog/brokers`](../packages/broker-catalog/brokers).

## Schema

Required fields:

- `slug` — lowercase kebab-case unique id
- `name` — display name
- `method` — `email` or `form`
- `enabled` — `true`/`false`
- `recurrenceDays` — days before re-queue (people-search often 60; private brokers 90)

Optional / method-specific:

- `privacyEmail` — required for `email`
- `optOutUrl` — deep link for operators / form start URL
- `formSteps` — Playwright plan for `form` brokers
- `success` — detector (`text_includes`, `url_includes`, `selector_exists`)
- `needsManual` — skip automation; show in dashboard queue
- `notes`, `jurisdictionHints`, `privacyPolicyUrl`, `category`

## Email broker example

```yaml
slug: example-broker
name: Example Broker
category: data_broker
method: email
enabled: true
privacyEmail: privacy@example.com
optOutUrl: https://example.com/privacy
recurrenceDays: 90
jurisdictionHints:
  - CCPA
```

## Form broker example

```yaml
slug: example-search
name: Example Search
category: people_search
method: form
enabled: true
optOutUrl: https://example.com/optout
formSteps:
  - action: goto
    url: https://example.com/optout
  - action: fill
    selector: 'input[name="email"]'
    value: "{{subject.email}}"
  - action: fill
    selector: 'input[name="first_name"]'
    value: "{{subject.firstName}}"
  - action: fill
    selector: 'input[name="last_name"]'
    value: "{{subject.lastName}}"
  - action: click
    selector: 'button[type="submit"]'
success:
  type: text_includes
  value: "request received"
recurrenceDays: 60
```

## Template tokens

Use `{{subject.*}}` in field values and goto URLs:

- `subject.firstName`, `subject.lastName`, `subject.middleName`, `subject.fullName`
- `subject.email`, `subject.phone`, `subject.dateOfBirth`
- `subject.address.line1`, `line2`, `city`, `region`, `postalCode`, `country`, `full`

## CAPTCHA / fragile sites

Set `needsManual: true` and leave `formSteps: []`. The UI will list the broker with `optOutUrl` for human completion.

## Validate

```bash
pnpm --filter @bg-eraser/broker-catalog test
```

Do not commit real personal data or credentials in catalog files.

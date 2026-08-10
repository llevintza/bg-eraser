# Examples

Historical notes and operator snippets.

## CI workflow

The authoritative workflow is [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml).

If you cannot push workflow files (GitHub OAuth missing `workflow` scope), run:

```bash
gh auth refresh -h github.com -s repo,workflow
```

Then ensure `.github/workflows/ci.yml` is on `main` and the **build** check is required for the branch.

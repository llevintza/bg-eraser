# Enabling GitHub Actions CI

The CI workflow definition is checked in at [`github-ci.yml`](github-ci.yml).

Pushing files under `.github/workflows/` requires a GitHub token with the **`workflow`** scope. The initial publish used a token without that scope, so the workflow was mirrored here first.

## Enable on `main`

```bash
# Grant scope (device login in the browser)
gh auth refresh -h github.com -s repo,workflow

# Restore workflow path and push
mkdir -p .github/workflows
cp docs/examples/github-ci.yml .github/workflows/ci.yml
git add .github/workflows/ci.yml
git commit -m "Enable GitHub Actions CI workflow"
git push
```

Then confirm the **CI** workflow run is green on GitHub Actions and check off Phase 0 criterion E0.2 in [ROADMAP.md](../ROADMAP.md).

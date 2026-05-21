# Issue Tracker

## Location

GitHub Issues in the `promanage-frontend` repository.

## Usage

Skills like `to-issues`, `to-prd`, `triage` read from and write to GitHub Issues.

## Commands

```bash
# Create issue
gh issue create --title "..." --body "..." --label "..."

# List issues
gh issue list --label "ready-for-agent"

# Update issue
gh issue edit <number> --add-label "..." --remove-label "..."
```

## Labels

| Label | Meaning |
|-------|---------|
| `needs-triage` | Maintainer needs to evaluate |
| `needs-info` | Waiting on reporter |
| `ready-for-agent` | Fully specified, AFK-ready |
| `ready-for-human` | Needs human implementation |
| `wontfix` | Will not be actioned |

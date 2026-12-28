---
name: Bug report
about: Report a broken link, layout problem, or unexpected behavior in the dashboard or tooling.
title: "[Bug]: "
labels: bug
assignees: ""
---

## Description

A clear and concise description of what went wrong.

## Steps to reproduce

1. Open the dashboard with `npm start` or on the deployed GitHub Pages site.
2. Go to the section named in the "Affected area" field below.
3. Perform the action that triggers the problem.
4. Observe the unexpected result.

## Expected behavior

Describe what you expected to happen instead.

## Actual behavior

Describe what happened. Include the exact error message, console output, or terminal output when possible.

## Affected area

- [ ] Overview or workflow stepper
- [ ] Command cheat sheet (search, filters, or copy button)
- [ ] Branching or commit convention guide
- [ ] Commit message builder
- [ ] GitHub Desktop quick map
- [ ] Knowledge check quiz
- [ ] Theme toggle or responsive layout
- [ ] Documentation in `docs/`
- [ ] Tooling (`npm run lint`, `npm test`, or `npm start`)
- [ ] GitHub Actions workflow or Pages deployment

## Environment

| Field | Value |
| --- | --- |
| Browser and version | |
| Operating system | |
| Node.js version (`node --version`) | |
| GitHub Desktop version, if relevant | |
| Deployment type | Local server / GitHub Pages |

## Screenshots or recordings

Attach a screenshot or short recording if it helps explain the problem. For visual bugs, include both light and dark theme views when possible.

## Additional context

Add any other details that might help maintainers reproduce and fix the issue.

## Checklist

- [ ] I searched the existing issues and did not find a duplicate.
- [ ] I checked `docs/troubleshooting.md` before opening this report.
- [ ] I am using the latest version of the `main` branch or the deployed site.
- [ ] I have removed secrets, tokens, and personal data from logs and screenshots.

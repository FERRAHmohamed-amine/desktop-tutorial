# Security Policy

## Supported Versions

This project is a static learning site with a small Node.js tooling layer. Security fixes are applied to the latest minor release line.

| Version | Supported |
| --- | --- |
| 1.0.x | Yes |
| < 1.0 | No |

## Reporting a Vulnerability

Please do not report security vulnerabilities through public issues, pull requests, or discussions.

- **Preferred:** open a private report with GitHub's vulnerability reporting form at [Security Advisories](https://github.com/FERRAHmohamed-amine/desktop-tutorial/security/advisories/new).
- **Alternative:** email [ferrahmohamedfrrh@gmail.com](mailto:ferrahmohamedfrrh@gmail.com) with the subject line `Security report: desktop-tutorial`.

Include as much of the following as you can:

- A clear description of the vulnerability and its potential impact.
- The affected file, version, or commit where you observed the issue.
- Step-by-step reproduction instructions or a minimal proof of concept.
- Any suggested mitigation or fix.
- Whether you would like to be credited in the release notes.

## What to Expect

| Stage | Target |
| --- | --- |
| Acknowledgement of your report | Within 3 business days |
| Initial assessment and severity triage | Within 7 business days |
| Fix or mitigation plan for confirmed issues | Within 30 days, depending on complexity |
| Public disclosure | Coordinated with you after a fix is released |

We will keep you informed if a report is declined, needs more information, or takes longer than expected to resolve. Please give us a reasonable opportunity to release a fix before sharing details publicly.

## Scope

In scope:

- The dashboard in `src/`, including cross-site scripting or DOM injection through `src/js/app.js`, `src/index.html`, or `src/css/styles.css`.
- The static server in `scripts/serve.mjs`, including path traversal, directory escape, MIME confusion, or unintended file exposure outside `src/`.
- The validation and smoke-test scripts in `scripts/`.
- GitHub Actions workflows in `.github/workflows/`, including excessive permissions, unsafe workflow triggers, or untrusted input handling.
- Exposed secrets, tokens, or personal data committed to the repository.

Out of scope:

- Vulnerabilities in GitHub, GitHub Desktop, Git, or browsers themselves. Report those to the respective vendor.
- Theoretical issues that require an already compromised browser, extension, or operating system.
- Missing hardening headers on third-party hosting that the project cannot configure.
- Spam, social engineering, or volumetric denial-of-service attacks.
- Automated scanner reports without a concrete, reproducible impact.

## Security Design

- **No runtime dependencies:** the site ships plain HTML, CSS, and JavaScript with no third-party scripts, fonts, or packages.
- **Output encoding:** dynamic content in `src/js/app.js` is escaped with `escapeHtml` before insertion, and user-entered commit text is rendered as text rather than interpreted as markup.
- **No inline event handlers:** all behavior is bound in JavaScript, and the repository validator rejects inline handlers and insecure `http` links.
- **Constrained local server:** `scripts/serve.mjs` serves only files inside `src/`, rejects `..` path segments, allows only `GET` and `HEAD`, and sends `X-Content-Type-Options: nosniff`.
- **Least-privilege automation:** CI runs with `contents: read`; the Pages workflow adds only `pages: write` and `id-token: write` and publishes the `src/` directory.
- **No secrets in the repository:** `.gitignore` excludes environment files and local tooling output, and workflows rely on the automatically provided `GITHUB_TOKEN`.

## Safe Harbor

We will not pursue legal action or ask GitHub to penalize researchers who act in good faith, avoid privacy violations and service disruption, and give us reasonable time to fix an issue before public disclosure. Please test only against your own local copy or the deployed site without degrading service for others.

## Preferred Languages

Please submit reports in English.

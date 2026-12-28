# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned

- Interactive merge-conflict resolution walkthrough.
- Keyboard shortcuts overlay for the dashboard.
- Installable offline experience with a web app manifest and service worker.

## [1.0.0] - 2026-12-28

### Added

- Interactive tutorial dashboard in `src/` with an overview hero, mental-model concept cards, a seven-step accessible workflow stepper, a GitHub Desktop quick map, and a five-question knowledge check quiz.
- Searchable cheat sheet of 44 Git commands across six categories, with filter chips, copy-to-clipboard buttons, an empty state, and GitHub Desktop equivalents.
- Branching guide with naming conventions, an inline SVG feature branch lifecycle diagram, and a comparison of merge, squash, and rebase strategies.
- Conventional Commits guide covering message anatomy, 11 commit types, Semantic Versioning impact, good and bad examples, and a live commit builder.
- Light and dark themes with `prefers-color-scheme` detection, `localStorage` persistence, and accessible theme and mobile navigation controls.
- README media in `assets/`: project banner, light theme preview, and dark theme preview.

### Documentation

- Comprehensive README with badges, preview, features, tech stack, project structure, setup for GitHub Desktop and the command line, usage, deployment, roadmap, and license.
- Git cheat sheet in `docs/git-cheatsheet.md` covering all 44 commands with GitHub Desktop equivalents.
- GitHub Desktop guide in `docs/github-desktop-guide.md` covering cloning, the daily workflow, branching, merging, rebasing, stashing, and syncing.
- Troubleshooting guide in `docs/troubleshooting.md` for dashboard, Git, GitHub Desktop, GitHub Actions, and GitHub Pages issues.
- Community health files: contributing guide, Contributor Covenant v2.1 code of conduct, security policy, issue templates, pull request template, and changelog.

### Tooling and CI

- Zero-dependency static server in `scripts/serve.mjs` with safe path resolution and MIME types.
- HTTP smoke tests in `scripts/smoke.mjs` covering assets, headers, 404 responses, path traversal protection, and method handling.
- Repository validator in `scripts/validate.mjs` for required files, Markdown links and anchors, HTML structure, CSS balance, JavaScript syntax, JSON, YAML, line endings, whitespace, and unfinished markers.
- Continuous integration workflow running lint, smoke tests, and the `npm start` entry point on Node.js 22.
- GitHub Pages deployment workflow that validates the repository and publishes `src/` using the official Pages actions.
- Editor and Git hygiene configuration: `.editorconfig`, `.gitattributes`, and a comprehensive `.gitignore`.

### Security

- Dashboard rendering escapes dynamic content before inserting it into the page.
- Local server restricts requests to `src/` and supports only `GET` and `HEAD`.
- Workflows declare minimal permissions and publish only the static `src/` directory.

[Unreleased]: https://github.com/FERRAHmohamed-amine/desktop-tutorial/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/FERRAHmohamed-amine/desktop-tutorial/releases/tag/v1.0.0

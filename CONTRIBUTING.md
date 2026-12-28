# Contributing to desktop-tutorial

Thank you for considering a contribution. This project is a dependency-free learning workspace for Git and GitHub Desktop, and it stays useful because people like you fix confusing explanations, add missing commands, and polish the dashboard.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Ways to Contribute](#ways-to-contribute)
- [Development Setup](#development-setup)
- [Project Conventions](#project-conventions)
  - [Branch Names](#branch-names)
  - [Commit Messages](#commit-messages)
  - [Code Style](#code-style)
  - [Documentation Style](#documentation-style)
- [Adding a Cheat Sheet Command](#adding-a-cheat-sheet-command)
- [Pull Request Process](#pull-request-process)
- [Reporting Issues](#reporting-issues)
- [Recognition](#recognition)

## Code of Conduct

Everyone who participates in this project is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report unacceptable behavior to [ferrahmohamedfrrh@gmail.com](mailto:ferrahmohamedfrrh@gmail.com).

## Ways to Contribute

- Fix a typo, broken link, or unclear explanation in the README, `docs/`, or the dashboard copy.
- Add or correct a command in the [cheat sheet](docs/git-cheatsheet.md) and the dashboard `COMMANDS` data.
- Improve accessibility, keyboard navigation, responsive layouts, or theme contrast.
- Extend the validator, smoke tests, or GitHub Actions workflows.
- Share feedback through the [bug report](.github/ISSUE_TEMPLATE/bug_report.md) and [feature request](.github/ISSUE_TEMPLATE/feature_request.md) templates.

## Development Setup

Requirements: Git 2.23 or newer and Node.js 18 or newer. There are no dependencies to install.

```bash
git clone https://github.com/FERRAHmohamed-amine/desktop-tutorial.git
cd desktop-tutorial
npm run check
npm start
```

- `npm run check` runs the repository validator and the HTTP smoke tests.
- `npm start` serves `src/` at `http://127.0.0.1:4173`. Set `PORT` to use a different port.
- Open `src/index.html` directly for quick copy edits, or use the local server so clipboard and storage behave like production.

If you use GitHub Desktop, read the [GitHub Desktop guide](docs/github-desktop-guide.md) for cloning, branching, stashing, and syncing this repository.

## Project Conventions

### Branch Names

Use lowercase kebab-case with a type prefix that matches the kind of work:

```text
<type>/<short-description>
```

| Example | Use it for |
| --- | --- |
| `feat/quiz-timer` | New dashboard features or learning modules |
| `fix/mobile-nav-focus` | Bug fixes |
| `docs/clarify-rebase-steps` | README, guides, and copy edits |
| `refactor/command-filter` | Restructuring without behavior changes |
| `test/link-checker` | Validator and smoke-test coverage |
| `chore/ci-node-22` | Tooling, workflows, and maintenance |

Keep branch names short, specific, and free of spaces, uppercase letters, and issue numbers in place of a description.

### Commit Messages

This repository follows [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```text
<type>(<optional scope>): <imperative summary>

<optional body explaining what changed and why>

<optional footer, for example BREAKING CHANGE: ...>
```

| Type | Use it for |
| --- | --- |
| `feat` | A new feature or learning module |
| `fix` | A bug fix |
| `docs` | Documentation only |
| `style` | Formatting or visual polish without behavior changes |
| `refactor` | Code restructuring without behavior changes |
| `perf` | Performance improvement |
| `test` | Validation or smoke-test coverage |
| `build` | Tooling or dependency changes |
| `ci` | GitHub Actions workflow changes |
| `chore` | Maintenance work |
| `revert` | Reverting a previous commit |

Guidelines:

- Write the summary in the imperative mood, start it lowercase, and leave off the trailing period: `fix(quiz): lock answered options`.
- Keep the first line at 72 characters or fewer.
- Explain the motivation in the body when the change is not self-explanatory.
- Mark breaking changes with `!` after the type or scope, or with a `BREAKING CHANGE:` footer.
- Keep each commit focused on one logical change.

### Code Style

The repository validator enforces most of these rules, and `.editorconfig` configures your editor for the rest.

- Use UTF-8, LF line endings, two-space indentation, a final newline, and no trailing whitespace.
- Keep the site free of third-party runtime dependencies. The dashboard must run from `src/` with no build step.
- Keep the zero-dependency approach in `scripts/`: use built-in Node.js modules only.
- HTML must stay well formed: unique IDs, explicit `type` on every `button`, non-empty `alt` text on every image, `rel="noopener"` on links that open in a new tab, and no inline event handlers.
- Use HTTPS for every external link.
- JavaScript runs as classic deferred scripts in strict mode. Never insert untrusted text into the DOM without `escapeHtml` or `textContent`.
- Add styling through the custom properties in `src/css/styles.css` so light and dark themes stay in sync.
- Reference documentation with inline Markdown links, and verify every code fence has a language identifier.

### Documentation Style

- Put long-form guides in `docs/` and link them from the README and the dashboard where relevant.
- Use one level-1 heading per Markdown file, sentence-case headings, and descriptive link text.
- Keep instructions copy-paste ready and name the exact menu path for GitHub Desktop actions.
- Update `CHANGELOG.md` under `[Unreleased]` for changes that affect users.
- Do not leave unfinished notes or placeholder prose in the repository; the validator rejects them.

## Adding a Cheat Sheet Command

The cheat sheet is data-driven, so a new command touches a few coordinated places:

1. Add an object to the `COMMANDS` array in `src/js/app.js` with `category`, `title`, `command`, `description`, and an optional `desktop` note. Valid categories are `setup`, `everyday`, `branching`, `remote`, `history`, and `stash`.
2. Add the command to the matching section in [docs/git-cheatsheet.md](docs/git-cheatsheet.md).
3. If the total number of commands changes, update the number `44` in `src/index.html` (hero stats), `README.md`, and `docs/git-cheatsheet.md`.
4. Run `npm run check` and open the dashboard to confirm search, filters, and the copy button include the new entry.

## Pull Request Process

1. Create a topic branch from an up-to-date `main`.
2. Make focused changes that follow the conventions above.
3. Run `npm run check` and fix every reported error.
4. Update documentation and `CHANGELOG.md` when behavior or content changes.
5. Open a pull request and fill in the template: summary, type of change, related issues, testing, and screenshots for interface changes.
6. Include light theme, dark theme, and mobile-width screenshots when the layout is affected.
7. Respond to review feedback with new commits on the same branch; maintainers squash or merge once checks pass.

By submitting a pull request you agree that your contribution is licensed under the repository's [MIT License](LICENSE).

## Reporting Issues

- Search existing issues first to avoid duplicates.
- Use the issue templates and include your browser, operating system, Node.js version, and GitHub Desktop version where relevant.
- Check [docs/troubleshooting.md](docs/troubleshooting.md) before opening a bug report.
- Report security vulnerabilities privately as described in [SECURITY.md](SECURITY.md); do not open a public issue for them.

## Recognition

Contributors are credited through the public commit history and release notes in [CHANGELOG.md](CHANGELOG.md). There is no contributor license agreement to sign.

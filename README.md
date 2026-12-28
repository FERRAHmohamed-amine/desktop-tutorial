![Git & GitHub Desktop Tutorial Dashboard banner](assets/banner.svg)

[![Repo size](https://img.shields.io/github/repo-size/FERRAHmohamed-amine/desktop-tutorial?style=flat-square&label=repo%20size&color=6366f1)](https://github.com/FERRAHmohamed-amine/desktop-tutorial) [![Last commit](https://img.shields.io/github/last-commit/FERRAHmohamed-amine/desktop-tutorial?style=flat-square&color=8b5cf6)](https://github.com/FERRAHmohamed-amine/desktop-tutorial/commits/main) [![License](https://img.shields.io/github/license/FERRAHmohamed-amine/desktop-tutorial?style=flat-square&color=14b8a6)](LICENSE) [![GitHub stars](https://img.shields.io/github/stars/FERRAHmohamed-amine/desktop-tutorial?style=flat-square&color=f59e0b)](https://github.com/FERRAHmohamed-amine/desktop-tutorial/stargazers) [![CI](https://github.com/FERRAHmohamed-amine/desktop-tutorial/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/FERRAHmohamed-amine/desktop-tutorial/actions/workflows/ci.yml) [![Deploy to GitHub Pages](https://github.com/FERRAHmohamed-amine/desktop-tutorial/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/FERRAHmohamed-amine/desktop-tutorial/actions/workflows/pages.yml)

# Git & GitHub Desktop Tutorial Dashboard

An interactive, dependency-free learning workspace that teaches the daily Git workflow from the first `git init` to a merged pull request. The dashboard lives in `src/` as a static site you can open directly, serve locally with `npm start`, or publish to GitHub Pages with the included workflow.

- **Live demo:** [ferrahmohamed-amine.github.io/desktop-tutorial](https://ferrahmohamed-amine.github.io/desktop-tutorial/)
- **Repository:** [github.com/FERRAHmohamed-amine/desktop-tutorial](https://github.com/FERRAHmohamed-amine/desktop-tutorial)
- **Local preview:** run `npm start` and open `http://127.0.0.1:4173`

## Table of Contents

- [Preview](#preview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Option 1: GitHub Desktop](#option-1-github-desktop)
  - [Option 2: Command Line](#option-2-command-line)
- [Usage](#usage)
  - [npm Scripts](#npm-scripts)
  - [Dashboard Tour](#dashboard-tour)
  - [Customizing the Dashboard](#customizing-the-dashboard)
  - [Keyboard and Accessibility](#keyboard-and-accessibility)
- [Deployment](#deployment)
  - [GitHub Pages Setup](#github-pages-setup)
- [Documentation](#documentation)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Preview

| Light theme | Dark theme |
| --- | --- |
| ![Dashboard hero in light theme](assets/preview-light.png) | ![Dashboard hero in dark theme](assets/preview-dark.png) |

## Features

- **Interactive workflow stepper** — seven steps from syncing `main` to merging a pull request, with keyboard navigation (`Arrow` keys, `Home`, and `End`) and a plain-language explanation of what Git does at each step.
- **Copy-ready cheat sheet** — 44 Git commands across six categories, with instant search, category filter chips, copy-to-clipboard buttons, an empty state, and a GitHub Desktop equivalent wherever one exists.
- **Branching that scales** — a branch naming table, an inline SVG diagram of a feature branch lifecycle, and practical guidance on merge commits, squash merges, and rebasing.
- **Conventional Commits coach** — the anatomy of a commit message, all 11 commit types, a SemVer impact table, good and bad examples, and a live commit builder that previews the message and version bump as you type.
- **GitHub Desktop companion** — a translation table between terminal commands and GitHub Desktop actions, plus links to the in-depth guides in `docs/`.
- **Knowledge check quiz** — five questions with locked answers, explanations, live scoring, a progress bar, and a reset button.
- **Light and dark themes** — a theme toggle that follows `prefers-color-scheme` on first visit and remembers your choice in `localStorage` under the `git-dashboard-theme` key.
- **Accessible and responsive** — semantic landmarks, a skip link, visible focus styles, ARIA states, reduced-motion support, and layouts tested from mobile widths up to wide desktops.
- **Zero dependencies** — hand-written HTML, CSS, and JavaScript with no framework, no build step, and no runtime packages.
- **Quality gates included** — a zero-dependency repository validator, HTTP smoke tests, a CI workflow, and a GitHub Pages deployment workflow.

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Markup | HTML5 | Semantic, accessible structure in `src/index.html` |
| Styles | CSS3 custom properties, Grid, Flexbox | Light and dark design tokens, responsive layouts, reduced-motion and print styles |
| Behavior | Vanilla JavaScript (ES2020+) | Stepper, search, filters, clipboard, commit builder, quiz, and theme persistence |
| Tooling | Node.js 18+ (22 in CI) | Static server, smoke tests, and repository validation with no packages to install |
| Automation | GitHub Actions | Continuous integration and GitHub Pages deployment |
| Documentation | Markdown | README, guides, changelog, and community policies |

## Project Structure

```text
desktop-tutorial/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   ├── config.yml
│   │   └── feature_request.md
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/
│       ├── ci.yml
│       └── pages.yml
├── assets/
│   ├── banner.svg
│   ├── preview-dark.png
│   └── preview-light.png
├── docs/
│   ├── git-cheatsheet.md
│   ├── github-desktop-guide.md
│   └── troubleshooting.md
├── scripts/
│   ├── serve.mjs
│   ├── smoke.mjs
│   └── validate.mjs
├── src/
│   ├── assets/
│   │   └── favicon.svg
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── app.js
│   └── index.html
├── .editorconfig
├── .gitattributes
├── .gitignore
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── package.json
├── README.md
└── SECURITY.md
```

- `src/` is the deployable static site. It contains everything the browser needs and nothing else.
- `scripts/` holds the zero-dependency Node.js tools used by `npm start`, `npm test`, and `npm run lint`.
- `assets/` stores README media only, keeping the deployed site free of documentation images.
- `docs/` contains the long-form learning guides linked from the dashboard and this README.

## Getting Started

### Prerequisites

| Tool | Version | Needed for |
| --- | --- | --- |
| Git | 2.23 or newer | Cloning and contributing (`git switch` was introduced in 2.23) |
| GitHub Desktop | Latest release | The visual workflow (optional) |
| Node.js | 18 or newer | Local server, lint, and smoke tests (`npm start`, `npm run check`) |

No `npm install` step is required because the project has zero dependencies. You can also open `src/index.html` directly in a browser for an offline preview.

### Option 1: GitHub Desktop

1. Open GitHub Desktop and sign in to your GitHub account.
2. Choose **File → Clone repository…** and open the **URL** tab.
3. Paste `https://github.com/FERRAHmohamed-amine/desktop-tutorial.git`, pick a local path, and click **Clone**.
4. Open the repository in a terminal with **Repository → Open in Terminal** (on Windows the label matches your configured shell, such as **Open in PowerShell** or **Open in Command Prompt**), or use your preferred shell in the repository folder.
5. Run `npm start` and open `http://127.0.0.1:4173`.
6. Before making changes, click **Fetch origin** and then **Pull origin** so you start from the latest `main`.

### Option 2: Command Line

```bash
git clone https://github.com/FERRAHmohamed-amine/desktop-tutorial.git
cd desktop-tutorial
npm start
```

Open `http://127.0.0.1:4173` in your browser. To use another port, run `PORT=8080 npm start` on macOS or Linux, or `$env:PORT=8080; npm start` in PowerShell.

## Usage

### npm Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Serves `src/` at `http://127.0.0.1:4173` using the zero-dependency server in `scripts/serve.mjs` |
| `npm run serve` | Alias of `npm start` |
| `npm run lint` | Runs `scripts/validate.mjs`: required files, Markdown links and anchors, HTML structure, CSS balance, JS syntax, JSON, YAML, LF endings, whitespace, and unfinished markers |
| `npm test` | Runs `scripts/smoke.mjs`: boots the server on an ephemeral port and checks assets, headers, 404 responses, path traversal protection, and allowed methods |
| `npm run check` | Runs `lint` and `test` together, the same command CI and the Pages workflow use |

### Dashboard Tour

| Section | What you can do |
| --- | --- |
| Overview | Read the mental model of the working directory, staging area, local repository, and remote |
| Workflow | Step through the seven-step daily Git workflow with keyboard-accessible tabs |
| Cheat sheet | Search, filter, and copy 44 commands; each command lists its GitHub Desktop equivalent |
| Branching | Pick a branch naming pattern, study the lifecycle diagram, and compare merge strategies |
| Commits | Learn the Conventional Commits format and compose a message in the live builder |
| Desktop | Translate between terminal commands and GitHub Desktop actions |
| Quiz | Answer five questions, read explanations, and track your score |

On the deployed site you can jump straight to the [workflow stepper](https://ferrahmohamed-amine.github.io/desktop-tutorial/#workflow), the [command cheat sheet](https://ferrahmohamed-amine.github.io/desktop-tutorial/#commands), or the [commit builder](https://ferrahmohamed-amine.github.io/desktop-tutorial/#commits).

### Customizing the Dashboard

- **Theme** — click the sun or moon button in the header. The choice is stored in `localStorage` under `git-dashboard-theme`; remove that key to follow the operating system preference again.
- **Commands** — add or edit entries in the `COMMANDS` array in `src/js/app.js`. Each entry needs `category`, `title`, `command`, `description`, and an optional `desktop` note.
- **Command counts** — if you change the number of commands, update the hero stats in `src/index.html`, the list in `docs/git-cheatsheet.md`, and the counts mentioned in this README.
- **Colors and spacing** — every visual token lives at the top of `src/css/styles.css` under `:root` and `[data-theme="dark"]`.

### Keyboard and Accessibility

- Press `Tab` or `Shift+Tab` to move through interactive elements; every control has a visible focus ring.
- Focus the workflow step list and use the `Arrow` keys, `Home`, or `End` to move between steps.
- Press `Escape` to close the mobile navigation menu and return focus to the menu button.
- Copy buttons announce success through a polite live region, and the quiz reports your score as you answer.
- Animations are minimized automatically when the operating system requests reduced motion, and the page includes print styles for handouts.

## Deployment

The dashboard is a static site in `src/`, so any static host can serve it. This repository ships a GitHub Pages workflow at `.github/workflows/pages.yml`.

### GitHub Pages Setup

1. Make sure the repository is public, or use a GitHub plan that allows Pages from a private repository.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push a commit that touches `src/**` or `.github/workflows/pages.yml`, or run the **Deploy to GitHub Pages** workflow manually from the **Actions** tab.
5. Watch the workflow finish: it runs `npm run check`, uploads `src/` with `actions/upload-pages-artifact@v5`, and deploys it with `actions/deploy-pages@v5`. The published URL is exposed as the `github-pages` environment URL.
6. Visit `https://ferrahmohamed-amine.github.io/desktop-tutorial/`.

The workflow requests `contents: read`, `pages: write`, and `id-token: write` permissions and deploys through the `github-pages` environment, matching GitHub's recommended Pages pipeline. If a deployment fails, see [docs/troubleshooting.md](docs/troubleshooting.md).

## Documentation

| Document | What it covers |
| --- | --- |
| [Git cheat sheet](docs/git-cheatsheet.md) | All 44 commands grouped by task with GitHub Desktop equivalents |
| [GitHub Desktop guide](docs/github-desktop-guide.md) | Cloning, branching, stashing, syncing, and the Desktop-to-terminal dictionary |
| [Troubleshooting](docs/troubleshooting.md) | Fixes for dashboard, Git, GitHub Desktop, Actions, and GitHub Pages problems |
| [Contributing](CONTRIBUTING.md) | Development setup, branch and commit conventions, and the pull request checklist |
| [Code of Conduct](CODE_OF_CONDUCT.md) | Community expectations and enforcement guidelines (Contributor Covenant v2.1) |
| [Security policy](SECURITY.md) | Supported versions, vulnerability reporting, and the security model |
| [Changelog](CHANGELOG.md) | Release history in Keep a Changelog format |
| [License](LICENSE) | MIT license terms |

## Roadmap

### Shipped in v1.0.0

- [x] Repository structure, editor settings, and Git hygiene files
- [x] Interactive tutorial dashboard with workflow, cheat sheet, branching, commit builder, Desktop map, and quiz
- [x] Zero-dependency static server, smoke tests, and repository validator
- [x] CI workflow and GitHub Pages deployment workflow
- [x] README, guides, changelog, and community health files

### Planned

- [ ] Interactive merge-conflict resolution walkthrough
- [ ] Keyboard shortcuts overlay for the dashboard
- [ ] Installable offline experience with a web app manifest and service worker
- [ ] Printable one-page workshop worksheet
- [ ] Community translations of the dashboard and guides

## Contributing

Contributions are welcome, whether you fix a typo, add a command to the cheat sheet, or improve the dashboard.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
2. Create a topic branch such as `docs/clarify-rebase-steps` or `feat/quiz-reset`.
3. Make focused changes and run `npm run check`.
4. Commit with a Conventional Commit message, for example `docs: clarify rebase steps in troubleshooting`.
5. Open a pull request and complete the template checklist.

Found a bug or have an idea? Open an issue using the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md) or the [feature request template](.github/ISSUE_TEMPLATE/feature_request.md). Please report security issues privately as described in [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE).

Copyright © 2026 FERRAH Mohamed Amine.

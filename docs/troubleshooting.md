# Troubleshooting Guide

Fixes for the problems learners hit most often while running the dashboard, practicing Git, using GitHub Desktop, or deploying to GitHub Pages. Find the section that matches your symptom, try the steps in order, and run `npm run check` after changing repository files.

## Table of Contents

- [Dashboard and Local Server](#dashboard-and-local-server)
- [Git Basics](#git-basics)
- [Branches, Merges, and History](#branches-merges-and-history)
- [GitHub Desktop](#github-desktop)
- [GitHub Actions and Pages](#github-actions-and-pages)
- [Getting More Help](#getting-more-help)

## Dashboard and Local Server

### The page is blank or unstyled

1. Start the local server from the repository root with `npm start` and open `http://127.0.0.1:4173/` instead of double-clicking the HTML file.
2. Confirm the terminal shows `Serving src/ at http://127.0.0.1:4173` and that the process is still running.
3. Hard refresh the browser with `Ctrl+Shift+R` on Windows or Linux, or `Cmd+Shift+R` on macOS.
4. Open the browser developer tools console and check the Network tab for missing files under `src/`.

If you opened `src/index.html` directly through `file://`, the layout still works, but clipboard access can be restricted by the browser. Use `npm start` for the full experience.

### Port 4173 is already in use

Another server instance is probably still running. Stop it with `Ctrl+C` in its terminal, or start this copy on a different port:

```bash
PORT=8080 npm start
```

In PowerShell:

```powershell
$env:PORT = "8080"; npm start
```

To find the process holding the port, run `netstat -ano | findstr :4173` on Windows or `lsof -i :4173` on macOS and Linux.

### npm is not found or Node.js is too old

The tooling requires Node.js 18 or newer; CI and the Pages workflow use Node.js 22.

```bash
node --version
npm --version
```

If either command fails, install the current LTS release from [nodejs.org](https://nodejs.org/) and open a new terminal so the updated `PATH` is picked up. Version managers such as `nvm` or `fnm` also work.

### Copy buttons do not work

The clipboard API requires a secure context: `https://` or a local address such as `http://127.0.0.1:4173`. Use `npm start` or the deployed GitHub Pages site rather than an arbitrary `http://` address. The dashboard also falls back to a legacy copy method, so if both are blocked by browser permissions, select the command text manually and copy it.

### The theme is not remembered

The dashboard stores your choice in `localStorage` under the key `git-dashboard-theme`.

- Private browsing windows and browsers configured to clear site data on exit reset the preference on every visit.
- First-time visitors follow the operating system color scheme. Click the sun or moon button in the header to override it.
- To reset the saved choice, run `localStorage.removeItem("git-dashboard-theme")` in the browser console and reload.

### Command counts look wrong after editing the cheat sheet

The hero statistics in `src/index.html` are static text, while the cheat sheet grid is generated from the `COMMANDS` array in `src/js/app.js`. After adding or removing a command, update the number `44` in `src/index.html`, `README.md`, and `docs/git-cheatsheet.md`, then hard refresh the page.

### npm run lint fails

The validator prints each problem with its area and file location. Common fixes:

| Message | Fix |
| --- | --- |
| `required file is missing` | Restore the file or update the task so it exists; every path in `REQUIRED_FILES` must be present |
| `is missing a trailing newline` | Add a final newline at the end of the file |
| `has trailing whitespace` | Remove spaces or tabs at the end of the reported line |
| `contains CR characters; use LF line endings` | Switch your editor to LF for that file and re-save it |
| `code fence is missing a language identifier` | Add a language after the opening triple backticks, such as `bash` or `text` |
| `anchor "#…" was not found` | Update the link or add a matching heading; anchors are lowercase, hyphen-separated heading slugs |
| `broken link "…" (file not found)` | Fix the relative path or create the missing target file |
| `contains an unfinished task marker` or similar | Replace the placeholder wording with final content |
| `must contain exactly one level-1 heading` | Keep a single `# Title` and demote the rest to `##` or lower |
| `failed syntax check` | Run `node --check` on the reported JavaScript file and fix the syntax error |

### npm test fails

The smoke tests start the server on an ephemeral port, so they do not conflict with a running `npm start`. If a check fails, read the reported expectation: it usually means a required asset was renamed, removed, or changed in a way that no longer includes the expected marker. Keep the files listed in [README](../README.md) intact, and confirm `node --version` reports 18 or newer because the tests rely on the built-in `fetch` API.

## Git Basics

### "fatal: not a git repository"

You are running a Git command outside a repository folder. Move into the cloned `desktop-tutorial` directory and check where Git thinks the root is:

```bash
cd path/to/desktop-tutorial
git rev-parse --show-toplevel
```

In GitHub Desktop, confirm the correct repository is selected and use **Repository → Show in Explorer** (Windows) or **Show in Finder** (macOS) to locate the folder containing the hidden `.git` directory.

### Commits use the wrong name or email

Check the effective settings and where they come from:

```bash
git config --show-origin --get user.name
git config --show-origin --get user.email
```

Set them globally, or omit `--global` inside this repository to override just this project:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

In GitHub Desktop, edit them under **File → Options → Git** on Windows or **GitHub Desktop → Settings → Git** on macOS. Make sure the email is verified on your GitHub account. To correct the author of your latest unpushed commit:

```bash
git commit --amend --reset-author --no-edit
```

Commits that are already pushed or merged keep their original author unless history is rewritten, which you should avoid on shared branches. If a wrong email was exposed in a public repository, update your Git configuration first, then contact the maintainers instead of rewriting shared history on your own.

### Git asks for a password or authentication fails

GitHub does not accept account passwords for Git operations over HTTPS. Choose one of these methods:

- **Use GitHub Desktop:** sign in through the app and let it manage credentials for you.
- **Use a personal access token:** create a fine-grained token with read access to contents, or a classic token with the `repo` scope, and paste it when Git prompts for a password. Store it with a credential helper instead of typing it every time.
- **Use SSH:** generate a key, add it to GitHub, test with `ssh -T git@github.com`, and switch the remote URL:

  ```bash
  git remote set-url origin git@github.com:FERRAHmohamed-amine/desktop-tutorial.git
  ```

On Windows, Git Credential Manager is included with Git for Windows. On macOS, use the `osxkeychain` helper. Never commit tokens, keys, or `.env` files, and revoke any token that was pasted into a public place.

### Every line shows as changed because of line endings

The repository uses LF line endings enforced by `.gitattributes` and `.editorconfig`. Set your editor to save LF for this project, then check what Git sees:

```bash
git ls-files --eol README.md
```

The output should report `i/lf` and `w/lf`. If tracked files were committed with CRLF, renormalize them and commit the result:

```bash
git add --renormalize .
git status
```

### A file that should be ignored is still tracked

`.gitignore` only applies to files Git is not already tracking. Stop tracking the file while keeping it on disk:

```bash
git rm --cached path/to/file
git commit -m "chore: stop tracking local file"
```

If the file contained a secret, rotate or revoke that secret immediately and follow the [security policy](../SECURITY.md). Removing the file in a new commit does not erase it from earlier history.

## Branches, Merges, and History

### Push is rejected (non-fast-forward)

The remote branch contains commits you do not have locally. Bring them in, resolve any conflicts, and push again:

```bash
git pull --rebase
git push
```

In GitHub Desktop, click **Fetch origin**, then **Pull origin**, resolve any conflicts, and click **Push origin**.

If you recently rebased a branch that was already pushed, Git will ask you to force push. Only use `git push --force-with-lease` on a personal branch that nobody else is working on. Never force push `main` or a shared branch.

### There is a merge or rebase conflict

Git stops and marks the conflicted files. List them with:

```bash
git diff --name-only --diff-filter=U
```

Open each file and look for conflict markers:

```text
<<<<<<< HEAD
current branch content
=======
incoming branch content
>>>>>>> feat/commit-builder
```

Keep the version you want or combine both, delete the marker lines, save the file, then continue:

```bash
# For a merge
git add <file>
git merge --continue

# For a rebase
git add <file>
git rebase --continue
```

To cancel and return to the state before the operation started:

```bash
git merge --abort
git rebase --abort
```

In GitHub Desktop, open conflicted files in your editor from the **Changes** tab, resolve them, tick the files, and follow the prompt to complete the merge or rebase. The [GitHub Desktop Guide](github-desktop-guide.md) walks through the same flow step by step.

### I accidentally committed to main

If the commit has **not** been pushed, move it to a feature branch and reset `main` in one go:

```bash
git switch -c feat/my-change
git branch -f main HEAD~1
```

The first command moves you to a new branch at the current commit, so the commit is preserved. The second moves `main` back one commit while you are no longer on it. Confirm with `git log --oneline -1 main` and `git log --oneline -1 feat/my-change`, then publish `feat/my-change`.

In GitHub Desktop, click **Edit → Undo Last Commit**, switch branches or create a new branch, and commit again.

If the commit was **already pushed** to `main`, do not rewrite the shared branch. Revert it with a new commit and open a pull request with the proper change:

```bash
git revert <commit>
```

### I lost commits after a reset or rebase

Git records recent positions of `HEAD` in the reflog. Recover promptly, because old entries expire after a period of inactivity.

```bash
git reflog
# Find the commit you want, for example a1b2c3d, then:
git switch -c recovery/lost-work a1b2c3d
```

Inspect the recovered branch and merge or cherry-pick what you need. GitHub Desktop does not display the reflog, so open a terminal from **Repository → Open in Terminal** (the Windows label matches your configured shell) for this recovery. If a reset moved a branch you did not want to keep, `git reset --hard a1b2c3d` also works, but only when you have no uncommitted changes you care about.

### HEAD is detached

The message `You are in 'detached HEAD' state` means you checked out a specific commit or tag instead of a branch. If you made commits there, keep them on a new branch:

```bash
git switch -c feat/experiment
```

If you did not make any changes, simply return to your branch:

```bash
git switch -
git switch main
```

In GitHub Desktop, open the **Current Branch** dropdown and select `main` or your topic branch.

### My stash vanished after switching branches in GitHub Desktop

GitHub Desktop stores **one stash per branch**. Switch back to the branch where you stashed the work, open the **Changes** tab, and expand **Stashed Changes**. In the terminal, `git stash list` shows every stash across the repository, and `git stash apply stash@{0}` applies one without removing it. If you clicked **Discard** in GitHub Desktop, the stash was deleted; dropped stash objects are only recoverable with advanced inspection such as `git fsck --no-reflogs --unreachable`, and often not at all.

## GitHub Desktop

### "Update from main" created a merge instead of rebasing

**Branch → Update from main** is a merge: it merges `main` into your current branch. If you prefer a linear history, use **Branch → Rebase Current Branch…** and choose `main` instead.

If you just merged by mistake and have not pushed, undo the merge and try again:

```bash
git reset --hard ORIG_HEAD
```

Then choose **Branch → Rebase Current Branch…** in GitHub Desktop. Do not rewrite a branch that has already been pushed and shared.

### Branch menu actions are greyed out

- **Merge into Current Branch…** is unavailable for the branch you are on and when there are no other branches to merge.
- **Delete…** is disabled for the current branch. Switch to `main` first.
- **Rebase Current Branch…** and other actions can be blocked while a merge or rebase is in progress, or while there are uncommitted changes that would be overwritten.
- Commit, stash, or discard local changes before switching branches if GitHub Desktop warns that they would be lost.

### GitHub Desktop cannot sign in

1. Sign out and back in from **File → Options → Accounts** on Windows or **GitHub Desktop → Settings → Accounts** on macOS.
2. Complete the browser authorization flow and return to the app.
3. Update GitHub Desktop to the latest version from [desktop.github.com](https://desktop.github.com/).
4. Check your system clock and any corporate proxy or TLS inspection settings, then try again.

### GitHub Desktop asks to force push after I rebased

Rebasing rewrites commits, so the remote branch and your local branch now have different histories. If the branch is your own and nobody else works on it, confirm the force push using `--force-with-lease`. If other people use the branch, cancel the push, restore the branch, and merge `main` with **Branch → Update from main** instead of rebasing.

## GitHub Actions and Pages

### The CI workflow fails on GitHub but passes locally

1. Open the failed run in the **Actions** tab and expand the failing step to read the exact error.
2. Run the same command locally: `npm run check`.
3. Use Node.js 22, the version configured in `.github/workflows/ci.yml`, or at least Node.js 18.
4. On Windows, verify line endings with `git ls-files --eol` and commit LF files. Editors that save CRLF trigger the validator's line-ending errors in CI.
5. Push the fix to the same branch; the workflow runs again on the new commit.

### The Pages workflow does not run

The workflow only runs when a push to `main` changes `src/**` or `.github/workflows/pages.yml`, or when you start it manually.

1. Open the **Actions** tab and select **Deploy to GitHub Pages**.
2. Click **Run workflow**, choose the `main` branch, and confirm.
3. Make sure Actions are enabled under **Settings → Actions → General**.
4. If this repository is a fork, enable Actions and Pages in your fork first.

### The Pages deployment fails or the site returns 404

1. In **Settings → Pages**, confirm **Build and deployment → Source** is set to **GitHub Actions**. The default "Deploy from a branch" option serves different files and causes missing assets or the wrong page.
2. GitHub Pages on the free plan requires a public repository, or a plan that supports Pages for private repositories.
3. If your organization owns the repository, confirm that organization policies allow Pages and that the `github-pages` environment exists under **Settings → Environments**.
4. Open the failed run in **Actions**, expand the failing step, and check that the workflow still requests `contents: read`, `pages: write`, and `id-token: write` permissions.
5. Re-run the failed job from the workflow run page.

### The deployed site shows old content or missing assets

- Wait a minute or two for the deployment to propagate, then hard refresh the browser.
- Confirm the URL includes the repository name: `https://ferrahmohamed-amine.github.io/desktop-tutorial/`.
- Verify the workflow uploaded `src/`, which contains `index.html`, `css/`, `js/`, and `assets/`. All paths in `src/index.html` are relative, so the site works from a subpath.
- If you changed documentation only, the Pages workflow intentionally does not run. Start it manually from the **Actions** tab when you want a fresh deployment.

### A deployment waits for approval

The `github-pages` environment may have protection rules. Open the workflow run and approve the deployment, or ask a repository administrator to review **Settings → Environments → github-pages**.

## Getting More Help

- Read the [Git cheat sheet](git-cheatsheet.md) and [GitHub Desktop guide](github-desktop-guide.md) for the workflows referenced here.
- Check existing reports in the repository's [issue tracker](https://github.com/FERRAHmohamed-amine/desktop-tutorial/issues).
- Open a new issue with the [bug report template](https://github.com/FERRAHmohamed-amine/desktop-tutorial/issues/new/choose). Include your browser, operating system, Node.js version, GitHub Desktop version, the steps you followed, and the full error message.
- Report security vulnerabilities privately as described in [SECURITY.md](../SECURITY.md).

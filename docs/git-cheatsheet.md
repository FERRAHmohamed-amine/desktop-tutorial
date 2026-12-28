# Git Cheat Sheet

A complete reference for the 44 commands featured in the tutorial dashboard. Commands are grouped by task, and every section maps them to the equivalent action in GitHub Desktop so you can move between the terminal and the app with confidence.

## Table of Contents

- [Placeholders Used in This Guide](#placeholders-used-in-this-guide)
- [Setup and Configuration](#setup-and-configuration)
- [Everyday Workflow](#everyday-workflow)
- [Branching and Merging](#branching-and-merging)
- [Remotes and Syncing](#remotes-and-syncing)
- [Inspect and Undo](#inspect-and-undo)
- [Stash and Cleanup](#stash-and-cleanup)
- [Commit Message Quick Reference](#commit-message-quick-reference)
- [Branch Naming Quick Reference](#branch-naming-quick-reference)
- [Merge Strategies at a Glance](#merge-strategies-at-a-glance)
- [Related Guides](#related-guides)

## Placeholders Used in This Guide

| Placeholder | Replace it with | Example |
| --- | --- | --- |
| `<file>` | A path relative to the repository root | `src/index.html` |
| `<branch>` | The name of a branch | `feat/commit-builder` |
| `<commit>` | A commit hash or a relative reference | `HEAD~1` or `a95d072` |

`git switch` and `git restore` require Git 2.23 or newer. On older versions, `git checkout -b <branch>` creates a branch, `git checkout -- <file>` discards edits, and `git reset HEAD <file>` unstages a file.

## Setup and Configuration

Run these once per machine, then clone the repository and confirm your identity before your first commit.

```bash
# Attach your name to every commit created on this machine
git config --global user.name "FERRAH Mohamed Amine"

# Use an email linked to your GitHub account so commits are attributed to you
git config --global user.email "you@example.com"

# Review every active setting and the file that defines it
git config --list --show-origin

# Turn the current folder into a Git repository
git init

# Download this project with its full history and connect it to origin
git clone https://github.com/FERRAHmohamed-amine/desktop-tutorial.git

# Make main the starting branch for every new repository
git config --global init.defaultBranch main
```

| Command | GitHub Desktop equivalent |
| --- | --- |
| `git config --global user.name` | **File → Options** (macOS: **GitHub Desktop → Settings**) **→ Git → Name** |
| `git config --global user.email` | **File → Options** (macOS: **GitHub Desktop → Settings**) **→ Git → Email** |
| `git config --list --show-origin` | No built-in viewer; inspect **Options/Settings → Git** or use a terminal |
| `git init` | **File → New repository…** creates a folder, repository, and README in one step |
| `git clone` | **File → Clone repository… → URL** tab |
| `git config --global init.defaultBranch` | No dedicated setting; new repositories in Desktop use the default branch name set in Git |

## Everyday Workflow

This is the loop you repeat for every change: inspect, stage, review, and commit.

```bash
# See staged, unstaged, and untracked files at a glance
git status

# Review unstaged line-by-line changes
git diff

# Preview exactly what will be recorded in the next commit
git diff --staged

# Stage a single file for the next commit
git add src/index.html

# Stage every modified, deleted, and untracked file under the current directory
git add .

# Record a snapshot with a Conventional Commit message
git commit -m "feat: add tutorial dashboard"

# Stage modified tracked files and commit in one step
git commit -am "fix: correct typo in footer"

# Fold staged changes into the previous commit without editing its message
git commit --amend --no-edit
```

| Command | GitHub Desktop equivalent |
| --- | --- |
| `git status` | The **Changes** tab lists every modified, deleted, and untracked file |
| `git diff` | Select a file in the **Changes** tab to view its diff |
| `git diff --staged` | Inspect the ticked files in the **Changes** tab before committing |
| `git add src/index.html` | Tick the checkbox next to the file in the **Changes** tab |
| `git add .` | Keep the top checkbox selected so all changes are included |
| `git commit -m "…"` | Write a summary in the bottom-left box and click **Commit to \<branch\>** |
| `git commit -am "…"` | Tick the tracked files, then commit; Desktop has no combined `-am` shortcut |
| `git commit --amend --no-edit` | **Edit → Undo Last Commit**, then commit again with the extra files |

> **Careful:** `git commit -am` only includes files Git already tracks. New files still need `git add`. Avoid amending commits that you have already pushed, because the rewrite forces collaborators to reset their branches.

## Branching and Merging

Create a focused branch for every task, keep it current with `main`, and delete it after the pull request is merged.

```bash
# Show local branches plus remote-tracking branches
git branch -a

# Create a feature branch from the current commit and move to it immediately
git switch -c feat/commit-builder

# Move the working directory to an existing branch
git switch main

# Rename the branch you are on without changing its commits
git branch -m feat/commit-message-builder

# Combine another branch into the branch you currently have checked out
git merge feat/commit-builder

# Replay your branch commits on top of the latest remote main
git fetch origin && git rebase origin/main

# Safely remove a local branch that has already been merged
git branch -d feat/commit-builder

# Cancel an in-progress merge and restore the pre-merge state
git merge --abort
```

| Command | GitHub Desktop equivalent |
| --- | --- |
| `git branch -a` | Open the **Current Branch** dropdown to browse branches |
| `git switch -c feat/commit-builder` | **Branch → New branch…** with `main` selected as the base |
| `git switch main` | Pick the branch from the **Current Branch** dropdown |
| `git branch -m feat/commit-message-builder` | **Branch → Rename branch…** |
| `git merge feat/commit-builder` | **Branch → Merge into Current Branch…** |
| `git fetch origin && git rebase origin/main` | Click **Fetch origin**, then **Branch → Rebase Current Branch…** |
| `git branch -d feat/commit-builder` | **Branch → Delete…** after the pull request is merged |
| `git merge --abort` | No menu command; resolve or abort in the terminal when a conflict occurs |

> **Tip:** `git merge --abort` only works while a merge is in progress. If you are rebasing instead, run `git rebase --abort`. To continue after resolving conflicts, stage the files and run `git rebase --continue` or `git commit`.

## Remotes and Syncing

A remote is a named URL for another copy of the repository. The default remote created by `git clone` is called `origin`.

```bash
# List remote names and the URLs they point to
git remote -v

# Download new commits from the remote while leaving your working branch untouched
git fetch origin

# Fetch and fast-forward your branch; stops safely if histories have diverged
git pull --ff-only

# Push a new branch and set its upstream so later pushes only need git push
git push -u origin feat/commit-builder

# Send new local commits to the upstream branch
git push

# Change the origin URL, for example from HTTPS to SSH
git remote set-url origin git@github.com:FERRAHmohamed-amine/desktop-tutorial.git
```

| Command | GitHub Desktop equivalent |
| --- | --- |
| `git remote -v` | **Repository → Repository settings… → Remote** tab |
| `git fetch origin` | **Fetch origin** in the toolbar (Desktop also prunes stale branches) |
| `git pull --ff-only` | **Pull origin** in the toolbar |
| `git push -u origin feat/commit-builder` | **Publish branch** on the first push |
| `git push` | **Push origin** in the toolbar |
| `git remote set-url origin …` | **Repository → Repository settings… → Remote** tab, then edit the URL |

> **Careful:** `git pull --ff-only` fails instead of creating an unexpected merge commit when your local branch and the remote have diverged. In that case, rebase your local commits onto `origin/main` or merge `origin/main` explicitly, then push.

## Inspect and Undo

Git keeps a full history and a safety net. Prefer these commands in the order listed: inspect first, undo in a way that preserves work, and revert shared commits instead of rewriting them.

```bash
# Visualize branches and commits as a compact graph
git log --oneline --graph --decorate --all

# Show the message, author, and full diff of the most recent commit
git show HEAD

# Annotate every line of a file with the last commit and author that touched it
git blame src/index.html

# Remove a file from the staging area while keeping your edits
git restore --staged src/index.html

# Throw away unstaged changes in a file (this cannot be undone)
git restore src/index.html

# Move the branch back one commit and leave the changes staged
git reset --soft HEAD~1

# Create a new commit that undoes a previous commit; safe on shared branches
git revert HEAD

# Show where HEAD has recently pointed so you can restore commits after a reset
git reflog
```

| Command | GitHub Desktop equivalent |
| --- | --- |
| `git log --oneline --graph --decorate --all` | The **History** tab shows commits for the current branch |
| `git show HEAD` | Select a commit in the **History** tab to review its changes |
| `git blame src/index.html` | **Repository → View on GitHub**, then choose **Blame** on github.com |
| `git restore --staged src/index.html` | Untick the file in the **Changes** tab |
| `git restore src/index.html` | Right-click the file in **Changes → Discard changes…** |
| `git reset --soft HEAD~1` | **Edit → Undo Last Commit**, right after committing |
| `git revert HEAD` | No dedicated button; revert on GitHub or use the terminal |
| `git reflog` | No dedicated view; open the repository in a terminal for reflog recovery |

> **Careful:** `git restore <file>` permanently discards uncommitted edits. Use `git stash push -m "wip: …"` when you might need those changes again. Use `git revert` rather than `git reset` for commits that already exist on a shared branch.

## Stash and Cleanup

Stashing shelves uncommitted work so you can switch context without making a half-finished commit. Cleaning removes untracked files that Git is not protecting.

```bash
# Temporarily shelve uncommitted changes with a descriptive message
git stash push -m "wip: park changes"

# Show every stash entry from newest to oldest
git stash list

# Re-apply the newest stash and remove it from the list
git stash pop

# Re-apply a stash without deleting it from the list
git stash apply stash@{0}

# Delete a single stash entry without applying it
git stash drop stash@{0}

# Permanently delete every stash entry
git stash clear

# Dry run: list untracked files that would be deleted by git clean -fd
git clean -nd

# Fetch updates and remove remote-tracking branches that no longer exist on origin
git fetch --prune
```

| Command | GitHub Desktop equivalent |
| --- | --- |
| `git stash push -m "…"` | Right-click the **Changed files** header → **Stash All Changes** |
| `git stash list` | **Changes** tab → **Stashed Changes** shows the stash for the current branch |
| `git stash pop` | **Stashed Changes → Restore** |
| `git stash apply stash@{0}` | Use the terminal when you want to apply a stash without removing it |
| `git stash drop stash@{0}` | **Stashed Changes → Discard** |
| `git stash clear` | Discard stashes in GitHub Desktop branch by branch |
| `git clean -nd` | No dry-run button; review and delete untracked files in your editor or terminal |
| `git fetch --prune` | **Fetch origin** prunes stale branches automatically |

> **Careful:** Replace `-nd` with `-fd` only after you have read the dry-run list. `git clean -fd` permanently deletes untracked files and directories. GitHub Desktop keeps one stash per branch, so switch to a branch before restoring or discarding its stash.

## Commit Message Quick Reference

This project follows [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). The format is `type(optional-scope)!: imperative summary`, followed by an optional body and footers.

| Type | Use it for | Release impact | Example |
| --- | --- | --- | --- |
| `feat` | A new feature or learning module | MINOR | `feat(commands): add stash filters` |
| `fix` | A bug fix | PATCH | `fix(nav): close mobile menu on Escape` |
| `docs` | Documentation only | None | `docs: expand troubleshooting guide` |
| `style` | Formatting or visual polish without behavior changes | None | `style(css): align quiz option spacing` |
| `refactor` | Restructuring without behavior changes | None | `refactor(js): extract copy helper` |
| `perf` | Performance improvement | None | `perf(js): debounce cheat sheet search` |
| `test` | Tests and validation coverage | None | `test: cover 404 responses` |
| `build` | Build tooling or dependencies | None | `build: add node engines field` |
| `ci` | Continuous integration workflows | None | `ci: run smoke tests on pull requests` |
| `chore` | Maintenance that does not fit elsewhere | None | `chore: initialize repo structure` |
| `revert` | Undo a previous commit | Varies | `revert: undo commit a95d072` |

- Mark a breaking change with `!` after the type or scope, for example `feat(api)!: drop legacy endpoint`, and explain the migration path in a `BREAKING CHANGE:` footer. Breaking changes map to a MAJOR bump.
- Use the imperative mood, lowercase the summary, and leave off the trailing period.
- Keep the first line at 72 characters or fewer and leave a blank line before the body.

## Branch Naming Quick Reference

| Pattern | Example | Use it for |
| --- | --- | --- |
| `feat/<topic>` | `feat/commit-builder` | New features and learning modules |
| `fix/<topic>` | `fix/mobile-nav-focus` | Bug fixes |
| `docs/<topic>` | `docs/pages-setup` | Documentation updates |
| `refactor/<topic>` | `refactor/command-filter` | Internal restructuring |
| `test/<topic>` | `test/link-checker` | Tests and validator coverage |
| `chore/<topic>` | `chore/ci-node-22` | Tooling and maintenance |
| `hotfix/<topic>` | `hotfix/broken-docs-link` | Urgent fixes for `main` |

Use lowercase letters, digits, and hyphens. Keep names short, descriptive, and free of spaces or uppercase characters.

## Merge Strategies at a Glance

| Strategy | History shape | Best for | Command |
| --- | --- | --- | --- |
| Merge commit | Preserves every commit and adds a merge commit | Shared branches where the full context matters | `git merge --no-ff <branch>` |
| Squash merge | Collapses the branch into one commit on the target | Small pull requests with noisy work-in-progress commits | GitHub's **Squash and merge** button |
| Rebase and merge | Replays commits on top of the target without a merge commit | Linear history with reviewable, atomic commits | `git rebase origin/main` |

Whichever strategy a repository uses, never rebase or force-push a shared branch that other people have checked out.

## Related Guides

- [GitHub Desktop Guide](github-desktop-guide.md) — step-by-step visual workflow that matches these commands.
- [Troubleshooting Guide](troubleshooting.md) — fixes for authentication, merge conflicts, rejected pushes, and more.
- [Contributing Guide](../CONTRIBUTING.md) — conventions used in this repository.
- [README](../README.md) — project overview and local setup.

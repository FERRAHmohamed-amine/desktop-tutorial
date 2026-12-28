# GitHub Desktop Guide

GitHub Desktop is a free Git client for Windows and macOS. It wraps the most common Git commands in clear buttons, shows visual diffs, and handles GitHub authentication for you. This guide walks through the same workflow taught in the dashboard, using the exact menu paths and controls you will find in the app.

## Table of Contents

- [Why Use GitHub Desktop](#why-use-github-desktop)
- [Install and Sign In](#install-and-sign-in)
- [Core Concepts Map](#core-concepts-map)
- [Clone This Repository](#clone-this-repository)
- [The Daily Workflow](#the-daily-workflow)
- [Reviewing Changes and Commits](#reviewing-changes-and-commits)
  - [Undo the Last Commit](#undo-the-last-commit)
  - [Discard Changes](#discard-changes)
- [Branching and Merging](#branching-and-merging)
  - [Keep a Branch Current](#keep-a-branch-current)
  - [Resolve Merge Conflicts](#resolve-merge-conflicts)
- [Stashing Work in Progress](#stashing-work-in-progress)
- [Syncing with the Remote](#syncing-with-the-remote)
- [Common Menu Paths](#common-menu-paths)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Desktop to Terminal Dictionary](#desktop-to-terminal-dictionary)
- [Next Steps](#next-steps)

## Why Use GitHub Desktop

- **No memorized commands:** staging, committing, branching, and pushing are buttons and menus.
- **Visible diffs:** the Changes tab highlights exactly what changed in every file before you commit.
- **Built-in authentication:** sign in once and clone, fetch, pull, and push without configuring tokens or SSH keys.
- **Safe undo tools:** **Edit → Undo Last Commit** and **Discard changes** make early mistakes easy to recover from.
- **Confidence building:** the History tab shows the commit graph, so you can see how branches and merges fit together while learning the underlying Git concepts.

GitHub Desktop is a client, not a replacement for Git. Every button runs real Git commands, so the [Git cheat sheet](git-cheatsheet.md) remains useful when you need something the app does not expose.

## Install and Sign In

1. Download GitHub Desktop from [desktop.github.com](https://desktop.github.com/) and install it.
2. Launch the app and choose **Sign in to GitHub.com** (or **Sign in to GitHub Enterprise** if your organization uses Enterprise).
3. Authorize the app in your browser when prompted.
4. On the **Configure Git** screen, confirm the name and email attached to your commits. These should match your GitHub account so contributions are attributed correctly.
5. Skip the tutorial repository if you do not need it, or keep it as a sandbox.

You can change your name and email later from **File → Options → Git** on Windows, or **GitHub Desktop → Settings → Git** on macOS.

## Core Concepts Map

| GitHub Desktop | Git concept | Where to see it |
| --- | --- | --- |
| Changes tab | Working directory and staging area | Lists modified, deleted, added, and untracked files with checkboxes |
| Tick a file | `git add <file>` | Moves that file's changes into the staging area |
| Summary box and **Commit** button | `git commit` | Records the staged snapshot on the current branch |
| Current Branch dropdown | `git branch` and `git switch` | Switches or creates branches |
| History tab | `git log` and `git show` | Shows commits and the diff of a selected commit |
| Fetch origin | `git fetch origin` | Checks GitHub for new commits without moving your branch |
| Pull origin | `git pull` | Downloads remote commits and integrates them into your branch |
| Push origin / Publish branch | `git push` | Uploads your local commits to GitHub |
| Stashed Changes | `git stash` | Shelves uncommitted work for the current branch |

## Clone This Repository

1. Choose **File → Clone repository…** and open the **URL** tab.
2. Paste the repository URL:

   ```text
   https://github.com/FERRAHmohamed-amine/desktop-tutorial.git
   ```

3. Choose a local path, confirm the folder name `desktop-tutorial`, and click **Clone**.
4. Once the clone finishes, open a terminal in the repository with **Repository → Open in Terminal** (on Windows the label matches your configured shell, such as **Open in PowerShell** or **Open in Command Prompt**) and run `npm start` to preview the dashboard at `http://127.0.0.1:4173`.
5. Click **Fetch origin** to check for updates before starting any work.

If the repository does not appear on the **GitHub.com** tab of the clone dialog, sign in again or paste the URL directly on the **URL** tab.

## The Daily Workflow

Follow these seven steps for every change. They mirror the workflow stepper in the dashboard.

1. **Sync `main`.** Select `main` in the **Current Branch** dropdown, then click **Fetch origin** and **Pull origin**. Starting from the latest `main` keeps your pull request free of unrelated commits.
2. **Create a branch.** Choose **Branch → New branch…**, enter a name such as `feat/quiz-reset`, and confirm that `main` is selected as the base. Click **Create branch**.
3. **Make changes and review them.** Edit files in your editor of choice. Return to GitHub Desktop, open the **Changes** tab, and click each file to review its diff.
4. **Stage what belongs together.** Tick the checkbox beside each file you want in this commit. Leave unrelated edits unticked.
5. **Commit.** Write a Conventional Commit summary in the bottom-left box, for example `feat(quiz): add reset button`, add a description if the change needs context, and click **Commit to feat/quiz-reset**.
6. **Publish or push.** Click **Publish branch** the first time you push the branch. On later pushes, click **Push origin**.
7. **Open a pull request and clean up.** Click **Create Pull Request** to open GitHub with a pre-filled comparison. After the pull request is merged, switch to `main`, click **Pull origin**, then delete the merged branch with **Branch → Delete…**.

> **Tip:** Commit early and often on your topic branch. Small commits are easier to review and easier to undo than one large commit at the end.

## Reviewing Changes and Commits

- **Diff view:** select a file in the **Changes** tab to see added, removed, and modified lines side by side with your previous commit.
- **History tab:** view the commits on the current branch, select any commit to inspect its diff, and scroll the commit list to load older history automatically.
- **Context menu on a file:** right-click a changed file to open it in your editor, reveal it in the file manager, or discard its changes.
- **Co-authors and commit details:** the commit summary and description boxes accept multi-line descriptions and recognize `Co-authored-by:` trailers.

### Undo the Last Commit

If your latest commit is unpushed, choose **Edit → Undo Last Commit**. GitHub Desktop moves the branch back one commit and leaves the changes staged in the **Changes** tab, ready for you to edit and commit again.

- Use this to fix a typo in the message, add a forgotten file, or remove a file that should not be in the commit.
- Do not rewrite commits that already exist on a shared branch. If a pushed commit needs to be undone, use **Revert** on GitHub or `git revert` in the terminal, which creates a new commit instead of rewriting history.

### Discard Changes

1. Open the **Changes** tab.
2. Right-click the file whose edits you want to remove.
3. Choose **Discard changes…** and confirm.

Discarding is permanent: the uncommitted edits in that file cannot be recovered. When in doubt, stash the changes instead.

## Branching and Merging

- **Create a branch:** **Branch → New branch…**, name it with a type prefix such as `fix/mobile-nav-focus`, and choose the base branch.
- **Switch branches:** pick the target branch from the **Current Branch** dropdown. Uncommitted changes travel with you if they do not conflict; commit or stash them first when switching context.
- **Rename a branch:** **Branch → Rename branch…** renames the local branch without changing its commits.
- **Merge another branch into the current branch:** check out the branch that should receive the changes, then choose **Branch → Merge into Current Branch…** and select the branch to merge.
- **Rebase the current branch:** choose **Branch → Rebase Current Branch…** to replay your commits on top of another branch. Rebase keeps history linear, but avoid rebasing branches that other people have checked out.
- **Delete a branch:** after a pull request is merged, switch to another branch and choose **Branch → Delete…**. You cannot delete the branch you are currently on.

### Keep a Branch Current

When `main` has moved ahead while you were working, you have two safe options:

| Option | Menu path | Result |
| --- | --- | --- |
| Merge `main` into your branch | **Branch → Update from main** | Merges the latest `main` into your current branch and adds a merge commit if both branches changed |
| Rebase your branch onto `main` | **Branch → Rebase Current Branch…** then choose `main` | Replays your commits on top of the latest `main` for a linear history |

**Update from main** is simply a merge with `main` as the source branch, so it never rewrites commits you have already pushed. Rebasing produces a cleaner history but rewrites your commits; if the branch was already pushed, you will need to force push with lease afterward, and you should only do that on a personal branch.

### Resolve Merge Conflicts

A conflict happens when both branches changed the same lines. When that happens, GitHub Desktop warns you that the merge or rebase will produce conflicts. After you confirm, the conflicted files appear in the **Changes** tab.

1. Start the merge or rebase and confirm the conflict warning.
2. Open the conflicted file in your editor (from GitHub Desktop or directly) and look for the conflict markers:

   ```text
   <<<<<<< HEAD
   content from the branch you are on
   =======
   content from the branch being merged
   >>>>>>> feat/commit-builder
   ```

3. Keep the version you want, combine both versions, or write a new resolution, then delete all three marker lines.
4. Save the file, return to GitHub Desktop, and stage or commit the resolved file as prompted by the app.
5. Repeat for every conflicted file, then finish the merge or rebase.

If you want to cancel instead, open a terminal from **Repository → Open in Terminal** (the Windows label depends on your configured shell) and run `git merge --abort` (or `git rebase --abort` while rebasing). The repository returns to the state before the merge began. See [Troubleshooting](troubleshooting.md) for more conflict scenarios.

## Stashing Work in Progress

Stashing shelves uncommitted changes so you can switch branches or pull updates without making a partial commit.

1. Open the **Changes** tab.
2. Right-click the **Changed files** header and choose **Stash All Changes**, then give the stash a recognizable name when prompted.
3. Later, expand **Stashed Changes** at the bottom of the **Changes** tab.
4. Click **Restore** to bring the stash back into your working directory, or **Discard** to delete it.

GitHub Desktop keeps **one stash per branch**. If you stash work on `feat/quiz-reset`, switch branches, and stash again, each branch keeps its own entry. To keep multiple named stashes at once, or to apply a stash without removing it, use the terminal commands from the [Git cheat sheet](git-cheatsheet.md).

## Syncing with the Remote

| Button | What it does | When to click it |
| --- | --- | --- |
| **Fetch origin** | Downloads new commits and branch updates from GitHub without changing your files | Often, to see what changed on the remote; Desktop also prunes remote-tracking branches that no longer exist |
| **Pull origin** | Fetches and then integrates remote commits into your current branch | When **Fetch origin** reports incoming changes on your branch |
| **Push origin** | Uploads your local commits to the matching remote branch | After committing on a branch that is already published |
| **Publish branch** | Pushes a new local branch to GitHub and sets its upstream | The first time you push a new branch |

If a push is rejected because the remote has commits you do not have, click **Pull origin** first, resolve any conflicts, and then push again. Never force push a shared branch.

## Common Menu Paths

| Action | Menu path |
| --- | --- |
| Create a repository | **File → New repository…** |
| Clone a repository | **File → Clone repository…** |
| Open the repository in a terminal | **Repository → Open in Terminal** (the Windows label matches your configured shell) |
| Open the repository on GitHub | **Repository → View on GitHub** |
| Edit the remote URL | **Repository → Repository settings… → Remote** |
| Change your Git name or email | **File → Options → Git** (Windows) or **GitHub Desktop → Settings → Git** (macOS) |
| Undo the last commit | **Edit → Undo Last Commit** |
| Create, rename, or delete a branch | **Branch → New branch…**, **Rename branch…**, **Delete…** |
| Merge, rebase, or update from `main` | **Branch → Merge into Current Branch…**, **Rebase Current Branch…**, **Update from main** |
| Stash or restore changes | Right-click **Changed files → Stash All Changes**; **Changes → Stashed Changes → Restore** |

## Keyboard Shortcuts

These shortcuts come from GitHub's official GitHub Desktop shortcut reference. On Windows, `Ctrl` is used; on macOS, most shortcuts use `Cmd`, with `Control` used where noted.

| Action | Windows | macOS |
| --- | --- | --- |
| Show all changes before committing | `Ctrl+1` | `Cmd+1` |
| Show commit history | `Ctrl+2` | `Cmd+2` |
| Show all branches | `Ctrl+B` | `Cmd+B` |
| Go to the commit summary field | `Ctrl+G` | `Cmd+G` |
| Commit changes from the summary or description field | `Ctrl+Enter` | `Cmd+Enter` |
| Create a new branch | `Ctrl+Shift+N` | `Shift+Cmd+N` |
| Rename the current branch | `Ctrl+Shift+R` | `Shift+Cmd+R` |
| Delete the current branch | `Ctrl+Shift+D` | `Shift+Cmd+D` |
| Update from the default branch | `Ctrl+Shift+U` | `Shift+Cmd+U` |
| Merge another branch into the current branch | `Ctrl+Shift+M` | `Shift+Cmd+M` |
| Stash current changes | `Ctrl+Shift+S` | `Shift+Cmd+S` |
| Show or hide stashed changes | `Ctrl+H` | `Control+H` |
| Push the latest commits | `Ctrl+P` | `Cmd+P` |
| Pull the latest changes | `Ctrl+Shift+P` | `Shift+Cmd+P` |
| Clone a repository | `Ctrl+Shift+O` | `Shift+Cmd+O` |
| View the repository on GitHub | `Ctrl+Shift+G` | `Shift+Cmd+G` |
| Open the repository in your terminal | `` Ctrl+` `` | `` Control+` `` |
| Open the repository in your editor | `Ctrl+Shift+A` | `Shift+Cmd+A` |
| Show the repository in Explorer or Finder | `Ctrl+Shift+F` | `Shift+Cmd+F` |

## Desktop to Terminal Dictionary

| Task | GitHub Desktop | Terminal equivalent |
| --- | --- | --- |
| Check status | **Changes** tab | `git status` |
| Stage a file | Tick its checkbox | `git add <file>` |
| Commit | Summary box and **Commit to branch** | `git commit -m "type: summary"` |
| Undo last commit | **Edit → Undo Last Commit** | `git reset --soft HEAD~1` |
| Create a branch | **Branch → New branch…** | `git switch -c <branch>` |
| Switch branches | **Current Branch** dropdown | `git switch <branch>` |
| Merge a branch | **Branch → Merge into Current Branch…** | `git merge <branch>` |
| Rebase onto `main` | **Branch → Rebase Current Branch…** | `git fetch origin && git rebase origin/main` |
| Update from `main` | **Branch → Update from main** | `git merge main` |
| Fetch updates | **Fetch origin** | `git fetch origin` |
| Pull updates | **Pull origin** | `git pull --ff-only` |
| Push a new branch | **Publish branch** | `git push -u origin <branch>` |
| Push later commits | **Push origin** | `git push` |
| Stash changes | **Changed files → Stash All Changes** | `git stash push -m "wip: message"` |
| Restore stash | **Stashed Changes → Restore** | `git stash pop` |
| Discard local edits | **Changes → Discard changes…** | `git restore <file>` |

## Next Steps

- Practice the commands in the [Git Cheat Sheet](git-cheatsheet.md) alongside GitHub Desktop to connect buttons with Git concepts.
- Open the dashboard locally with `npm start` and try the workflow stepper and commit builder.
- Read [Troubleshooting](troubleshooting.md) if a sync, merge, or push does not behave as expected.
- Learn the contribution workflow in [CONTRIBUTING.md](../CONTRIBUTING.md) and open your first pull request.

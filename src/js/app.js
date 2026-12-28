/**
 * Git & GitHub Desktop Tutorial Dashboard
 * Vanilla JavaScript, no dependencies, no build step.
 *
 * Modules in this file:
 *   1. Content data (workflow steps, cheat sheet commands, quiz questions)
 *   2. Shared helpers (escaping, clipboard, toast notifications)
 *   3. Theme switching with localStorage persistence
 *   4. Responsive navigation, scroll spy, and back-to-top button
 *   5. Interactive Git workflow stepper
 *   6. Searchable and filterable command cheat sheet
 *   7. Commit message builder
 *   8. Knowledge check quiz
 */
"use strict";

/* -------------------------------------------------------------------------- */
/* 1. Content data                                                            */
/* -------------------------------------------------------------------------- */

const WORKFLOW_STEPS = [
  {
    label: "Sync main",
    title: "Start from an up-to-date main branch",
    badge: "Sync",
    description:
      "Before writing any code, make sure your local main matches GitHub so your branch starts from the latest work.",
    command: "git switch main && git pull --ff-only",
    desktop: "Choose main from the Current Branch dropdown, then click Pull origin.",
    happens:
      "The --ff-only flag fast-forwards main and stops safely if your local history has diverged, so you never create an accidental merge commit.",
    tip: "Always branch from a fresh main so your pull request contains only your changes.",
  },
  {
    label: "Create branch",
    title: "Create a focused feature branch",
    badge: "Branching",
    description:
      "Give each task its own branch. A short, typed name keeps the branch list readable and signals the kind of change you are making.",
    command: "git switch -c feat/commit-builder",
    desktop: "Branch → New branch…, name it feat/commit-builder, and confirm main as the base branch.",
    happens:
      "Git creates a new branch pointer at the current commit and moves HEAD to it. main stays exactly where it was.",
    tip: "Use prefixes such as feat/, fix/, docs/, or chore/ followed by lowercase hyphenated words.",
  },
  {
    label: "Stage changes",
    title: "Make changes and stage them",
    badge: "Staging",
    description:
      "Edit your files, review the diff, then move only the changes that belong together into the staging area.",
    command: "git add .",
    desktop: "Open the Changes tab and tick the files you want to include in the commit.",
    happens:
      "Staging copies your selected changes into the index, the exact snapshot that the next commit will record.",
    tip: "Prefer git add <file> when you only want to commit part of your work, and keep unrelated changes out of the same commit.",
  },
  {
    label: "Commit",
    title: "Write a Conventional Commit",
    badge: "Commit",
    description:
      "A commit is a labeled snapshot. Its message should explain the intent of the change in a way both teammates and release tools can parse.",
    command: 'git commit -m "feat(commits): add live commit message builder"',
    desktop: "Type the summary in the bottom-left box and click Commit to feat/commit-builder.",
    happens:
      "Git stores the staged snapshot as a new commit with your name, email, timestamp, and message.",
    tip: "Use type(scope): imperative summary. The commit builder in the Commits section helps you compose one.",
  },
  {
    label: "Push",
    title: "Push the branch to GitHub",
    badge: "Remote",
    description:
      "Publish your branch so teammates can see it and continuous integration can start running checks.",
    command: "git push -u origin feat/commit-builder",
    desktop: "Click Publish branch on the first push; later pushes use Push origin.",
    happens:
      "The branch and its commits are uploaded to origin. The -u flag sets the upstream so future pushes only need git push.",
    tip: "Push early and often. Small pushes protect your work and keep feedback loops short.",
  },
  {
    label: "Pull request",
    title: "Open a pull request",
    badge: "Review",
    description:
      "Ask for feedback by comparing your branch with main. A good description explains what changed, why, and how it was tested.",
    command: "gh pr create --fill",
    desktop: "Click Create Pull Request to open GitHub with the comparison pre-filled.",
    happens:
      "GitHub runs workflow checks, requests reviews, and shows the diff. The --fill flag reuses your commit subject and body.",
    tip: "Link related issues, for example Closes #12, and include screenshots for interface changes.",
  },
  {
    label: "Merge & clean",
    title: "Review, merge, and clean up",
    badge: "Merge",
    description:
      "Once checks pass and reviewers approve, merge the pull request and bring your local repository back in sync.",
    command: "git switch main && git pull --ff-only && git branch -d feat/commit-builder",
    desktop: "Merge on GitHub, switch to main, click Pull origin, then delete the branch from the Branch menu.",
    happens:
      "GitHub merges the pull request into main. Locally, main fast-forwards and the merged branch pointer is removed.",
    tip: "Delete branches after every merge to keep the branch dropdown short and easy to scan.",
  },
];

const COMMAND_CATEGORIES = [
  { id: "setup", label: "Setup & config", tag: "Setup" },
  { id: "everyday", label: "Everyday workflow", tag: "Everyday" },
  { id: "branching", label: "Branching & merging", tag: "Branching" },
  { id: "remote", label: "Remotes & syncing", tag: "Remotes" },
  { id: "history", label: "Inspect & undo", tag: "Inspect" },
  { id: "stash", label: "Stash & cleanup", tag: "Stash" },
];

const COMMANDS = [
  // Setup & configuration
  {
    category: "setup",
    title: "Set your Git name",
    command: 'git config --global user.name "FERRAH Mohamed Amine"',
    description: "Attach your name to every commit you create on this machine.",
    desktop: "Editable from GitHub Desktop → Options → Git.",
  },
  {
    category: "setup",
    title: "Set your Git email",
    command: 'git config --global user.email "you@example.com"',
    description: "Use an email linked to your GitHub account so commits are attributed to you.",
    desktop: "Editable from GitHub Desktop → Options → Git.",
  },
  {
    category: "setup",
    title: "Check your configuration",
    command: "git config --list --show-origin",
    description: "Review every active setting and the file that defines it.",
    desktop: "",
  },
  {
    category: "setup",
    title: "Start a new repository",
    command: "git init",
    description: "Turn the current folder into a Git repository with a hidden .git directory.",
    desktop: "File → New repository… creates a folder, repository, and README in one step.",
  },
  {
    category: "setup",
    title: "Clone a repository",
    command: "git clone https://github.com/FERRAHmohamed-amine/desktop-tutorial.git",
    description: "Download the full project with its history and connect it to origin.",
    desktop: "File → Clone repository… → URL tab.",
  },
  {
    category: "setup",
    title: "Choose the default branch name",
    command: "git config --global init.defaultBranch main",
    description: "Make main the starting branch for every new repository you create.",
    desktop: "",
  },

  // Everyday workflow
  {
    category: "everyday",
    title: "Check what changed",
    command: "git status",
    description: "See staged, unstaged, and untracked files at a glance before you commit.",
    desktop: "The Changes tab lists every modified and untracked file.",
  },
  {
    category: "everyday",
    title: "Review unstaged edits",
    command: "git diff",
    description: "Show line-by-line changes that are in your working directory but not staged yet.",
    desktop: "Select a file in the Changes tab to view its diff.",
  },
  {
    category: "everyday",
    title: "Review staged edits",
    command: "git diff --staged",
    description: "Preview exactly what will be recorded in your next commit.",
    desktop: "Inspect the ticked files in the Changes tab before committing.",
  },
  {
    category: "everyday",
    title: "Stage one file",
    command: "git add src/index.html",
    description: "Add a single file to the staging area for the next commit.",
    desktop: "Tick the checkbox next to src/index.html in the Changes tab.",
  },
  {
    category: "everyday",
    title: "Stage everything",
    command: "git add .",
    description: "Stage all modified, deleted, and untracked files under the current directory.",
    desktop: "Keep the top checkbox selected so all changes are included.",
  },
  {
    category: "everyday",
    title: "Commit staged changes",
    command: 'git commit -m "feat: add tutorial dashboard"',
    description: "Record a snapshot with a clear Conventional Commit message.",
    desktop: "Write a summary and click Commit to <branch>.",
  },
  {
    category: "everyday",
    title: "Stage and commit tracked files",
    command: 'git commit -am "fix: correct typo in footer"',
    description: "Stage modified tracked files and commit them in one step. New files still need git add.",
    desktop: "Tick the files, then commit. Desktop has no combined -am shortcut.",
  },
  {
    category: "everyday",
    title: "Amend the latest commit",
    command: "git commit --amend --no-edit",
    description: "Fold staged changes into the previous commit without editing its message. Avoid amending commits you already pushed.",
    desktop: "Edit → Undo Last Commit, then commit again with the extra files.",
  },

  // Branching & merging
  {
    category: "branching",
    title: "List branches",
    command: "git branch -a",
    description: "Show local branches plus remote-tracking branches.",
    desktop: "Open the Current Branch dropdown to browse branches.",
  },
  {
    category: "branching",
    title: "Create and switch",
    command: "git switch -c feat/commit-builder",
    description: "Create a feature branch from the current commit and move to it immediately.",
    desktop: "Branch → New branch… with main selected as the base.",
  },
  {
    category: "branching",
    title: "Switch branches",
    command: "git switch main",
    description: "Move the working directory to an existing branch.",
    desktop: "Pick the branch from the Current Branch dropdown.",
  },
  {
    category: "branching",
    title: "Rename the current branch",
    command: "git branch -m feat/commit-message-builder",
    description: "Rename the branch you are on without changing its commits.",
    desktop: "Branch → Rename branch…",
  },
  {
    category: "branching",
    title: "Merge a branch",
    command: "git merge feat/commit-builder",
    description: "Combine another branch into the branch you currently have checked out.",
    desktop: "Branch → Merge into Current Branch…",
  },
  {
    category: "branching",
    title: "Rebase onto main",
    command: "git fetch origin && git rebase origin/main",
    description: "Replay your branch commits on top of the latest remote main for a linear history.",
    desktop: "Fetch origin, then Branch → Rebase Current Branch…",
  },
  {
    category: "branching",
    title: "Delete a merged branch",
    command: "git branch -d feat/commit-builder",
    description: "Safely remove a local branch that has already been merged.",
    desktop: "Branch → Delete… after the pull request is merged.",
  },
  {
    category: "branching",
    title: "Abort a conflicted merge",
    command: "git merge --abort",
    description: "Cancel an in-progress merge and restore the branch to its pre-merge state.",
    desktop: "",
  },

  // Remotes & syncing
  {
    category: "remote",
    title: "Show remotes",
    command: "git remote -v",
    description: "List remote names and the URLs they point to. The default remote is called origin.",
    desktop: "Repository → Repository settings… → Remote tab.",
  },
  {
    category: "remote",
    title: "Fetch without merging",
    command: "git fetch origin",
    description: "Download new commits from the remote while leaving your working branch untouched.",
    desktop: "Fetch origin in the toolbar (Desktop also prunes stale branches).",
  },
  {
    category: "remote",
    title: "Pull the latest changes",
    command: "git pull --ff-only",
    description: "Fetch and fast-forward your branch. Stops safely when the histories have diverged.",
    desktop: "Pull origin in the toolbar.",
  },
  {
    category: "remote",
    title: "Publish a new branch",
    command: "git push -u origin feat/commit-builder",
    description: "Push the branch and set its upstream so later pushes only need git push.",
    desktop: "Publish branch on the first push.",
  },
  {
    category: "remote",
    title: "Push later commits",
    command: "git push",
    description: "Send new local commits to the upstream branch.",
    desktop: "Push origin in the toolbar.",
  },
  {
    category: "remote",
    title: "Switch origin to SSH",
    command: "git remote set-url origin git@github.com:FERRAHmohamed-amine/desktop-tutorial.git",
    description: "Change the origin URL, for example from HTTPS to SSH.",
    desktop: "Repository → Repository settings… → Remote tab → edit the URL.",
  },

  // Inspect & undo
  {
    category: "history",
    title: "View compact history",
    command: "git log --oneline --graph --decorate --all",
    description: "Visualize branches and commits as a compact graph.",
    desktop: "The History tab shows commits for the current branch.",
  },
  {
    category: "history",
    title: "Inspect the latest commit",
    command: "git show HEAD",
    description: "Show the message, author, and full diff of the most recent commit.",
    desktop: "Select a commit in the History tab to review its changes.",
  },
  {
    category: "history",
    title: "See who changed each line",
    command: "git blame src/index.html",
    description: "Annotate every line of a file with the last commit and author that touched it.",
    desktop: "Use Repository → View on GitHub, then choose Blame on github.com.",
  },
  {
    category: "history",
    title: "Unstage a file",
    command: "git restore --staged src/index.html",
    description: "Remove a file from the staging area while keeping your edits.",
    desktop: "Untick the file in the Changes tab.",
  },
  {
    category: "history",
    title: "Discard local edits",
    command: "git restore src/index.html",
    description: "Throw away unstaged changes in a file. This cannot be undone.",
    desktop: "Right-click the file in Changes → Discard changes…",
  },
  {
    category: "history",
    title: "Undo the last commit, keep changes",
    command: "git reset --soft HEAD~1",
    description: "Move the branch back one commit and leave the changes staged.",
    desktop: "Edit → Undo Last Commit, right after committing.",
  },
  {
    category: "history",
    title: "Revert a pushed commit safely",
    command: "git revert HEAD",
    description: "Create a new commit that undoes a previous commit. Safe to use on shared branches.",
    desktop: "No dedicated button: revert on GitHub or use the terminal.",
  },
  {
    category: "history",
    title: "Recover a lost commit",
    command: "git reflog",
    description: "Show where HEAD has recently pointed so you can restore commits after a reset.",
    desktop: "Open the repository in a terminal when you need reflog recovery.",
  },

  // Stash & cleanup
  {
    category: "stash",
    title: "Stash work in progress",
    command: 'git stash push -m "wip: park changes"',
    description: "Temporarily shelve uncommitted changes so you can switch context safely.",
    desktop: "Right-click the changed files header → Stash All Changes.",
  },
  {
    category: "stash",
    title: "List stashes",
    command: "git stash list",
    description: "Show every stash entry from newest to oldest.",
    desktop: "Changes tab → Stashed Changes shows the stash for the current branch.",
  },
  {
    category: "stash",
    title: "Restore the latest stash",
    command: "git stash pop",
    description: "Re-apply the newest stash and remove it from the stash list.",
    desktop: "Stashed Changes → Restore.",
  },
  {
    category: "stash",
    title: "Apply a stash and keep it",
    command: "git stash apply stash@{0}",
    description: "Re-apply a stash without deleting it from the list.",
    desktop: "Use the terminal when you want to apply a stash without removing it.",
  },
  {
    category: "stash",
    title: "Drop one stash",
    command: "git stash drop stash@{0}",
    description: "Delete a single stash entry without applying it.",
    desktop: "Stashed Changes → Discard.",
  },
  {
    category: "stash",
    title: "Clear all stashes",
    command: "git stash clear",
    description: "Permanently delete every stash entry.",
    desktop: "Discard stashes in GitHub Desktop branch by branch.",
  },
  {
    category: "stash",
    title: "Preview untracked files to clean",
    command: "git clean -nd",
    description: "Dry run: list untracked files that would be deleted. Replace -nd with -fd to remove them.",
    desktop: "No dry-run button: delete unwanted untracked files from your editor or terminal.",
  },
  {
    category: "stash",
    title: "Prune stale remote branches",
    command: "git fetch --prune",
    description: "Fetch updates and remove remote-tracking branches that no longer exist on origin.",
    desktop: "Fetch origin prunes stale branches automatically.",
  },
];

const QUIZ_QUESTIONS = [
  {
    prompt: "Which command moves your edits into the staging area?",
    mono: true,
    options: ['git commit -m "feat: stage edits"', "git add .", "git push", "git status"],
    correctIndex: 1,
    explanation:
      "git add copies changes from the working directory into the staging area, where they wait for the next commit.",
  },
  {
    prompt: "Which branch name follows the conventions taught in this guide?",
    mono: true,
    options: ["DarkModeToggle", "fix_issue#12", "feat/dark-mode-toggle", "new-branch-2"],
    correctIndex: 2,
    explanation:
      "Lowercase, hyphen-separated, and prefixed with a type. feat/dark-mode-toggle describes both the kind of change and the area it touches.",
  },
  {
    prompt: "Under Semantic Versioning, which commit triggers a MINOR version bump?",
    mono: true,
    options: [
      "fix(quiz): correct a typo in Q2",
      "feat(quiz): add answer explanations",
      "docs: update the quiz guide",
      "chore: reformat quiz data",
    ],
    correctIndex: 1,
    explanation:
      "The feat type adds backwards-compatible functionality, which maps to a MINOR bump. Fixes map to PATCH, while docs and chore do not trigger a release on their own.",
  },
  {
    prompt: "Which commit message is formatted correctly?",
    mono: true,
    options: [
      "Fixed the mobile menu issue.",
      "fix: Fixed the mobile menu.",
      "Fix(nav) - close mobile menu",
      "fix(nav): close mobile menu on Escape",
    ],
    correctIndex: 3,
    explanation:
      "Conventional Commits use type(scope): description with a lowercase, imperative description and no trailing period.",
  },
  {
    prompt: "In GitHub Desktop, which button sends your local commits to GitHub?",
    mono: false,
    options: ["Fetch origin", "Push origin", "Pull origin", "Commit to main"],
    correctIndex: 1,
    explanation:
      "Push origin uploads local commits to the remote branch. Fetch only checks for remote changes, and Pull brings them into your branch.",
  },
];

const COMMIT_DEFAULTS = {
  type: "feat",
  scope: "commits",
  description: "add live commit message builder",
  body: "",
  breaking: false,
};

const IMPACT_META = {
  major: { label: "MAJOR bump", className: "badge-major" },
  minor: { label: "MINOR bump", className: "badge-minor" },
  patch: { label: "PATCH bump", className: "badge-patch" },
  none: { label: "No release bump", className: "badge-none" },
};

const THEME_STORAGE_KEY = "git-dashboard-theme";
const THEME_COLORS = { light: "#f5f7fb", dark: "#0b1120" };

/* -------------------------------------------------------------------------- */
/* 2. Shared helpers                                                          */
/* -------------------------------------------------------------------------- */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

function copyIconMarkup() {
  return [
    '<svg class="icon icon-copy" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>',
    '<svg class="icon icon-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>',
  ].join("");
}

let toastTimer = null;

function showToast(message) {
  const toast = $("#toast");
  if (!toast) {
    return;
  }

  toast.textContent = "";
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  window.requestAnimationFrame(() => {
    toast.textContent = message;
  });
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
}

function legacyCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-1000px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);

  const selection = document.getSelection();
  const previousRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0).cloneRange() : null;

  textarea.select();
  textarea.setSelectionRange(0, textarea.value.length);

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch (error) {
    copied = false;
  }

  textarea.remove();

  if (previousRange && selection) {
    selection.removeAllRanges();
    selection.addRange(previousRange);
  }

  return copied;
}

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      // Fall back to the legacy path below (for example on file:// pages).
    }
  }
  return legacyCopy(text);
}

async function handleCopy(button, text) {
  if (!text) {
    return;
  }

  const copied = await copyText(text);
  if (!copied) {
    showToast("Clipboard access was blocked. Select the text and copy it manually.");
    return;
  }

  const label = button.querySelector("span");
  if (label) {
    if (!button.dataset.originalLabel) {
      button.dataset.originalLabel = label.textContent;
    }
    label.textContent = "Copied!";
  }

  button.classList.add("is-copied");
  window.clearTimeout(button.copyResetTimer);
  button.copyResetTimer = window.setTimeout(() => {
    button.classList.remove("is-copied");
    if (label) {
      label.textContent = button.dataset.originalLabel || "Copy";
    }
  }, 1800);

  const firstLine = text.split("\n")[0];
  const preview = firstLine.length > 46 ? `${firstLine.slice(0, 45)}…` : firstLine;
  showToast(`Copied to clipboard: ${preview}`);
}

/* -------------------------------------------------------------------------- */
/* 3. Theme switching                                                         */
/* -------------------------------------------------------------------------- */

function readStoredTheme() {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch (error) {
    return null;
  }
}

function getSystemTheme() {
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function applyTheme(theme, options = {}) {
  const nextTheme = theme === "dark" ? "dark" : "light";
  const root = document.documentElement;

  root.dataset.theme = nextTheme;
  root.style.colorScheme = nextTheme;

  const toggle = $("#theme-toggle");
  if (toggle) {
    const target = nextTheme === "dark" ? "light" : "dark";
    const label = `Switch to ${target} theme`;
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("title", label);
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", THEME_COLORS[nextTheme]);
  }

  if (options.persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (error) {
      // Storage can be unavailable in private browsing; the theme still applies.
    }
  }
}

function initializeTheme() {
  applyTheme(readStoredTheme() || getSystemTheme());

  const toggle = $("#theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark", { persist: true });
    });
  }

  const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  if (media) {
    const handleSystemChange = (event) => {
      if (!readStoredTheme()) {
        applyTheme(event.matches ? "dark" : "light");
      }
    };
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", handleSystemChange);
    } else if (typeof media.addListener === "function") {
      media.addListener(handleSystemChange);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* 4. Navigation, scroll spy, and back-to-top button                          */
/* -------------------------------------------------------------------------- */

function initializeNavigation() {
  const header = $(".site-header");
  const toggle = $("#nav-toggle");
  const nav = $("#site-nav");

  if (!header || !toggle || !nav) {
    return;
  }

  const setMenuOpen = (open) => {
    header.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  };

  toggle.addEventListener("click", () => {
    setMenuOpen(!header.classList.contains("nav-open"));
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("nav-open")) {
      setMenuOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (header.classList.contains("nav-open") && !header.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  const desktopQuery = window.matchMedia ? window.matchMedia("(min-width: 921px)") : null;
  if (desktopQuery) {
    const closeOnDesktop = (event) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };
    if (typeof desktopQuery.addEventListener === "function") {
      desktopQuery.addEventListener("change", closeOnDesktop);
    } else if (typeof desktopQuery.addListener === "function") {
      desktopQuery.addListener(closeOnDesktop);
    }
  }
}

function initializeScrollEffects() {
  const header = $(".site-header");
  const backToTop = $("#back-to-top");
  const navLinks = $$("#site-nav a[href^='#']");
  const sections = navLinks
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  const reducedMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  const update = () => {
    const headerOffset = (header ? header.offsetHeight : 0) + 96;
    let activeId = sections.length > 0 ? sections[0].id : null;

    for (const section of sections) {
      if (section.getBoundingClientRect().top <= headerOffset) {
        activeId = section.id;
      }
    }

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom && sections.length > 0) {
      activeId = sections[sections.length - 1].id;
    }

    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${activeId}`) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (backToTop) {
      backToTop.hidden = window.scrollY < 600;
    }
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) {
      return;
    }
    ticking = true;
    window.requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      const smooth = !(reducedMotion && reducedMotion.matches);
      window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
      const brand = $(".site-header .brand");
      if (brand) {
        brand.focus({ preventScroll: true });
      }
    });
  }

  update();
}

/* -------------------------------------------------------------------------- */
/* 5. Interactive Git workflow stepper                                        */
/* -------------------------------------------------------------------------- */

let activeWorkflowStep = 0;

function renderWorkflowPanel(panel, index) {
  const step = WORKFLOW_STEPS[index];
  panel.setAttribute("aria-labelledby", `workflow-tab-${index}`);
  panel.innerHTML = [
    '<div class="panel-head">',
    "  <div>",
    `    <p class="panel-kicker">Step ${index + 1} of ${WORKFLOW_STEPS.length}</p>`,
    `    <h3>${escapeHtml(step.title)}</h3>`,
    "  </div>",
    `  <span class="badge badge-minor">${escapeHtml(step.badge)}</span>`,
    "</div>",
    `<p class="panel-description">${escapeHtml(step.description)}</p>`,
    '<div class="code-block">',
    `  <pre><code>${escapeHtml(step.command)}</code></pre>`,
    `  <button class="copy-btn" type="button" aria-label="Copy command: ${escapeHtml(step.command)}">${copyIconMarkup()}<span>Copy</span></button>`,
    "</div>",
    '<div class="panel-meta">',
    '  <div class="panel-meta-item">',
    '    <span class="meta-label">GitHub Desktop</span>',
    `    <p>${escapeHtml(step.desktop)}</p>`,
    "  </div>",
    '  <div class="panel-meta-item">',
    '    <span class="meta-label">What happens</span>',
    `    <p>${escapeHtml(step.happens)}</p>`,
    "  </div>",
    "</div>",
    `<p class="panel-tip"><strong>Pro tip:</strong> ${escapeHtml(step.tip)}</p>`,
  ].join("\n");
}

function initializeWorkflow() {
  const stepsHost = $("#workflow-steps");
  const panel = $("#workflow-panel");

  if (!stepsHost || !panel) {
    return;
  }

  stepsHost.innerHTML = WORKFLOW_STEPS.map((step, index) => {
    const selected = index === 0;
    return [
      `<button class="workflow-tab" type="button" role="tab" id="workflow-tab-${index}"`,
      ` aria-controls="workflow-panel" aria-selected="${selected}" tabindex="${selected ? "0" : "-1"}" data-step="${index}">`,
      `<span class="workflow-tab-num" aria-hidden="true">${index + 1}</span>`,
      `<span class="workflow-tab-label">${escapeHtml(step.label)}</span>`,
      "</button>",
    ].join("");
  }).join("");

  const tabs = $$(".workflow-tab", stepsHost);

  const selectStep = (index, options = {}) => {
    activeWorkflowStep = (index + WORKFLOW_STEPS.length) % WORKFLOW_STEPS.length;

    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === activeWorkflowStep;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && options.focus) {
        tab.focus();
      }
    });

    renderWorkflowPanel(panel, activeWorkflowStep);
  };

  stepsHost.addEventListener("click", (event) => {
    const tab = event.target.closest(".workflow-tab");
    if (tab) {
      selectStep(Number(tab.dataset.step));
    }
  });

  stepsHost.addEventListener("keydown", (event) => {
    const navigationKeys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!navigationKeys.includes(event.key)) {
      return;
    }

    event.preventDefault();
    let nextStep = activeWorkflowStep;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextStep = activeWorkflowStep + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextStep = activeWorkflowStep - 1;
    } else if (event.key === "Home") {
      nextStep = 0;
    } else if (event.key === "End") {
      nextStep = WORKFLOW_STEPS.length - 1;
    }

    selectStep(nextStep, { focus: true });
  });

  selectStep(0);
}

/* -------------------------------------------------------------------------- */
/* 6. Command cheat sheet                                                     */
/* -------------------------------------------------------------------------- */

const commandState = { category: "all", query: "" };

function getCategoryMeta(categoryId) {
  return (
    COMMAND_CATEGORIES.find((category) => category.id === categoryId) || {
      label: categoryId,
      tag: categoryId,
    }
  );
}

function getFilteredCommands() {
  const terms = commandState.query.split(/\s+/).filter(Boolean);

  return COMMANDS.filter((command) => {
    if (commandState.category !== "all" && command.category !== commandState.category) {
      return false;
    }

    if (terms.length === 0) {
      return true;
    }

    const haystack = [
      command.title,
      command.command,
      command.description,
      command.desktop,
      getCategoryMeta(command.category).label,
    ]
      .join(" ")
      .toLowerCase();

    return terms.every((term) => haystack.includes(term));
  });
}

function renderCommands() {
  const grid = $("#command-grid");
  const count = $("#command-count");

  if (!grid) {
    return;
  }

  const results = getFilteredCommands();
  const scopeLabel =
    commandState.category === "all"
      ? "all categories"
      : getCategoryMeta(commandState.category).label.toLowerCase();

  if (count) {
    count.textContent =
      results.length === 0
        ? `No commands match your filters in ${scopeLabel}.`
        : `Showing ${results.length} of ${COMMANDS.length} commands in ${scopeLabel}.`;
  }

  if (results.length === 0) {
    grid.innerHTML = [
      '<div class="empty-state card">',
      '  <span class="empty-icon" aria-hidden="true">',
      '    <svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>',
      "  </span>",
      "  <h3>No commands found</h3>",
      '  <p>Try a shorter keyword such as "branch", "undo", or "push", or clear the active filters.</p>',
      '  <button class="button button-secondary" type="button" data-action="clear-filters">Clear filters</button>',
      "</div>",
    ].join("\n");
    return;
  }

  grid.innerHTML = results
    .map((command) => {
      const meta = getCategoryMeta(command.category);
      const desktopHint = command.desktop
        ? [
            '<p class="command-desktop">',
            '  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8" /><path d="M12 16v4" /></svg>',
            `  <span><strong>GitHub Desktop:</strong> ${escapeHtml(command.desktop)}</span>`,
            "</p>",
          ].join("")
        : "";

      return [
        '<article class="command-card">',
        '  <div class="command-head">',
        `    <h3>${escapeHtml(command.title)}</h3>`,
        `    <span class="command-tag">${escapeHtml(meta.tag)}</span>`,
        "  </div>",
        `  <p class="command-desc">${escapeHtml(command.description)}</p>`,
        '  <div class="code-block">',
        `    <pre><code>${escapeHtml(command.command)}</code></pre>`,
        `    <button class="copy-btn" type="button" aria-label="Copy command: ${escapeHtml(command.command)}">${copyIconMarkup()}<span>Copy</span></button>`,
        "  </div>",
        `  ${desktopHint}`,
        "</article>",
      ].join("\n");
    })
    .join("\n");
}

function initializeCommands() {
  const filtersHost = $("#command-filters");
  const searchInput = $("#command-search");
  const grid = $("#command-grid");

  if (!filtersHost || !searchInput || !grid) {
    return;
  }

  const filterOptions = [
    { id: "all", label: "All", count: COMMANDS.length },
    ...COMMAND_CATEGORIES.map((category) => ({
      id: category.id,
      label: category.label,
      count: COMMANDS.filter((command) => command.category === category.id).length,
    })),
  ];

  filtersHost.innerHTML = filterOptions
    .map(
      (option) =>
        `<button class="chip" type="button" data-category="${option.id}" aria-pressed="${option.id === "all"}">${escapeHtml(option.label)} <span class="chip-count">${option.count}</span></button>`,
    )
    .join("");

  const chips = $$(".chip", filtersHost);

  const syncChips = () => {
    chips.forEach((chip) => {
      chip.setAttribute("aria-pressed", String(chip.dataset.category === commandState.category));
    });
  };

  filtersHost.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip");
    if (!chip) {
      return;
    }
    commandState.category = chip.dataset.category;
    syncChips();
    renderCommands();
  });

  let searchTimer = null;
  const applySearch = () => {
    commandState.query = searchInput.value.trim().toLowerCase();
    renderCommands();
  };

  searchInput.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(applySearch, 70);
  });

  searchInput.addEventListener("search", () => {
    window.clearTimeout(searchTimer);
    applySearch();
  });

  const clearFilters = () => {
    commandState.category = "all";
    commandState.query = "";
    searchInput.value = "";
    syncChips();
    renderCommands();
    searchInput.focus();
  };

  grid.addEventListener("click", (event) => {
    if (event.target.closest('[data-action="clear-filters"]')) {
      clearFilters();
    }
  });

  renderCommands();
}

function initializeCopyButtons() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".copy-btn");
    if (!button) {
      return;
    }

    let text = "";

    if (button.id === "cb-copy") {
      text = buildCommitMessage().message;
    } else {
      const block = button.closest(".code-block");
      const code = block ? block.querySelector("code") : null;
      text = code ? code.textContent : "";
    }

    handleCopy(button, text);
  });
}

/* -------------------------------------------------------------------------- */
/* 7. Commit message builder                                                  */
/* -------------------------------------------------------------------------- */

function normalizeScope(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildCommitMessage() {
  const type = $("#cb-type") ? $("#cb-type").value : COMMIT_DEFAULTS.type;
  const scope = normalizeScope($("#cb-scope") ? $("#cb-scope").value : "");
  const description = ($("#cb-description") ? $("#cb-description").value : "")
    .trim()
    .replace(/\s+/g, " ");
  const body = ($("#cb-body") ? $("#cb-body").value : "").trim();
  const breaking = Boolean($("#cb-breaking") && $("#cb-breaking").checked);

  const headerPrefix = `${type}${scope ? `(${scope})` : ""}${breaking ? "!" : ""}: `;
  const headerText = description || "<short imperative description>";
  const message = body
    ? `${headerPrefix}${headerText}\n\n${body}`
    : `${headerPrefix}${headerText}`;

  let impact = "none";
  if (breaking) {
    impact = "major";
  } else if (type === "feat") {
    impact = "minor";
  } else if (type === "fix") {
    impact = "patch";
  }

  return {
    type,
    scope,
    description,
    body,
    breaking,
    impact,
    message,
    headerLength: headerPrefix.length + description.length,
  };
}

function getCommitNudge(result) {
  if (!result.description) {
    return "Add a short description to finish the message.";
  }
  if (result.headerLength > 72) {
    return "Subject is over 72 characters — tighten it up.";
  }
  if (/[.!?]$/.test(result.description)) {
    return "Drop the trailing punctuation.";
  }
  if (/^[A-Z]/.test(result.description)) {
    return "Start the description with a lowercase verb.";
  }
  if (result.breaking) {
    return "Add a BREAKING CHANGE: footer describing the migration path.";
  }
  return "";
}

function updateCommitPreview() {
  const result = buildCommitMessage();

  const preview = $("#commit-preview code");
  if (preview) {
    preview.textContent = result.message;
  }

  const impact = $("#cb-impact");
  if (impact) {
    const meta = IMPACT_META[result.impact];
    impact.textContent = meta.label;
    impact.className = `semver-badge ${meta.className}`;
  }

  const length = $("#cb-length");
  if (length) {
    length.textContent = `${result.headerLength}/72 characters`;
    length.classList.toggle("is-over", result.headerLength > 72);
  }

  const nudge = $("#cb-nudge");
  if (nudge) {
    nudge.textContent = getCommitNudge(result);
  }
}

function initializeCommitBuilder() {
  const form = $("#commit-form");
  if (!form) {
    return;
  }

  const handleChange = () => updateCommitPreview();
  form.addEventListener("input", handleChange);
  form.addEventListener("change", handleChange);
  form.addEventListener("submit", (event) => event.preventDefault());

  const resetButton = $("#cb-reset");
  if (resetButton) {
    resetButton.addEventListener("click", () => {
      form.reset();
      $("#cb-type").value = COMMIT_DEFAULTS.type;
      $("#cb-scope").value = COMMIT_DEFAULTS.scope;
      $("#cb-description").value = COMMIT_DEFAULTS.description;
      $("#cb-body").value = COMMIT_DEFAULTS.body;
      $("#cb-breaking").checked = COMMIT_DEFAULTS.breaking;
      updateCommitPreview();
      showToast("Commit builder reset to the example.");
    });
  }

  updateCommitPreview();
}

/* -------------------------------------------------------------------------- */
/* 8. Knowledge check quiz                                                    */
/* -------------------------------------------------------------------------- */

const quizState = {
  answers: new Array(QUIZ_QUESTIONS.length).fill(null),
};

function renderQuiz() {
  const list = $("#quiz-list");
  if (!list) {
    return;
  }

  list.innerHTML = QUIZ_QUESTIONS.map((question, questionIndex) => {
    const options = question.options
      .map((option, optionIndex) => {
        const letter = String.fromCharCode(65 + optionIndex);
        const content = question.mono
          ? `<code>${escapeHtml(option)}</code>`
          : `<span>${escapeHtml(option)}</span>`;
        return [
          `<button class="quiz-option" type="button" data-question="${questionIndex}" data-option="${optionIndex}" aria-pressed="false">`,
          `  <span class="option-key" aria-hidden="true">${letter}</span>`,
          `  <span class="option-text">${content}</span>`,
          "</button>",
        ].join("\n");
      })
      .join("\n");

    return [
      `<article class="quiz-card" data-question="${questionIndex}">`,
      `  <h3 class="quiz-question" id="quiz-q-${questionIndex}">`,
      `    <span class="quiz-number" aria-hidden="true">Q${questionIndex + 1}</span>`,
      `    <span>${escapeHtml(question.prompt)}</span>`,
      "  </h3>",
      `  <div class="quiz-options" role="group" aria-labelledby="quiz-q-${questionIndex}">`,
      options,
      "  </div>",
      '  <p class="quiz-feedback" role="status"></p>',
      "</article>",
    ].join("\n");
  }).join("\n");
}

function updateQuizCard(questionIndex) {
  const list = $("#quiz-list");
  if (!list) {
    return;
  }

  const card = list.querySelector(`.quiz-card[data-question="${questionIndex}"]`);
  if (!card) {
    return;
  }

  const question = QUIZ_QUESTIONS[questionIndex];
  const selected = quizState.answers[questionIndex];
  const answered = selected !== null && selected !== undefined;

  $$(".quiz-option", card).forEach((button) => {
    const optionIndex = Number(button.dataset.option);
    button.classList.remove("is-correct", "is-incorrect", "is-dimmed");
    button.setAttribute("aria-pressed", String(selected === optionIndex));

    if (answered) {
      button.setAttribute("aria-disabled", "true");
      if (optionIndex === question.correctIndex) {
        button.classList.add("is-correct");
      } else if (optionIndex === selected) {
        button.classList.add("is-incorrect");
      } else {
        button.classList.add("is-dimmed");
      }
    } else {
      button.removeAttribute("aria-disabled");
    }
  });

  const feedback = $(".quiz-feedback", card);
  if (!feedback) {
    return;
  }

  if (!answered) {
    feedback.classList.remove("is-visible");
    feedback.removeAttribute("data-result");
    feedback.textContent = "";
    return;
  }

  const isCorrect = selected === question.correctIndex;
  feedback.dataset.result = isCorrect ? "correct" : "incorrect";
  feedback.innerHTML = `<strong>${isCorrect ? "Correct!" : "Not quite."}</strong> ${escapeHtml(question.explanation)}`;
  feedback.classList.add("is-visible");
}

function updateQuizProgress() {
  const total = QUIZ_QUESTIONS.length;
  const answeredCount = quizState.answers.filter(
    (answer) => answer !== null && answer !== undefined,
  ).length;
  const correctCount = quizState.answers.filter(
    (answer, index) => answer === QUIZ_QUESTIONS[index].correctIndex,
  ).length;

  const score = $("#quiz-score");
  if (score) {
    score.textContent = `${correctCount} of ${total}`;
  }

  const progress = $("#quiz-progress");
  if (progress) {
    progress.setAttribute("aria-valuemax", String(total));
    progress.setAttribute("aria-valuenow", String(answeredCount));
    progress.setAttribute(
      "aria-valuetext",
      `${answeredCount} of ${total} questions answered, ${correctCount} correct`,
    );
  }

  const bar = $("#quiz-progress-bar");
  if (bar) {
    bar.style.width = `${total > 0 ? (answeredCount / total) * 100 : 0}%`;
  }
}

function initializeQuiz() {
  const list = $("#quiz-list");
  if (!list) {
    return;
  }

  renderQuiz();
  QUIZ_QUESTIONS.forEach((question, index) => updateQuizCard(index));
  updateQuizProgress();

  list.addEventListener("click", (event) => {
    const button = event.target.closest(".quiz-option");
    if (!button) {
      return;
    }

    const questionIndex = Number(button.dataset.question);
    const optionIndex = Number(button.dataset.option);

    if (quizState.answers[questionIndex] !== null) {
      return;
    }

    quizState.answers[questionIndex] = optionIndex;
    updateQuizCard(questionIndex);
    updateQuizProgress();
  });

  const resetButton = $("#quiz-reset");
  if (resetButton) {
    resetButton.addEventListener("click", () => {
      quizState.answers = new Array(QUIZ_QUESTIONS.length).fill(null);
      QUIZ_QUESTIONS.forEach((question, index) => updateQuizCard(index));
      updateQuizProgress();
      showToast("Quiz reset. Ready for another round.");
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Bootstrap                                                                  */
/* -------------------------------------------------------------------------- */

function initializeApp() {
  initializeTheme();
  initializeNavigation();
  initializeScrollEffects();
  initializeWorkflow();
  initializeCommands();
  initializeCommitBuilder();
  initializeQuiz();
  initializeCopyButtons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp);
} else {
  initializeApp();
}


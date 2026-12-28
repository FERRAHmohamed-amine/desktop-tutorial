#!/usr/bin/env node
/**
 * Zero-dependency repository validator.
 *
 * Guards the quality of this learning workspace without pulling in a heavy
 * toolchain. `npm run lint` verifies:
 *
 *   - required project, community, and tooling files exist
 *   - text files use LF endings, end with a newline, and carry no stray
 *     whitespace or unfinished placeholder markers
 *   - Markdown code fences are balanced, labelled, and headings/link anchors
 *     resolve inside the repository
 *   - HTML is well formed: balanced tags, unique IDs, valid local references,
 *     explicit button types, alt text, and safe external links
 *   - CSS braces/parentheses are balanced and no remote imports sneak in
 *   - JavaScript passes `node --check`, JSON parses, and workflow YAML has the
 *     expected top-level keys and no tab indentation
 *
 * Usage: npm run lint
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CURRENT_FILE = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(CURRENT_FILE), "..");

const SKIP_DIRECTORIES = new Set([
  ".git",
  ".idea",
  ".vscode",
  ".cache",
  "node_modules",
  "coverage",
  "dist",
  "build",
]);

const REQUIRED_FILES = [
  ".editorconfig",
  ".gitattributes",
  ".gitignore",
  ".github/ISSUE_TEMPLATE/bug_report.md",
  ".github/ISSUE_TEMPLATE/config.yml",
  ".github/ISSUE_TEMPLATE/feature_request.md",
  ".github/PULL_REQUEST_TEMPLATE.md",
  ".github/workflows/ci.yml",
  ".github/workflows/pages.yml",
  "CHANGELOG.md",
  "CODE_OF_CONDUCT.md",
  "CONTRIBUTING.md",
  "LICENSE",
  "README.md",
  "SECURITY.md",
  "assets/banner.svg",
  "assets/preview-dark.png",
  "assets/preview-light.png",
  "docs/git-cheatsheet.md",
  "docs/github-desktop-guide.md",
  "docs/troubleshooting.md",
  "package.json",
  "scripts/serve.mjs",
  "scripts/smoke.mjs",
  "scripts/validate.mjs",
  "src/assets/favicon.svg",
  "src/css/styles.css",
  "src/index.html",
  "src/js/app.js",
];

const SINGLE_H1_FILES = new Set([
  "README.md",
  "CONTRIBUTING.md",
  "CODE_OF_CONDUCT.md",
  "SECURITY.md",
  "CHANGELOG.md",
  "docs/git-cheatsheet.md",
  "docs/github-desktop-guide.md",
  "docs/troubleshooting.md",
]);

const TEXT_EXTENSIONS = new Set([
  ".md",
  ".html",
  ".css",
  ".js",
  ".mjs",
  ".json",
  ".yml",
  ".yaml",
  ".svg",
  ".txt",
]);

const EXTRA_TEXT_FILES = new Set([".gitignore", ".gitattributes", ".editorconfig", "LICENSE"]);

const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

// Patterns are assembled at runtime so this file never contains the literal
// markers it is meant to catch.
const FORBIDDEN_PATTERNS = [
  { label: "an unfinished task marker", regex: new RegExp(`\\b${"TO"}${"DO"}\\b`, "i") },
  { label: "an unfinished fix marker", regex: new RegExp(`\\b${"FIX"}${"ME"}\\b`, "i") },
  { label: "filler text", regex: new RegExp(`${"lorem"}\\s+${"ipsum"}`, "i") },
  { label: "an undecided placeholder", regex: new RegExp(`\\b${"T"}${"BD"}\\b`, "i") },
];

const INLINE_CODE_RE = /(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g;
const IMAGE_RE = /!\[([^\]]*)\]\(\s*<?((?:[^()\s<>]|\([^()\s]*\))+)>?(?:\s+["'][^"']*["'])?\s*\)/g;
const LINK_RE = /\[([^\]]*)\]\(\s*<?((?:[^()\s<>]|\([^()\s]*\))+)>?(?:\s+["'][^"']*["'])?\s*\)/g;

const errors = [];
const stats = {
  files: 0,
  markdownFiles: 0,
  markdownLinks: 0,
  htmlFiles: 0,
  htmlTags: 0,
  cssFiles: 0,
  jsFiles: 0,
  jsonFiles: 0,
  yamlFiles: 0,
};

function toRelative(fullPath) {
  return path.relative(ROOT, fullPath).split(path.sep).join("/");
}

function fail(area, file, message, line) {
  errors.push({ area, file, message, line });
}

function walk(directory, collected = []) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (SKIP_DIRECTORIES.has(entry.name)) {
      continue;
    }

    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      walk(fullPath, collected);
    } else if (entry.isFile()) {
      collected.push(fullPath);
    }
  }

  return collected;
}

function isTextFile(file) {
  return TEXT_EXTENSIONS.has(path.extname(file).toLowerCase()) || EXTRA_TEXT_FILES.has(path.basename(file));
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) {
      line += 1;
    }
  }
  return line;
}

/* -------------------------------------------------------------------------- */
/* Required files                                                             */
/* -------------------------------------------------------------------------- */

function checkRequiredFiles() {
  for (const relativePath of REQUIRED_FILES) {
    if (!existsSync(path.join(ROOT, relativePath))) {
      fail("structure", relativePath, "required file is missing");
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Text hygiene                                                               */
/* -------------------------------------------------------------------------- */

function checkTextHygiene(file, content) {
  const name = toRelative(file);

  if (content.includes("\r")) {
    fail("hygiene", name, "contains CR characters; use LF line endings");
  }

  if (content.length > 0 && !content.endsWith("\n")) {
    fail("hygiene", name, "is missing a trailing newline");
  }

  const lines = content.split("\n");

  lines.forEach((line, index) => {
    if (/[ \t]+$/.test(line)) {
      fail("hygiene", name, "has trailing whitespace", index + 1);
    }

    for (const pattern of FORBIDDEN_PATTERNS) {
      if (pattern.regex.test(line)) {
        fail("hygiene", name, `contains ${pattern.label}`, index + 1);
      }
    }
  });
}

/* -------------------------------------------------------------------------- */
/* Markdown                                                                   */
/* -------------------------------------------------------------------------- */

function inlineToPlain(text) {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/`+([^`]*)`+/g, "$1")
    .replace(/[*_~]/g, "")
    .trim();
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

function uniqueSlug(base, counts) {
  if (!counts.has(base)) {
    counts.set(base, 0);
    return base;
  }

  let suffix = counts.get(base) + 1;
  while (counts.has(`${base}-${suffix}`)) {
    suffix += 1;
  }

  counts.set(base, suffix);
  counts.set(`${base}-${suffix}`, 0);
  return `${base}-${suffix}`;
}

function stripFrontMatter(lines) {
  if (lines[0] !== "---") {
    return lines;
  }

  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i] === "---" || lines[i] === "...") {
      return lines.map((line, index) => (index <= i ? "" : line));
    }
  }

  return lines;
}

function registerLink(fromFile, target, lineNumber, state) {
  if (!target) {
    return;
  }

  if (/^(https?:|mailto:|tel:|data:)/i.test(target)) {
    state.externalLinks += 1;
    if (/^http:\/\//i.test(target)) {
      fail("links", toRelative(fromFile), `insecure http link "${target}" (use https)`, lineNumber);
    }
    return;
  }

  if (target.startsWith("#")) {
    if (target.length === 1) {
      return;
    }
    let localAnchor;
    try {
      localAnchor = decodeURIComponent(target.slice(1));
    } catch {
      fail("links", toRelative(fromFile), `anchor "${target}" contains invalid percent-encoding`, lineNumber);
      return;
    }
    state.pendingAnchors.push({
      from: fromFile,
      targetPath: fromFile,
      anchor: localAnchor,
      lineNumber,
    });
    return;
  }

  const hashIndex = target.indexOf("#");
  const rawPath = hashIndex === -1 ? target : target.slice(0, hashIndex);
  const anchor = hashIndex === -1 ? "" : target.slice(hashIndex + 1);

  let decodedPath;
  let decodedAnchor = "";
  try {
    decodedPath = decodeURIComponent(rawPath);
    decodedAnchor = anchor ? decodeURIComponent(anchor) : "";
  } catch {
    fail("links", toRelative(fromFile), `link "${target}" contains invalid percent-encoding`, lineNumber);
    return;
  }

  const targetPath = decodedPath.startsWith("/")
    ? path.join(ROOT, decodedPath.slice(1))
    : path.resolve(path.dirname(fromFile), decodedPath);

  const insideRepo = targetPath === ROOT || targetPath.startsWith(ROOT + path.sep);
  if (!insideRepo) {
    fail("links", toRelative(fromFile), `link "${target}" points outside the repository`, lineNumber);
    return;
  }

  if (!existsSync(targetPath)) {
    fail("links", toRelative(fromFile), `broken link "${target}" (file not found)`, lineNumber);
    return;
  }

  state.localLinks += 1;

  if (decodedAnchor) {
    state.pendingAnchors.push({
      from: fromFile,
      targetPath,
      anchor: decodedAnchor,
      lineNumber,
    });
  }
}

function validateMarkdown(file, content, state) {
  const name = toRelative(file);
  stats.markdownFiles += 1;

  const lines = stripFrontMatter(content.split("\n"));
  const anchors = new Set();
  const slugCounts = new Map();
  let openFence = null;
  let h1Count = 0;

  lines.forEach((rawLine, index) => {
    const lineNumber = index + 1;

    if (openFence) {
      const closing = new RegExp(`^\\s*${openFence.char}{${openFence.length},}\\s*$`);
      if (closing.test(rawLine)) {
        openFence = null;
      }
      return;
    }

    const opening = /^(\s*)(`{3,}|~{3,})(.*)$/.exec(rawLine);
    if (opening) {
      if (!opening[3].trim()) {
        fail("markdown", name, "code fence is missing a language identifier", lineNumber);
      }
      openFence = { char: opening[2][0], length: opening[2].length, line: lineNumber };
      return;
    }

    const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(rawLine);
    if (heading) {
      if (heading[1].length === 1) {
        h1Count += 1;
      }
      anchors.add(uniqueSlug(slugify(inlineToPlain(heading[2])), slugCounts));
    }

    for (const match of rawLine.matchAll(/<a\s+[^>]*\b(?:id|name)="([^"]+)"/g)) {
      anchors.add(match[1]);
    }

    const lineWithoutComments = rawLine.replace(/<!--[\s\S]*?-->/g, "");
    const working = lineWithoutComments.replace(INLINE_CODE_RE, "code");

    const withoutImages = working.replace(IMAGE_RE, (match, alt, target) => {
      if (!alt.trim()) {
        fail("markdown", name, "image is missing alt text", lineNumber);
      }
      registerLink(file, target, lineNumber, state);
      return "image";
    });

    for (const match of withoutImages.matchAll(LINK_RE)) {
      stats.markdownLinks += 1;
      registerLink(file, match[2], lineNumber, state);
    }
  });

  if (openFence) {
    fail("markdown", name, `unclosed code fence opened on line ${openFence.line}`, openFence.line);
  }

  if (h1Count > 1) {
    fail("markdown", name, `contains ${h1Count} level-1 headings; keep at most one`);
  }

  if (SINGLE_H1_FILES.has(name) && h1Count !== 1) {
    fail("markdown", name, `must contain exactly one level-1 heading (found ${h1Count})`);
  }

  state.anchorIndex.set(file, anchors);
}

function checkIssueTemplateFrontMatter(file, content) {
  const name = toRelative(file);
  if (!name.startsWith(".github/ISSUE_TEMPLATE/") || !name.endsWith(".md")) {
    return;
  }

  if (!content.startsWith("---\n")) {
    fail("yaml", name, "issue template must start with YAML front matter");
    return;
  }

  const closingIndex = content.indexOf("\n---", 4);
  if (closingIndex === -1) {
    fail("yaml", name, "issue template front matter is not closed");
    return;
  }

  const frontMatter = content.slice(4, closingIndex);
  for (const key of ["name", "about", "title", "labels"]) {
    if (!new RegExp(`^${key}:`, "m").test(frontMatter)) {
      fail("yaml", name, `issue template front matter is missing "${key}"`);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* HTML                                                                       */
/* -------------------------------------------------------------------------- */

function validateHtml(file, content, state) {
  const name = toRelative(file);
  stats.htmlFiles += 1;

  const withoutBom = content.replace(/^\uFEFF/, "");
  const isEntryPage = name === "src/index.html";

  if (isEntryPage) {
    if (!/^<!doctype html>/i.test(withoutBom.trimStart())) {
      fail("html", name, "must start with <!doctype html>");
    }
    if (!/<html\b[^>]*\blang="[a-z]{2}(?:-[A-Za-z]+)?"/i.test(withoutBom)) {
      fail("html", name, '<html> element must declare a lang attribute');
    }
    for (const required of [
      '<meta charset="utf-8">',
      'name="viewport"',
      "<title>",
      'name="description"',
      'rel="icon"',
    ]) {
      if (!withoutBom.includes(required)) {
        fail("html", name, `is missing required head markup: ${required}`);
      }
    }
  }

  const cleaned = withoutBom
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/(<script\b[^>]*>)([\s\S]*?)<\/script>/gi, "$1</script>")
    .replace(/(<style\b[^>]*>)([\s\S]*?)<\/style>/gi, "$1</style>");

  const ids = new Map();
  for (const match of cleaned.matchAll(/\sid="([^"]*)"/g)) {
    const id = match[1];
    const line = lineNumberAt(cleaned, match.index);
    if (!id) {
      fail("html", name, "contains an empty id attribute", line);
    } else if (ids.has(id)) {
      fail("html", name, `duplicate id "${id}" (first defined on line ${ids.get(id)})`, line);
    } else {
      ids.set(id, line);
    }
  }

  for (const id of ids.keys()) {
    state.htmlAnchors.add(id);
    state.anchorIndex.set(file, state.htmlAnchors);
  }

  const tagPattern = /<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  const stack = [];

  for (const match of cleaned.matchAll(tagPattern)) {
    const [fullTag, closingSlash, rawName, rawAttributes] = match;
    const tag = rawName.toLowerCase();
    const line = lineNumberAt(cleaned, match.index);
    const attributes = rawAttributes || "";
    stats.htmlTags += 1;

    if (closingSlash) {
      if (VOID_ELEMENTS.has(tag)) {
        fail("html", name, `void element </${tag}> must not have a closing tag`, line);
        continue;
      }

      const open = stack.pop();
      if (!open) {
        fail("html", name, `unexpected closing tag </${tag}>`, line);
      } else if (open.tag !== tag) {
        fail("html", name, `mismatched closing tag </${tag}>; expected </${open.tag}> (opened on line ${open.line})`, line);
      }
      continue;
    }

    if (/\son[a-z]+\s*=/i.test(attributes)) {
      fail("html", name, `<${tag}> uses an inline event handler; bind events in JavaScript instead`, line);
    }

    if (tag === "img" && !/\balt="[^"]+"/i.test(attributes)) {
      fail("html", name, "<img> is missing non-empty alt text", line);
    }

    if (tag === "button" && !/\btype="(?:button|submit|reset)"/i.test(attributes)) {
      fail("html", name, "<button> must declare an explicit type attribute", line);
    }

    if (
      tag === "a" &&
      /\btarget="_blank"/i.test(attributes) &&
      !/\brel="[^"]*noopener[^"]*"/i.test(attributes)
    ) {
      fail("html", name, 'links with target="_blank" must include rel="noopener"', line);
    }

    const fragmentMatch = /\bhref="#([^"]+)"/.exec(attributes);
    if (fragmentMatch && !ids.has(fragmentMatch[1])) {
      fail("html", name, `in-page link "#${fragmentMatch[1]}" does not match any id`, line);
    }

    for (const referenceAttribute of ["aria-labelledby", "aria-controls", "aria-describedby", "for"]) {
      const referenceMatch = new RegExp(`\\b${referenceAttribute}="([^"]+)"`).exec(attributes);
      if (!referenceMatch) {
        continue;
      }
      for (const reference of referenceMatch[1].split(/\s+/)) {
        if (reference && !ids.has(reference)) {
          fail("html", name, `${referenceAttribute}="${reference}" does not match any id`, line);
        }
      }
    }

    for (const attribute of ["href", "src"]) {
      const valueMatch = new RegExp(`\\b${attribute}="([^"]*)"`).exec(attributes);
      if (!valueMatch) {
        continue;
      }

      const value = valueMatch[1];
      if (!value || value.startsWith("#") || /^(https?:|mailto:|tel:|data:)/i.test(value)) {
        continue;
      }

      const cleanPath = value.split("#")[0].split("?")[0];
      if (!cleanPath) {
        continue;
      }

      const target = cleanPath.startsWith("/")
        ? path.join(ROOT, "src", cleanPath.slice(1))
        : path.resolve(path.dirname(file), cleanPath);

      if (!existsSync(target)) {
        fail("html", name, `local ${attribute} "${value}" does not resolve to a file`, line);
      }
    }

    const isSelfClosing = /\/\s*$/.test(attributes) || fullTag.endsWith("/>");
    if (!VOID_ELEMENTS.has(tag) && !isSelfClosing) {
      stack.push({ tag, line });
    }
  }

  for (const unclosed of stack) {
    fail("html", name, `unclosed <${unclosed.tag}> opened on line ${unclosed.line}`, unclosed.line);
  }
}

/* -------------------------------------------------------------------------- */
/* CSS, JavaScript, JSON, YAML                                                */
/* -------------------------------------------------------------------------- */

function validateCss(file, content) {
  const name = toRelative(file);
  stats.cssFiles += 1;

  if (!content.trim()) {
    fail("css", name, "stylesheet is empty");
    return;
  }

  if (/@import\s+(?:url\()?\s*["']?https?:/i.test(content)) {
    fail("css", name, "must not import remote stylesheets");
  }

  const stripped = content
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');

  let braces = 0;
  let parentheses = 0;
  let firstBraceIssue = false;

  for (const character of stripped) {
    if (character === "{") {
      braces += 1;
    } else if (character === "}") {
      braces -= 1;
      if (braces < 0 && !firstBraceIssue) {
        firstBraceIssue = true;
        fail("css", name, "has an unmatched closing curly brace");
      }
    } else if (character === "(") {
      parentheses += 1;
    } else if (character === ")") {
      parentheses -= 1;
    }
  }

  if (braces > 0) {
    fail("css", name, "has unclosed curly braces");
  }
  if (parentheses !== 0) {
    fail("css", name, "has unbalanced parentheses");
  }
}

function validateScriptSyntax(file) {
  const name = toRelative(file);
  stats.jsFiles += 1;

  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
  } catch (error) {
    const details = String(error.stderr || error.message || "syntax error")
      .split("\n")
      .filter((line) => line.trim() && !line.includes("node --check"))
      .slice(0, 3)
      .join(" | ");
    fail("javascript", name, `failed syntax check: ${details}`);
  }
}

function validateJson(file, content) {
  const name = toRelative(file);
  stats.jsonFiles += 1;

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (error) {
    fail("json", name, `invalid JSON: ${error.message}`);
    return;
  }

  if (name === "package.json") {
    for (const script of ["start", "lint", "test"]) {
      if (!parsed.scripts || typeof parsed.scripts[script] !== "string") {
        fail("json", name, `package.json is missing the "${script}" script`);
      }
    }
  }
}

function validateYaml(file, content) {
  const name = toRelative(file);
  stats.yamlFiles += 1;

  content.split("\n").forEach((line, index) => {
    if (/^\t/.test(line)) {
      fail("yaml", name, "uses tab indentation", index + 1);
    }
  });

  if (name.startsWith(".github/workflows/")) {
    for (const key of ["name", "on", "permissions", "jobs"]) {
      if (!new RegExp(`^${key}:`, "m").test(content)) {
        fail("yaml", name, `workflow is missing the top-level "${key}" key`);
      }
    }
  }

  if (name.endsWith(".github/ISSUE_TEMPLATE/config.yml")) {
    if (!content.startsWith("---")) {
      fail("yaml", name, "issue template config must start with YAML front matter");
    }
    if (!/^blank_issues_enabled:/m.test(content)) {
      fail("yaml", name, 'issue template config is missing "blank_issues_enabled"');
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Entry point                                                                */
/* -------------------------------------------------------------------------- */

function main() {
  checkRequiredFiles();

  const allFiles = walk(ROOT);
  stats.files = allFiles.length;

  const state = {
    anchorIndex: new Map(),
    htmlAnchors: new Set(),
    pendingAnchors: [],
    localLinks: 0,
    externalLinks: 0,
  };

  for (const file of allFiles) {
    if (isTextFile(file)) {
      const content = readFileSync(file, "utf8");
      checkTextHygiene(file, content);

      const extension = path.extname(file).toLowerCase();
      if (extension === ".md") {
        validateMarkdown(file, content, state);
        checkIssueTemplateFrontMatter(file, content);
      } else if (extension === ".html") {
        validateHtml(file, content, state);
      } else if (extension === ".css") {
        validateCss(file, content);
      } else if (extension === ".js" || extension === ".mjs") {
        validateScriptSyntax(file);
      } else if (extension === ".json") {
        validateJson(file, content);
      } else if (extension === ".yml" || extension === ".yaml") {
        validateYaml(file, content);
      }
    }
  }

  for (const pending of state.pendingAnchors) {
    const anchors = state.anchorIndex.get(pending.targetPath);
    if (!anchors) {
      continue;
    }

    const exists =
      anchors.has(pending.anchor) || anchors.has(pending.anchor.toLowerCase());
    if (!exists) {
      fail(
        "links",
        toRelative(pending.from),
        `anchor "#${pending.anchor}" was not found in ${toRelative(pending.targetPath)}`,
        pending.lineNumber,
      );
    }
  }

  const summary = [
    `${stats.files} files scanned`,
    `${stats.markdownFiles} Markdown files with ${stats.markdownLinks} links (${state.localLinks} local, ${state.externalLinks} external)`,
    `${stats.htmlFiles} HTML file(s) with ${stats.htmlTags} tags`,
    `${stats.cssFiles} CSS file(s)`,
    `${stats.jsFiles} JS file(s)`,
    `${stats.jsonFiles} JSON file(s)`,
    `${stats.yamlFiles} YAML file(s)`,
  ];

  if (errors.length === 0) {
    console.log("Validation passed.");
    for (const item of summary) {
      console.log(`  [ok] ${item}`);
    }
    return;
  }

  const grouped = new Map();
  for (const error of errors) {
    const key = error.area;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key).push(error);
  }

  console.error(`Validation failed with ${errors.length} error(s):\n`);

  for (const [area, items] of grouped) {
    console.error(`[${area}]`);
    for (const item of items) {
      const location = item.line ? `${item.file}:${item.line}` : item.file;
      console.error(`  - ${location} - ${item.message}`);
    }
    console.error("");
  }

  console.error("Summary: " + summary.join(", "));
  process.exitCode = 1;
}

main();

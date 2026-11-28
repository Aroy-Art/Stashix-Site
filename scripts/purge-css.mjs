// Post-build step: strip CSS rules no built page or script can use.
//
// Runs on Hugo's output (default: public/) after `hugo --minify`. Every HTML
// page and every JS bundle is scanned for class names, so classes the theme's
// scripts add at runtime survive as long as they appear as literal strings.
// Classes the scripts assemble from pieces are safelisted below.
//
// The theme links its stylesheets with SRI hashes, so after rewriting a file
// the matching integrity="sha256-…" values in every HTML page are updated too;
// a stale hash would make the browser refuse the stylesheet.
//
// Hugo names each stylesheet after a hash of its content, and _headers lets
// browsers cache /css/ for a year. Purging changes the content, so a rewritten
// file is renamed after a hash of what it now holds, and the pages are pointed
// at the new name; otherwise a later deploy could purge differently under the
// same name and cached copies would miss its classes.
//
// Usage: node scripts/purge-css.mjs [public-dir]

import { createHash } from 'node:crypto';
import { readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative } from 'node:path';
import postcss from 'postcss';
import { PurgeCSS } from 'purgecss';
import selectorParser from 'postcss-selector-parser';

const root = process.argv[2] ?? 'public';

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(path)));
    else out.push(path);
  }
  return out;
}

const sri = (text) =>
  'sha256-' + createHash('sha256').update(text).digest('base64');

// Hugo's fingerprint: a sha256 hex digest before the extension.
const FINGERPRINT = /\.[0-9a-f]{64}\.css$/;

// PurgeCSS drops a whole rule when any class inside a selector list such as
// :is(.a,.b,.c) is unused, even though the rule still matches through the
// others. The theme's preset styles (e.g. ink's square corners) are written
// that way, so leave those rules alone.
const SELECTOR_LIST = /:(is|where|has|not)\(/;

function protectSelectorLists(css) {
  const ast = postcss.parse(css);
  ast.walkRules((rule) => {
    if (SELECTOR_LIST.test(rule.selector)) {
      rule.before(postcss.comment({ text: 'purgecss ignore' }));
    }
  });
  return ast.toString();
}

// The theme ships the styles of every preset (ink, github, news, …), but a
// page only ever wears the presets its HTML names in data-td-preset (the site
// offers one, ink). Drop selectors that need any other preset; a rule whose
// selectors all do goes entirely.
//
// Inside :is() and :where() each alternative counts on its own:
// :is([data-td-preset=ink],[data-td-preset=terminal]) .x still matches on an
// ink page, so only the terminal alternative is dropped. Presets named inside
// :not() or :has() are left alone, since they don't make a selector need them.
function presetsSatisfied(selector, used) {
  let ok = true;
  for (const node of [...selector.nodes]) {
    if (node.type === 'attribute' && node.attribute === 'data-td-preset') {
      if (node.value !== undefined && !used.has(node.value)) ok = false;
    } else if (node.type === 'pseudo' && /^:(is|where)$/i.test(node.value)) {
      for (const inner of [...node.nodes]) {
        if (!presetsSatisfied(inner, used)) inner.remove();
      }
      if (node.nodes.length === 0) ok = false;
    }
  }
  return ok;
}

function dropUnusedPresets(css, used) {
  const ast = postcss.parse(css);
  ast.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
    if (!rule.selector.includes('data-td-preset')) return;
    const kept = selectorParser((root) => {
      root.each((selector) => {
        if (!presetsSatisfied(selector, used)) selector.remove();
      });
    }).processSync(rule.selector);
    if (kept.trim() === '') rule.remove();
    else rule.selector = kept;
  });
  ast.walkAtRules((at) => {
    if (at.nodes && at.nodes.length === 0) at.remove();
  });
  return ast.toString();
}

const files = await walk(root);
const html = files.filter((f) => f.endsWith('.html'));
const js = files.filter((f) => f.endsWith('.js'));
const cssFiles = files.filter((f) => f.endsWith('.css'));

// /css/* is served as immutable, so a stylesheet there must change its name
// whenever its content changes.
const unnamed = cssFiles.filter(
  (f) => relative(root, f).startsWith('css/') && !FINGERPRINT.test(f),
);
if (unnamed.length > 0) {
  throw new Error(
    `purge-css: stylesheets under css/ must be fingerprinted (they are cached as immutable): ${unnamed.map((f) => relative(root, f)).join(', ')}`,
  );
}

const usedPresets = new Set();
for (const file of html) {
  const text = await readFile(file, 'utf8');
  for (const [, name] of text.matchAll(/data-td-preset=["']?([\w-]+)/g)) {
    usedPresets.add(name);
  }
}

const originals = new Map();
const attributeNames = new Set();
for (const file of cssFiles) {
  const text = await readFile(file, 'utf8');
  originals.set(file, text);
  for (const [, name] of text.matchAll(/\[\s*([a-zA-Z_][\w-]*)/g)) {
    attributeNames.add(name);
  }
}

const results = await new PurgeCSS().purge({
  content: [...html, ...js],
  css: cssFiles.map((file) => ({
    raw: protectSelectorLists(
      dropUnusedPresets(originals.get(file), usedPresets),
    ),
  })),
  // Keep @font-face, @keyframes and custom properties: they are cheap and
  // referenced indirectly (font-family names, animation names, var()).
  fontFace: false,
  keyframes: false,
  variables: false,
  // Keep every attribute selector. The theme drives presets, dark mode and
  // shell state through data-* attributes set at runtime ([data-td-preset=ink],
  // [data-bs-theme=dark], …), which no static scan can see reliably.
  dynamicAttributes: [...attributeNames],
  safelist: {
    standard: [
      // Bootstrap/theme state classes toggled by script.
      'show', 'showing', 'hiding', 'collapsing', 'collapsed', 'fade',
      'active', 'disabled', 'open', 'is-open', 'is-active',
    ],
    // Class names the theme builds by concatenation (oink assets/js).
    greedy: [
      /^td-tabs--/, /^td-blog-gallery-/, /^td-expo-/, /^td-appearance/,
    ],
  },
});

const integrity = new Map();
const renamed = new Map();
let before = 0;
let after = 0;

for (const [i, file] of cssFiles.entries()) {
  const original = originals.get(file);
  // Drop any "purgecss ignore" markers PurgeCSS left behind.
  const ast = postcss.parse(results[i].css);
  ast.walkComments((comment) => comment.remove());
  const purged = ast.toString();
  before += Buffer.byteLength(original);
  after += Buffer.byteLength(purged);
  if (purged === original) continue;
  await writeFile(file, purged);
  integrity.set(sri(original), sri(purged));
  let target = file;
  if (FINGERPRINT.test(file)) {
    const digest = createHash('sha256').update(purged).digest('hex');
    target = join(dirname(file), basename(file).replace(FINGERPRINT, `.${digest}.css`));
    await rename(file, target);
    renamed.set(basename(file), basename(target));
  }
  console.log(
    `purge-css: ${relative(root, target)} ${original.length} -> ${purged.length} bytes`,
  );
}

if (integrity.size > 0) {
  for (const file of html) {
    const text = await readFile(file, 'utf8');
    let next = text;
    for (const [from, to] of integrity) next = next.replaceAll(from, to);
    for (const [from, to] of renamed) next = next.replaceAll(from, to);
    if (next !== text) await writeFile(file, next);
  }
}

console.log(
  `purge-css: ${cssFiles.length} stylesheets, ${before} -> ${after} bytes`,
);

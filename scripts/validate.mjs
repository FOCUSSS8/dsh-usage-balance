/**
 * Structural checks for the bundle, run in CI and locally with `node scripts/validate.mjs`.
 *
 * It verifies the manifest, the files the manifest promises, the detail documents
 * referenced by every locale, the loader patch row, the client module id, and the
 * feature image constraints. It does not verify rendering: install the bundle and
 * look at it for that.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const failures = [];
const notes = [];

const fail = (message) => failures.push(message);
const pass = (message) => notes.push(message);

async function exists(relativePath) {
  try {
    await stat(join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));

if (!manifest.name) fail('package.json has no name');
if (!manifest.version) fail('package.json has no version');
if (!manifest.dsh?.bundle?.patch) fail('package.json is missing dsh.bundle.patch');
if (!manifest.dsh?.client) fail('package.json is missing dsh.client');
if (manifest.exports?.['./client'] !== './client.js') fail('package.json exports "./client" must point at ./client.js');
if (manifest.dsh?.client?.platform !== 'web') fail('dsh.client.platform must be "web"');

// The newest CHANGELOG entry has to name the version the manifest ships.
const changelog = await readFile(join(root, 'CHANGELOG.md'), 'utf8');
const newest = changelog.match(/^##\s+(?<version>\d+\.\d+\.\d+)\b/mu)?.groups?.version;
if (newest === undefined) fail('CHANGELOG.md has no versioned `## x.y.z` entry');
else if (newest !== manifest.version) fail(`CHANGELOG.md newest entry ${newest} must match package.json version ${manifest.version}`);
else pass(`CHANGELOG.md newest entry is ${newest}`);

const required = [
  'index.js',
  'client.js',
  'cordis.patch.yml',
  'icon.svg',
  'README.md',
  'LICENSE',
  'CHANGELOG.md',
  'locale/en.json',
  'locale/zh.json',
];
for (const file of required) {
  if (await exists(file)) pass(`present: ${file}`);
  else fail(`missing required file: ${file}`);
}

// Every locale may declare a detail document; each must exist, hold exactly one
// image line, and that image must ship beside it.
const localeDir = join(root, 'locale');
let localeNames = [];
try {
  localeNames = (await readdir(localeDir)).filter((name) => name.endsWith('.json'));
} catch {
  fail('locale directory is missing');
}

for (const name of localeNames) {
  const locale = JSON.parse(await readFile(join(localeDir, name), 'utf8'));
  if (!locale.meta?.title) fail(`locale/${name} has no meta.title`);
  if (!locale.meta?.description) fail(`locale/${name} has no meta.description`);

  const detail = locale.meta?.detail;
  if (!detail) continue;
  if (!(await exists(detail))) {
    fail(`locale/${name} points at a missing detail document: ${detail}`);
    continue;
  }
  const body = (await readFile(join(root, detail), 'utf8')).trim();
  const lines = body.split(/\r?\n/).filter((line) => line.trim() !== '');
  if (lines.length !== 1) {
    fail(`${detail} must contain exactly one image line, found ${lines.length} lines`);
    continue;
  }
  const match = lines[0].match(/^!\[(?<alt>.+)\]\((?<src>[^)]+)\)$/u);
  if (!match) {
    fail(`${detail} is not a single Markdown image line`);
    continue;
  }
  if (!match.groups.alt.trim()) fail(`${detail} image has empty alternative text`);
  const image = join(dirname(detail), match.groups.src);
  if (await exists(image)) pass(`detail image: ${image}`);
  else fail(`${detail} references a missing image: ${image}`);
}

// The feature image: one 640x300 canvas, no text, scripts, styles, or remote assets.
const previewPath = 'docs/preview.svg';
if (await exists(previewPath)) {
  const svg = await readFile(join(root, previewPath), 'utf8');
  if (!/<svg[^>]*width="640"[^>]*height="300"/u.test(svg)) fail(`${previewPath} must declare width="640" height="300"`);
  if (!/<svg[^>]*viewBox="0 0 640 300"/u.test(svg)) fail(`${previewPath} must declare viewBox="0 0 640 300"`);
  for (const forbidden of ['<text', '<script', '<foreignObject', '<style', '<animate', 'href="http', 'src="http', 'url(http']) {
    if (svg.includes(forbidden)) fail(`${previewPath} contains forbidden content: ${forbidden}`);
  }
  if (!svg.includes('aria-label')) fail(`${previewPath} should carry a role/aria-label description`);
  pass(`feature image checked: ${previewPath}`);
}

// The loader patch must mount this package under a stable row id.
const patch = await readFile(join(root, 'cordis.patch.yml'), 'utf8');
if (!patch.includes(`name: '${manifest.name}'`) && !patch.includes(`name: "${manifest.name}"`)) {
  fail(`cordis.patch.yml does not reference the package name ${manifest.name}`);
} else {
  pass('loader patch references the package name');
}

// The client module id has to match the package name, or the module never loads.
const client = await readFile(join(root, 'client.js'), 'utf8');
const header = client.slice(0, 400);
if (!header.includes(`'${manifest.name}'`)) fail(`client.js module id must be '${manifest.name}'`);
else pass('client module id matches the package name');

// Declaring docs/ without shipping it would leave a dangling detail document.
if (localeNames.length > 0 && !(manifest.files ?? []).includes('docs')) {
  fail('package.json files must include "docs" when a locale declares a detail document');
} else {
  pass('package.json files includes docs');
}

for (const note of notes) console.log(`ok   ${note}`);
for (const failure of failures) console.error(`FAIL ${failure}`);
console.log(`\n${notes.length} checks passed, ${failures.length} failed`);
process.exit(failures.length === 0 ? 0 : 1);

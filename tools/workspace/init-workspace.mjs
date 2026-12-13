#!/usr/bin/env node
// PrinceHQ workspace initializer.
//
// Creates the private workspace folders NEXT TO the repository
// (PrinceHQ/owner-resources, PrinceHQ/content-workbench, PrinceHQ/worktrees)
// and PrinceHQ/START-HERE.md, from the templates in platform/templates/.
//
// Guarantees:
//   - Never overwrites or deletes anything. Existing files are reported and kept.
//   - Refuses to run if the workspace folder itself is inside a Git repository
//     (that would put private folders under version control).
//   - Zero dependencies (Node >= 18).
//
// Usage, from PrinceHQ/platform:
//   node tools/workspace/init-workspace.mjs            create what is missing
//   node tools/workspace/init-workspace.mjs --dry-run  show what would be created
//   node tools/workspace/init-workspace.mjs --check    report missing items, change nothing
//   node tools/workspace/init-workspace.mjs --workspace <path>   use another workspace root

import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative, basename, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const checkOnly = args.includes('--check');
const wsIndex = args.indexOf('--workspace');

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..');
const workspaceRoot = wsIndex >= 0 ? resolve(args[wsIndex + 1]) : resolve(repoRoot, '..');
const templatesRoot = join(repoRoot, 'templates');
const kitRoot = join(templatesRoot, 'resource-kit');
const wsTemplates = join(templatesRoot, 'workspace');

const created = [];
const kept = [];
const missing = [];

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

function rel(p) {
  return relative(workspaceRoot, p).split(sep).join('/') || '.';
}

function gitTopLevel(dir) {
  try {
    return execFileSync('git', ['-C', dir, 'rev-parse', '--show-toplevel'], { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString().trim();
  } catch {
    return null; // not a repository, or git not installed
  }
}

function ensureDir(dir) {
  if (existsSync(dir)) return;
  if (checkOnly) { missing.push(rel(dir) + '/'); return; }
  if (!dryRun) mkdirSync(dir, { recursive: true });
  created.push(rel(dir) + '/');
}

function ensureFile(target, contents) {
  if (existsSync(target)) { kept.push(rel(target)); return; }
  if (checkOnly) { missing.push(rel(target)); return; }
  if (!dryRun) {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, contents, { flag: 'wx' }); // 'wx' = fail rather than overwrite
  }
  created.push(rel(target));
}

function ensureCopy(source, target) {
  if (existsSync(target)) { kept.push(rel(target)); return; }
  if (checkOnly) { missing.push(rel(target)); return; }
  if (!dryRun) {
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(source, target, 1 /* COPYFILE_EXCL: never overwrite */);
  }
  created.push(rel(target));
}

function folderReadme(folder, depth) {
  const up = '../'.repeat(depth);
  const lines = [`# ${folder.path.split('/').pop()}: ${folder.title}`, '', folder.purpose, ''];
  if (folder.path === '90-restricted') {
    lines.push('**This folder is never read by AI agents, never inventoried, and never imported.**');
    lines.push('Keep here only what you need for your own records.', '');
  }
  if (folder.examples?.length) {
    lines.push('Examples:', ...folder.examples.map((e) => `- ${e}`), '');
  }
  if (folder.template) {
    lines.push(`Template: copy \`${up}_templates/${folder.template}\` into this folder and fill it in.`, '');
  }
  lines.push('Nothing in this folder is published automatically.', '');
  return lines.join('\n');
}

function folderTable(folders) {
  const rows = ['| Folder | What goes there |', '| --- | --- |'];
  const add = (f) => rows.push(`| \`owner-resources/${f.path}/\` | ${f.purpose} |`);
  for (const f of folders) {
    add(f);
    for (const child of f.children ?? []) add(child);
  }
  return rows.join('\n');
}

// ---------------------------------------------------------------------------
// Safety checks
// ---------------------------------------------------------------------------
if (!existsSync(join(kitRoot, 'folders.json'))) fail(`templates not found at ${kitRoot}`);
if (!existsSync(workspaceRoot) || !statSync(workspaceRoot).isDirectory()) fail(`workspace folder not found: ${workspaceRoot}`);

const relRepo = relative(workspaceRoot, repoRoot);
if (relRepo.startsWith('..') || relRepo === '') {
  fail(`the repository (${repoRoot}) must be a subfolder of the workspace (${workspaceRoot}).`);
}

// Git searches upward, so a result here means the workspace folder itself (or
// one of its parents) is a repository, which would version the private folders.
const wsTop = gitTopLevel(workspaceRoot);
if (wsTop) {
  fail(`the workspace folder ${workspaceRoot} is inside a Git repository (${wsTop}). ` +
       'Private folders must not live inside a repository. Move the workspace or remove that repository first.');
}

if (basename(repoRoot) !== 'platform') {
  console.warn(`WARNING: repository folder is "${basename(repoRoot)}", expected "platform". Continuing.`);
}

// ---------------------------------------------------------------------------
// Build the workspace
// ---------------------------------------------------------------------------
const spec = JSON.parse(readFileSync(join(kitRoot, 'folders.json'), 'utf8'));
const ownerRoot = join(workspaceRoot, 'owner-resources');

ensureDir(ownerRoot);
ensureFile(join(ownerRoot, 'README.md'),
  '# owner-resources (private)\n\nYour materials for PrinceHQ. See ../START-HERE.md for where each kind of file goes.\n' +
  'Nothing here is published automatically or stored in Git. Sensitive documents belong in 90-restricted/.\n');

for (const folder of spec.folders) {
  const dir = join(ownerRoot, ...folder.path.split('/'));
  ensureDir(dir);
  ensureFile(join(dir, 'README.md'), folderReadme(folder, 1));
  for (const child of folder.children ?? []) {
    const childDir = join(ownerRoot, ...child.path.split('/'));
    ensureDir(childDir);
    ensureFile(join(childDir, 'README.md'), folderReadme(child, 2));
  }
}

const templateDir = join(kitRoot, '_templates');
for (const name of readdirSync(templateDir).sort()) {
  ensureCopy(join(templateDir, name), join(ownerRoot, '_templates', name));
}

const workbench = join(workspaceRoot, 'content-workbench');
for (const sub of ['inventory', 'extracted', 'reconciliation', 'derived', 'approved']) {
  ensureDir(join(workbench, sub));
}
ensureCopy(join(wsTemplates, 'workbench', 'README.md'), join(workbench, 'README.md'));
ensureCopy(join(wsTemplates, 'workbench', 'resource-inventory.csv'), join(workbench, 'inventory', 'resource-inventory.csv'));

ensureCopy(join(wsTemplates, 'worktrees', 'README.md'), join(workspaceRoot, 'worktrees', 'README.md'));

const startHere = readFileSync(join(wsTemplates, 'START-HERE.md'), 'utf8')
  .replace('{{FOLDER_TABLE}}', folderTable(spec.folders));
ensureFile(join(workspaceRoot, 'START-HERE.md'), startHere);

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
const mode = checkOnly ? 'CHECK' : dryRun ? 'DRY RUN' : 'APPLIED';
console.log(`PrinceHQ workspace initializer: ${mode}`);
console.log(`Workspace: ${workspaceRoot}`);
console.log(`Repository: ${repoRoot}`);
if (checkOnly) {
  console.log(`Missing items: ${missing.length}`);
  for (const m of missing) console.log(`  missing  ${m}`);
  console.log(`Present items checked: ${kept.length}`);
  process.exit(missing.length ? 2 : 0);
}
console.log(`${dryRun ? 'Would create' : 'Created'}: ${created.length}`);
for (const c of created) console.log(`  + ${c}`);
console.log(`Kept existing (not modified): ${kept.length}`);
for (const k of kept) console.log(`  = ${k}`);

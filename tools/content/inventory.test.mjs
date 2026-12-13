import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync,
  unlinkSync, writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { readInventory } from './inventory-csv.mjs';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const cli = join(repo, 'tools', 'content', 'inventory.mjs');
const header = readFileSync(join(repo, 'templates', 'workspace', 'workbench', 'resource-inventory.csv'), 'utf8').trimEnd();
const scratch = join(repo, '.scratch');
const fixtures = join(scratch, 'inventory-test');

function makeFixture(t) {
  for (const directory of [scratch, fixtures]) {
    if (!existsSync(directory)) mkdirSync(directory);
    assert.ok(lstatSync(directory).isDirectory());
  }
  const dir = mkdtempSync(join(fixtures, 'case-'));
  t.after(() => {
    assert.equal(dirname(realpathSync(dir)), realpathSync(fixtures));
    rmSync(dir, { recursive: true });
  });
  const root = join(dir, 'input');
  const out = join(dir, 'output', 'resource-inventory.csv');
  mkdirSync(root);
  return { dir, root, out, args: ['--root', root, '--out', out] };
}

function put(path, contents) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
}

function copyCli(checkout, withTests = false) {
  const filenames = ['inventory.mjs', 'inventory-csv.mjs', 'inventory-files.mjs', 'inventory-rows.mjs'];
  if (withTests) filenames.push('inventory.test.mjs', 'package.json');
  const target = join(checkout, 'tools', 'content');
  for (const filename of filenames) put(join(target, filename), readFileSync(join(dirname(cli), filename)));
  put(join(checkout, 'templates', 'workspace', 'workbench', 'resource-inventory.csv'), header + '\n');
  return join(target, 'inventory.mjs');
}

function invoke(args, entry = cli, nodeOptions = [], env = process.env) {
  if (entry === cli) {
    assert.ok(args.includes('--root') && args.includes('--out'), 'The real CLI requires explicit test paths.');
  }
  const run = spawnSync(process.execPath, [...nodeOptions, entry, ...args], { cwd: repo, encoding: 'utf8', env });
  assert.ifError(run.error);
  return run;
}

function success(fixture, flags = []) {
  const run = invoke([...fixture.args, ...flags]);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stderr, '');
  return run.stdout.trimEnd();
}

function simpleRows(path) {
  const [actualHeader, ...rows] = readFileSync(path, 'utf8').trimEnd().split('\n');
  assert.equal(actualHeader, header);
  return rows.map((row) => Object.fromEntries(header.split(',').map((key, index) => [key, row.split(',')[index]])));
}

test('first run writes the template schema, stable IDs and conservative defaults', (t) => {
  const fixture = makeFixture(t);
  put(join(fixture.root, '02-training', 'sample.txt'), 'abc');
  const localDate = new Intl.DateTimeFormat('en-CA');
  const beforeDate = localDate.format(new Date());
  assert.equal(success(fixture), 'scanned=1 new=1 changed=0 missing=0 duplicates=0 skipped=0');
  const afterDate = localDate.format(new Date());
  const [row] = simpleRows(fixture.out);
  assert.ok([beforeDate, afterDate].includes(row.date_received));
  assert.deepEqual(row, {
    resource_id: 'R-0001',
    original_path: '02-training/sample.txt',
    category: '02-training',
    source: '',
    date_received: row.date_received,
    sha256: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    size_bytes: '3',
    related_records: '',
    processing_status: 'new',
    verification_status: 'unverified',
    publication_status: 'not-for-publication',
    sensitivity: 'personal',
    inconsistencies: '',
    missing_information: '',
    notes: '',
  });
  assert.equal(existsSync(fixture.out + '.bak'), false);
});

test('a second run is byte-identical and preserves human edits and CSV format', (t) => {
  const fixture = makeFixture(t);
  put(join(fixture.root, 'sample.txt'), 'abc');
  success(fixture);
  const [row] = simpleRows(fixture.out);
  Object.assign(row, {
    source: 'Self-written',
    related_records: 'project:example',
    processing_status: 'reconciled',
    verification_status: 'verified',
    publication_status: 'candidate',
    sensitivity: 'confidential',
    inconsistencies: 'Mixed dates',
    missing_information: 'Issuer',
    notes: '"owner, note with ""quotes""\r\nand a newline"',
  });
  const edited = Buffer.from('\uFEFF' + header + '\r\n' + Object.values(row).join(',') + '\r\n');
  writeFileSync(fixture.out, edited);
  assert.equal(success(fixture), 'scanned=1 new=0 changed=0 missing=0 duplicates=0 skipped=0');
  assert.deepEqual(readFileSync(fixture.out), edited);
  assert.equal(existsSync(fixture.out + '.bak'), false);
  put(join(fixture.root, 'new.txt'), 'new file');
  assert.equal(success(fixture), 'scanned=2 new=1 changed=0 missing=0 duplicates=0 skipped=0');
  assert.deepEqual(readFileSync(fixture.out).subarray(0, edited.length), edited);
  assert.deepEqual(readFileSync(fixture.out + '.bak'), edited);
});

test('updates a changed hash and size while keeping the original ID and intake state', (t) => {
  const fixture = makeFixture(t);
  const path = join(fixture.root, 'sample.txt');
  put(path, 'abc');
  success(fixture);
  const [original] = simpleRows(fixture.out);
  writeFileSync(fixture.out, header + '\n' + Object.values({
    ...original, processing_status: 'done', notes: 'Owner note',
  }).join(',') + '\n');
  const before = readFileSync(fixture.out);
  writeFileSync(path, 'hello');
  assert.equal(success(fixture), 'scanned=1 new=0 changed=1 missing=0 duplicates=0 skipped=0');
  const csv = readFileSync(fixture.out, 'utf8');
  assert.ok(csv.includes('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824,5'));
  assert.ok(csv.includes('R-0001,sample.txt,,,' + original.date_received + ','));
  assert.match(csv, /,done,unverified,not-for-publication,personal,,,"Owner note\ncontent changed \d{4}-\d{2}-\d{2}"\n$/u);
  assert.deepEqual(readFileSync(fixture.out + '.bak'), before);
});

test('retains missing rows and their first missing note and never reuses their IDs', (t) => {
  const fixture = makeFixture(t);
  const path = join(fixture.root, 'a.txt');
  put(path, 'abc');
  success(fixture);
  unlinkSync(path);
  put(join(fixture.root, 'b.txt'), 'def');
  assert.equal(success(fixture), 'scanned=1 new=1 changed=0 missing=1 duplicates=0 skipped=0');
  const snapshot = readFileSync(fixture.out);
  const [missing, arrived] = simpleRows(fixture.out);
  assert.equal(missing.resource_id, 'R-0001');
  assert.equal(missing.original_path, 'a.txt');
  assert.match(missing.notes, /^missing since \d{4}-\d{2}-\d{2}$/u);
  assert.equal(arrived.resource_id, 'R-0002');
  assert.equal(success(fixture), 'scanned=1 new=0 changed=0 missing=1 duplicates=0 skipped=0');
  assert.deepEqual(readFileSync(fixture.out), snapshot);
});

test('flags later duplicate rows by ID and appends the marker once', (t) => {
  const fixture = makeFixture(t);
  put(join(fixture.root, 'z-first.txt'), 'same');
  success(fixture);
  put(join(fixture.root, 'a-later.txt'), 'same');
  assert.equal(success(fixture), 'scanned=2 new=1 changed=0 missing=0 duplicates=1 skipped=0');
  const snapshot = readFileSync(fixture.out);
  const [first, later] = simpleRows(fixture.out);
  assert.equal(first.notes, '');
  assert.equal(later.original_path, 'a-later.txt');
  assert.equal(later.notes, 'duplicate of R-0001');
  assert.equal(success(fixture), 'scanned=2 new=0 changed=0 missing=0 duplicates=1 skipped=0');
  assert.deepEqual(readFileSync(fixture.out), snapshot);
});

test('links a possible rename to its missing row and gives the new row conservative defaults', (t) => {
  const fixture = makeFixture(t);
  const originalPath = join(fixture.root, 'original.txt');
  put(originalPath, 'same bytes after rename');
  success(fixture);
  const [original] = simpleRows(fixture.out);
  const decisions = {
    source: 'Owner source',
    related_records: 'project:example',
    processing_status: 'done',
    verification_status: 'verified',
    publication_status: 'candidate',
    sensitivity: 'confidential',
    inconsistencies: 'Mixed dates',
    missing_information: 'Issuer',
    notes: 'Owner note',
  };
  put(fixture.out, header + '\n' + Object.values({ ...original, ...decisions }).join(',') + '\n');
  renameSync(originalPath, join(fixture.root, 'renamed.txt'));

  assert.equal(success(fixture), 'scanned=1 new=1 changed=0 missing=1 duplicates=0 skipped=0');
  const snapshot = readFileSync(fixture.out);
  const [missing, renamed] = readInventory(snapshot).rows;
  assert.match(missing.notes, /^Owner note\nmissing since \d{4}-\d{2}-\d{2}$/u);
  assert.deepEqual({ ...missing, notes: 'Owner note' }, { ...original, ...decisions });
  assert.deepEqual(renamed, {
    ...original,
    resource_id: 'R-0002',
    original_path: 'renamed.txt',
    date_received: renamed.date_received,
    notes: 'possibly renamed from R-0001',
  });
  assert.equal(success(fixture), 'scanned=1 new=0 changed=0 missing=1 duplicates=0 skipped=0');
  assert.deepEqual(readFileSync(fixture.out), snapshot);
});

test('uses the local calendar date just after midnight', (t) => {
  const fixture = makeFixture(t);
  const changed = join(fixture.root, 'changed.txt');
  const missing = join(fixture.root, 'missing.txt');
  put(changed, 'original');
  put(missing, 'will go missing');
  success(fixture);
  put(changed, 'updated');
  unlinkSync(missing);
  put(join(fixture.root, 'new.txt'), 'new file');
  const clock = join(fixture.dir, 'clock.cjs');
  put(clock, `
    const RealDate = Date;
    global.Date = class extends RealDate {
      constructor(...args) {
        super(...(args.length ? args : ['2026-12-10T22:30:00.000Z']));
      }
    };
    if (new Date().getHours() !== 0) throw new Error('Expected local time 00:30.');
  `);
  const run = invoke(fixture.args, cli, ['--require', clock], { ...process.env, TZ: 'Africa/Kigali' });
  assert.equal(run.status, 0, run.stderr);
  const [updated, gone, arrived] = simpleRows(fixture.out);
  assert.equal(updated.notes, 'content changed 2026-12-11');
  assert.equal(gone.notes, 'missing since 2026-12-11');
  assert.equal(arrived.date_received, '2026-12-11');
});

test('tolerates trailing blank lines and still rejects blank records between rows', (t) => {
  const fixture = makeFixture(t);
  put(join(fixture.root, 'first.txt'), 'first');
  success(fixture);
  const [first] = simpleRows(fixture.out);
  const edited = Buffer.from('\uFEFF' + header + '\r\n' + Object.values(first).join(',') + '\r\n\r\n \t\r\n');
  writeFileSync(fixture.out, edited);
  assert.equal(success(fixture), 'scanned=1 new=0 changed=0 missing=0 duplicates=0 skipped=0');
  assert.deepEqual(readFileSync(fixture.out), edited);
  put(join(fixture.root, 'second.txt'), 'second');
  assert.equal(success(fixture), 'scanned=2 new=1 changed=0 missing=0 duplicates=0 skipped=0');
  assert.deepEqual(readFileSync(fixture.out + '.bak'), edited);
  const updated = readFileSync(fixture.out, 'utf8');
  assert.match(updated, /\r\nR-0002,second\.txt,[^\r\n]*\r\n$/u);
  writeFileSync(fixture.out, updated.replace('\r\nR-0002', '\r\n\r\nR-0002'));
  assert.equal(invoke(fixture.args).status, 1);
});

test('skips excluded folders without listing them and skips guides, hidden files and links', (t) => {
  const fixture = makeFixture(t);
  const excluded = ['90-restricted', '_templates', '.hidden', 'linked-dir'];
  for (const name of excluded.slice(0, 3)) put(join(fixture.root, name, 'unread.txt'), 'forbidden');
  for (const name of ['.hidden-file', 'README.md', 'desktop.ini', 'Thumbs.db']) {
    put(join(fixture.root, name), 'forbidden');
  }
  put(join(fixture.dir, 'link-target', 'unread.txt'), 'forbidden');
  const linkType = process.platform === 'win32' ? 'junction' : 'dir';
  symlinkSync(join(fixture.dir, 'link-target'), join(fixture.root, 'linked-dir'), linkType);
  let windowsSkipped = 0;
  if (process.platform === 'win32') {
    const attrib = join(process.env.SystemRoot, 'System32', 'attrib.exe');
    for (const name of ['attribute-hidden-dir', 'attribute-hidden-file']) excluded.push(name);
    put(join(fixture.root, 'attribute-hidden-dir', 'unread.txt'), 'forbidden');
    put(join(fixture.root, 'attribute-hidden-file'), 'forbidden');
    for (const name of excluded.slice(-2)) execFileSync(attrib, ['+h', join(fixture.root, name)]);
    windowsSkipped = 2;
  }
  put(join(fixture.root, 'visible.txt'), 'synthetic content marker');
  const nested = 'nested [safe]';
  const nestedFile = nested + '/résumé.txt';
  put(join(fixture.root, nestedFile), 'another synthetic file');
  put(join(fixture.root, nested, '90-RESTRICTED', 'unread.txt'), 'forbidden');
  put(join(fixture.root, nested, '_Templates', 'unread.txt'), 'forbidden');
  const probe = join(fixture.dir, 'visit-probe.cjs');
  const accessLog = join(fixture.dir, 'access-log.txt');
  const windowsLog = join(fixture.dir, 'powershell-listings.txt');
  put(probe, `
    const fs = require('node:fs');
    const child = require('node:child_process');
    const { syncBuiltinESMExports } = require('node:module');
    const { relative, sep } = require('node:path');
    const root = ${JSON.stringify(fixture.root)};
    const log = fs.openSync(${JSON.stringify(accessLog)}, 'a');
    for (const method of ['readdirSync', 'openSync']) {
      const original = fs[method];
      fs[method] = function (path, ...args) {
        if (typeof path === 'string') {
          const fromRoot = relative(root, path).split(sep).join('/');
          fs.writeSync(log, JSON.stringify([method, fromRoot]) + '\\n');
        }
        return original.call(this, path, ...args);
      };
    }
    const execFileSync = child.execFileSync;
    child.execFileSync = function (executable, args, options) {
      fs.writeSync(log, JSON.stringify(['powershell', relative(root, options.cwd)]) + '\\n');
      const command = ${JSON.stringify(`
        function Get-ChildItem {
          param([string] $LiteralPath, [switch] $Force)
          [IO.File]::AppendAllText($env:INVENTORY_TEST_LISTINGS, $LiteralPath + [Environment]::NewLine)
          Microsoft.PowerShell.Management\\Get-ChildItem @PSBoundParameters
        }
      `)};
      return execFileSync(executable, [...args.slice(0, -1), command + args.at(-1)], {
        ...options, env: { ...process.env, INVENTORY_TEST_LISTINGS: ${JSON.stringify(windowsLog)} },
      });
    };
    syncBuiltinESMExports();
  `);
  const run = invoke([...fixture.args, '--verbose', '--dry-run'], cli, ['--require', probe]);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stderr, '');
  assert.equal(run.stdout.trimEnd(), [
    `scanned=2 new=2 changed=0 missing=0 duplicates=0 skipped=${10 + windowsSkipped}`,
    'scanned ' + JSON.stringify(nestedFile),
    'scanned "visible.txt"',
  ].join('\n'));
  const paths = readFileSync(accessLog, 'utf8').trimEnd().split('\n').map((line) => JSON.parse(line));
  const listings = paths.filter(([method]) => method === 'readdirSync');
  const launches = paths.filter(([method]) => method === 'powershell');
  if (process.platform === 'win32') {
    assert.deepEqual(launches, [['powershell', '']]);
    assert.deepEqual(listings, []);
    assert.deepEqual(readFileSync(windowsLog, 'utf8').trimEnd().split(/\r?\n/u), [fixture.root, join(fixture.root, nested)]);
  } else {
    assert.deepEqual(launches, []);
    assert.deepEqual(listings, [['readdirSync', ''], ['readdirSync', nested]]);
  }
  const resourcesOpened = paths.filter(([method, path]) => method === 'openSync' && !path.startsWith('../'));
  assert.deepEqual(resourcesOpened.map(([, path]) => path).sort(), [nestedFile, 'visible.txt']);
});

test('round-trips quoted path fields with commas, double quotes and line breaks', (t) => {
  const fixture = makeFixture(t);
  const path = 'report,"draft"\nline.txt';
  const quotedPath = '"report,""draft""\nline.txt"';
  put(join(fixture.root, 'with,comma.txt'), 'abc');
  // Windows cannot create a name containing a quote or newline. Reconcile a portable CSV row instead.
  if (process.platform !== 'win32') {
    put(join(fixture.root, path), 'hello');
    assert.equal(success(fixture), 'scanned=2 new=2 changed=0 missing=0 duplicates=0 skipped=0');
    assert.ok(readFileSync(fixture.out, 'utf8').includes(',' + quotedPath + ','));
  } else {
    put(fixture.out, header + '\n' + [
      'R-0040', quotedPath, '', '', '2026-12-01',
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824', '5', '', 'new',
      'unverified', 'not-for-publication', 'personal', '', '', '',
    ].join(',') + '\n');
    assert.equal(success(fixture), 'scanned=1 new=1 changed=0 missing=1 duplicates=0 skipped=0');
    assert.ok(readFileSync(fixture.out, 'utf8').includes('R-0040,' + quotedPath + ','));
    assert.ok(readFileSync(fixture.out, 'utf8').includes('R-0041,"with,comma.txt",'));
  }
  const snapshot = readFileSync(fixture.out);
  success(fixture);
  assert.deepEqual(readFileSync(fixture.out), snapshot);
});

test('dry run matches write counts including changes and missing files, and creates nothing', (t) => {
  const fixture = makeFixture(t);
  const path = join(fixture.root, 'sample.txt');
  put(path, 'abc');
  put(join(fixture.root, 'gone.txt'), 'temporary');
  const forecast = success(fixture, ['--dry-run']);
  assert.equal(existsSync(dirname(fixture.out)), false);
  assert.equal(success(fixture), forecast);
  const snapshot = readFileSync(fixture.out);
  writeFileSync(path, 'new bytes');
  unlinkSync(join(fixture.root, 'gone.txt'));
  assert.equal(success(fixture, ['--dry-run']), 'scanned=1 new=0 changed=1 missing=1 duplicates=0 skipped=0');
  assert.deepEqual(readFileSync(fixture.out), snapshot);
  assert.equal(existsSync(fixture.out + '.bak'), false);
  assert.equal(existsSync(fixture.out + '.lock'), false);
});

test('rejects roots and outputs outside a checkout’s .scratch exception', (t) => {
  const fixture = makeFixture(t);
  for (const args of [
    ['--root', repo, '--out', fixture.out],
    ['--root', fixture.root, '--out', join(repo, 'docs', 'disallowed.csv')],
    ['--root', fixture.root, '--out', join(repo, '.scratch-adjacent', 'disallowed.csv')],
  ]) {
    const run = invoke(args);
    assert.equal(run.status, 2, run.stderr);
    assert.equal(run.stdout, '');
    assert.match(run.stderr, /must be under its \.scratch directory/u);
  }
  assert.equal(existsSync(dirname(fixture.out)), false);
});

test('rejects linked root and output paths as well as direct excluded paths', (t) => {
  const fixture = makeFixture(t);
  const link = join(fixture.dir, 'linked-parent');
  symlinkSync(fixture.root, link, process.platform === 'win32' ? 'junction' : 'dir');
  const excluded = join(fixture.root, '90-restricted');
  for (const [args, message] of [
    [['--root', link, '--out', fixture.out], /links or junctions/u],
    [['--root', fixture.root, '--out', join(link, 'bad.csv')], /links or junctions/u],
    [['--root', excluded, '--out', fixture.out], /outside excluded directories/u],
    [['--root', fixture.root, '--out', join(excluded, 'bad.csv')], /outside excluded directories/u],
    [['--root', fixture.root, '--out', join(fixture.root, 'overlap.csv')], /outside the resource root/u],
  ]) {
    const run = invoke(args);
    assert.equal(run.status, 2, run.stderr);
    assert.equal(run.stdout, '');
    assert.match(run.stderr, message);
  }
});

test('requires both paths outside platform', (t) => {
  const fixture = makeFixture(t);
  const entry = copyCli(join(fixture.dir, 'checkout'));
  for (const args of [[], fixture.args.slice(0, 2), fixture.args.slice(2)]) {
    const run = invoke(args, entry);
    assert.equal(run.status, 2, run.stderr);
    assert.equal(run.stdout, '');
    assert.match(run.stderr, /--root and --out are required/u);
  }
});

test('uses platform defaults against synthetic sibling directories', (t) => {
  const fixture = makeFixture(t);
  const entry = copyCli(join(fixture.dir, 'platform'));
  put(join(fixture.dir, 'owner-resources', 'sample.txt'), 'synthetic');
  const run = invoke([], entry);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trimEnd(), 'scanned=1 new=1 changed=0 missing=0 duplicates=0 skipped=0');
  assert.equal(simpleRows(join(fixture.dir, 'content-workbench', 'inventory', 'resource-inventory.csv'))[0].original_path, 'sample.txt');
});

test('the suite in a synthetic platform checkout leaves its sibling folders unchanged', (t) => {
  const fixture = makeFixture(t);
  const platform = join(fixture.dir, 'platform');
  copyCli(platform, true);
  const ownerResources = join(fixture.dir, 'owner-resources');
  const workbench = join(fixture.dir, 'content-workbench');
  put(join(ownerResources, 'folder', 'sample.txt'), 'synthetic owner file');
  put(join(workbench, 'inventory', 'resource-inventory.csv'), header + '\n');
  const snapshot = () => [ownerResources, workbench].map((directory) =>
    ['', ...readdirSync(directory, { recursive: true }).sort()].map((path) => {
      const stat = lstatSync(join(directory, path));
      return { path, size: stat.size, modified: stat.mtimeMs };
    }),
  );
  const before = snapshot();
  // The copied suite needs its own runner, outside the parent runner's worker mode.
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const run = spawnSync(process.execPath, [
    '--test', '--test-reporter=spec', '--test-skip-pattern', t.name, 'tools/content/',
  ], { cwd: platform, encoding: 'utf8', env });
  assert.ifError(run.error);
  assert.deepEqual(snapshot(), before);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /✔ requires both paths outside platform/u);
  assert.match(run.stdout, /✔ removes stale inventory temps under the lock/u);
});

test('an active writer lock preserves both the other writer’s lock and its output', (t) => {
  const fixture = makeFixture(t);
  const stale = join(dirname(fixture.out), '.inventory-stale.tmp');
  put(fixture.out, header + '\n');
  put(fixture.out + '.lock', 'other writer');
  put(stale, 'other writer temporary file');
  for (const args of [
    fixture.args,
    ['--root', fixture.root, '--out', join(dirname(fixture.out), 'custom.csv')],
  ]) {
    const run = invoke(args);
    assert.equal(run.status, 1);
    assert.equal(run.stdout, '');
    assert.equal(run.stderr.trimEnd(), 'Inventory could not lock the output because resource-inventory.csv.lock exists. After making sure no other run is active, delete resource-inventory.csv.lock.');
  }
  assert.equal(readFileSync(fixture.out, 'utf8'), header + '\n');
  assert.equal(readFileSync(fixture.out + '.lock', 'utf8'), 'other writer');
  assert.equal(readFileSync(stale, 'utf8'), 'other writer temporary file');
  assert.equal(existsSync(fixture.out + '.bak'), false);
});

test('removes stale inventory temps under the lock and syncs both replacements before renaming', (t) => {
  const fixture = makeFixture(t);
  const stale = join(dirname(fixture.out), '.inventory-stale.tmp');
  const unrelated = join(dirname(fixture.out), 'keep.tmp');
  put(fixture.out, header + '\n');
  put(stale, 'stale inventory bytes');
  put(unrelated, 'unrelated');
  put(join(fixture.root, 'sample.txt'), 'sample');
  success(fixture, ['--dry-run']);
  assert.equal(existsSync(stale), true);

  const probe = join(fixture.dir, 'sync-probe.cjs');
  put(probe, `
    const assert = require('node:assert/strict');
    const fs = require('node:fs');
    const { syncBuiltinESMExports } = require('node:module');
    const lock = ${JSON.stringify(fixture.out + '.lock')};
    const stale = ${JSON.stringify(stale)};
    const open = fs.openSync;
    const write = fs.writeFileSync;
    const sync = fs.fsyncSync;
    const rename = fs.renameSync;
    const unlink = fs.unlinkSync;
    const files = new Map();
    const written = new Set();
    const synced = new Set();
    fs.openSync = function (path, ...args) {
      const fd = open(path, ...args);
      if (typeof path === 'string' && path.endsWith('.tmp')) files.set(fd, path);
      return fd;
    };
    fs.writeFileSync = function (fd, ...args) {
      write(fd, ...args);
      if (files.has(fd)) written.add(files.get(fd));
    };
    fs.fsyncSync = function (fd) {
      assert.ok(written.has(files.get(fd)));
      sync(fd);
      synced.add(files.get(fd));
    };
    fs.renameSync = function (source, destination) {
      assert.ok(synced.has(source));
      rename(source, destination);
    };
    fs.unlinkSync = function (path) {
      if (path === stale) assert.ok(fs.existsSync(lock));
      unlink(path);
    };
    syncBuiltinESMExports();
  `);
  const run = invoke(fixture.args, cli, ['--require', probe]);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trimEnd(), 'scanned=1 new=1 changed=0 missing=0 duplicates=0 skipped=0');
  assert.deepEqual(readdirSync(dirname(fixture.out)).sort(), ['keep.tmp', 'resource-inventory.csv', 'resource-inventory.csv.bak']);
  assert.equal(readFileSync(fixture.out + '.bak', 'utf8'), header + '\n');
});

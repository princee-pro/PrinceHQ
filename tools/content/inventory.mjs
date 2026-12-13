#!/usr/bin/env node
import { closeSync, mkdirSync, openSync, readFileSync, realpathSync, unlinkSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { readInventory, writeInventory } from './inventory-csv.mjs';
import {
  atomicWrite, checkPath, contains, isInventoryTemp, optionalStat, removeStaleTemps, scanResources, UsageError,
} from './inventory-files.mjs';
import { reconcile } from './inventory-rows.mjs';

const repo = realpathSync.native(fileURLToPath(new URL('../../', import.meta.url)));

function options() {
  let values;
  try {
    ({ values } = parseArgs({
      options: {
        root: { type: 'string' },
        out: { type: 'string' },
        'dry-run': { type: 'boolean' },
        verbose: { type: 'boolean' },
      },
    }));
  } catch {
    throw new UsageError('Usage: node tools/content/inventory.mjs [--root <dir>] [--out <csv>] [--dry-run] [--verbose]');
  }
  if (basename(repo).toLowerCase() === 'platform') {
    values.root ??= join(dirname(repo), 'owner-resources');
    values.out ??= join(dirname(repo), 'content-workbench', 'inventory', 'resource-inventory.csv');
  }
  if (!values.root || !values.out) throw new UsageError('--root and --out are required outside the platform checkout.');
  return values;
}

let stage = 'validate the paths';
const lockName = 'resource-inventory.csv.lock';

function run() {
  const args = options();
  const out = checkPath(resolve(args.out), repo, 'file');
  const outputDirectory = dirname(out);
  const backup = checkPath(out + '.bak', repo, 'file');
  // Temporary files share the output directory across all --out names.
  const lock = checkPath(join(outputDirectory, lockName), repo, 'file');
  if (contains(lock, out) || isInventoryTemp(basename(out))) {
    throw new UsageError('The inventory output cannot use a reserved sidecar or temporary file name.');
  }
  const root = checkPath(resolve(args.root), repo, 'directory');
  if (contains(root, out) || contains(root, backup) || contains(root, lock)) {
    throw new UsageError('The inventory and its sidecars must be outside the resource root.');
  }

  let locked = false;
  let scan;
  let result;
  try {
    if (!args['dry-run']) {
      stage = 'prepare the output directory';
      mkdirSync(outputDirectory, { recursive: true });
      stage = 'lock the output';
      const fd = openSync(lock, 'wx', 0o600);
      locked = true;
      closeSync(fd);
      stage = 'clean up temporary inventory files';
      removeStaleTemps(outputDirectory);
    }
    stage = 'read the inventory CSV';
    const original = optionalStat(out) ? readFileSync(out) : undefined;
    const inventory = readInventory(original);
    stage = 'scan the resource root';
    scan = scanResources(root);
    stage = 'reconcile the inventory CSV';
    const now = new Date();
    const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map((part, index) => String(part).padStart(index === 0 ? 4 : 2, '0')).join('-');
    result = reconcile(inventory.rows, scan.files, date);

    if (!args['dry-run'] && (!original || result.modified)) {
      stage = 'write the inventory CSV';
      const content = writeInventory(inventory);
      if (original) atomicWrite(backup, original);
      atomicWrite(out, content);
    }
  } finally {
    if (locked) unlinkSync(lock);
  }
  const counts = { scanned: scan.files.length, ...result.counts, skipped: scan.skipped };
  console.log(Object.entries(counts).map(([name, count]) => `${name}=${count}`).join(' '));
  if (args.verbose) {
    for (const { original_path } of scan.files) console.log('scanned ' + JSON.stringify(original_path));
    for (const path of result.missing) console.log('missing ' + JSON.stringify(path));
  }
}

try {
  run();
} catch (error) {
  if (error instanceof UsageError) {
    console.error(error.message);
    process.exitCode = 2;
  } else {
    if (stage === 'lock the output' && error.code === 'EEXIST') {
      console.error(`Inventory could not lock the output because ${lockName} exists. After making sure no other run is active, delete ${lockName}.`);
    } else {
      console.error(`Inventory could not ${stage}.`);
    }
    process.exitCode = 1;
  }
}

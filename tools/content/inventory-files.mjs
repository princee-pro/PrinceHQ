import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import {
  closeSync, constants, fstatSync, fsyncSync, lstatSync, openSync, readdirSync, readSync,
  realpathSync, renameSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { dirname, isAbsolute, join, parse, relative, sep } from 'node:path';

const excludedDirectories = new Set(['90-restricted', '_templates']);
const excludedFiles = new Set(['desktop.ini', 'thumbs.db', 'readme.md']);

export class UsageError extends Error {}

export function contains(directory, path) {
  const fromDirectory = relative(directory, path);
  return fromDirectory !== '..' && !fromDirectory.startsWith('..' + sep) && !isAbsolute(fromDirectory);
}

function normalizedName(name) {
  return process.platform === 'win32' ? name.toLowerCase().replace(/[. ]+$/u, '') : name.toLowerCase();
}

export function optionalStat(path) {
  return lstatSync(path, { throwIfNoEntry: false });
}

function checkReservedSegments(path) {
  if (path.split(sep).some((name) => excludedDirectories.has(normalizedName(name)))) {
    throw new UsageError('Inventory paths must stay outside excluded directories.');
  }
}

function checkCheckout(path, repo, kind) {
  // Also protect other worktrees, whose .git entry is a file.
  for (let current = kind === 'file' ? dirname(path) : path; ; current = dirname(current)) {
    if ((current === repo || optionalStat(join(current, '.git'))) &&
        (!contains(join(current, '.scratch'), path) || relative(join(current, '.scratch'), path) === '')) {
      throw new UsageError('Paths inside a Git checkout must be under its .scratch directory.');
    }
    if (current === dirname(current)) break;
  }
}

export function checkPath(path, repo, kind) {
  checkReservedSegments(path);
  const { root } = parse(path);
  const parts = path.slice(root.length).split(sep).filter(Boolean);
  let existing = root;
  let stat = lstatSync(root);
  for (let index = 0; index < parts.length; index += 1) {
    const next = join(existing, parts[index]);
    const nextStat = optionalStat(next);
    if (!nextStat) break;
    if (nextStat.isSymbolicLink()) throw new UsageError('Inventory paths cannot use symbolic links or junctions.');
    if (index < parts.length - 1 && !nextStat.isDirectory()) {
      throw new UsageError('Inventory path parents must be directories.');
    }
    existing = next;
    stat = nextStat;
  }
  const canonical = join(realpathSync.native(existing), relative(existing, path));
  checkReservedSegments(canonical);
  if (kind === 'directory' && (relative(existing, path) || !stat.isDirectory())) {
    throw new UsageError('The resource root must be an existing directory.');
  }
  if (kind === 'file' && !relative(existing, path) && !stat.isFile()) {
    throw new UsageError('The output and its sidecars must be regular files.');
  }
  checkCheckout(canonical, repo, kind);
  return canonical;
}

function windowsResourceEntries(root) {
  const powershell = join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const command = `
    $ErrorActionPreference = 'Stop'
    [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
    $excludedDirectories = @('${[...excludedDirectories].join("', '")}')
    $excludedFiles = @('${[...excludedFiles].join("', '")}')
    $excludedAttributes = [IO.FileAttributes]::Hidden -bor [IO.FileAttributes]::ReparsePoint
    $pending = [Collections.Generic.Stack[object]]::new()
    $pending.Push(@((Get-Location).ProviderPath, ''))
    while ($pending.Count -gt 0) {
      $directory, $prefix = $pending.Pop()
      if ($prefix -and ((Get-Item -LiteralPath $directory -Force).Attributes -band $excludedAttributes)) {
        continue
      }
      foreach ($entry in Get-ChildItem -LiteralPath $directory -Force) {
        $name = $entry.Name.TrimEnd([char[]]'. ').ToLowerInvariant()
        if ($entry.Name.StartsWith('.') -or ($entry.Attributes -band $excludedAttributes) -or
            $excludedDirectories.Contains($name) -or (!$entry.PSIsContainer -and $excludedFiles.Contains($name))) {
          'S'
          continue
        }
        $relativePath = $prefix + $entry.Name
        if ($entry.PSIsContainer) {
          'D ' + $relativePath
          $pending.Push(@($entry.FullName, ($relativePath + '/')))
        } else {
          'F ' + $relativePath
        }
      }
    }
  `;
  const output = execFileSync(powershell, ['-NoProfile', '-NonInteractive', '-Command', command], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
    maxBuffer: Infinity,
  });
  const directories = new Map();
  let skipped = 0;
  for (const line of output.split(/\r?\n/u)) {
    if (!line) continue;
    if (line === 'S') {
      skipped += 1;
      continue;
    }
    if (!/^[DF] ./u.test(line)) throw new Error('Invalid Windows resource entry.');
    const path = line.slice(2);
    const split = path.lastIndexOf('/') + 1;
    const prefix = path.slice(0, split);
    const name = path.slice(split);
    if (!directories.has(prefix)) directories.set(prefix, []);
    directories.get(prefix).push({ name, directory: line[0] === 'D' });
  }
  return { directories, skipped };
}

function hashFile(path, expected, buffer) {
  const fd = openSync(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || stat.dev !== expected.dev || stat.ino !== expected.ino) {
      throw new Error('The input changed during the scan.');
    }
    const hash = createHash('sha256');
    let size = 0;
    let count;
    while ((count = readSync(fd, buffer, 0, buffer.length, null)) > 0) {
      hash.update(buffer.subarray(0, count));
      size += count;
    }
    const after = fstatSync(fd);
    if (size !== stat.size || after.size !== stat.size || after.mtimeMs !== stat.mtimeMs) {
      throw new Error('The input changed during the scan.');
    }
    return { sha256: hash.digest('hex'), size_bytes: String(size) };
  } finally {
    closeSync(fd);
  }
}

export function scanResources(root) {
  const files = [];
  const buffer = Buffer.alloc(64 * 1024);
  const windows = process.platform === 'win32' ? windowsResourceEntries(root) : undefined;
  let skipped = windows?.skipped ?? 0;
  function walk(directory, prefix) {
    let entries = windows?.directories.get(prefix) ?? [];
    if (!windows) {
      entries = [];
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const name = normalizedName(entry.name);
        if (entry.name.startsWith('.') || excludedDirectories.has(name) ||
            (entry.isFile() && excludedFiles.has(name)) || !(entry.isDirectory() || entry.isFile())) {
          skipped += 1;
          continue;
        }
        entries.push({ name: entry.name, directory: entry.isDirectory() });
      }
    }
    for (const entry of entries) {
      const path = join(directory, entry.name);
      const original_path = prefix + entry.name;
      const stat = lstatSync(path);
      if (entry.directory && stat.isDirectory()) {
        walk(path, original_path + '/');
      } else if (!entry.directory && stat.isFile()) {
        files.push({ original_path, ...hashFile(path, stat, buffer) });
      } else {
        skipped += 1;
      }
    }
  }
  walk(root, '');
  files.sort((a, b) => a.original_path < b.original_path ? -1 : Number(a.original_path > b.original_path));
  return { files, skipped };
}

export function isInventoryTemp(name) {
  return /^\.inventory-.*\.tmp$/u.test(normalizedName(name));
}

export function removeStaleTemps(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isFile() && isInventoryTemp(entry.name)) {
      unlinkSync(join(directory, entry.name));
    }
  }
}

export function atomicWrite(path, content) {
  const temp = join(dirname(path), '.inventory-' + randomUUID() + '.tmp');
  const fd = openSync(temp, 'wx', 0o600);
  try {
    try {
      writeFileSync(fd, content);
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    renameSync(temp, path);
  } catch (error) {
    unlinkSync(temp);
    throw error;
  }
}

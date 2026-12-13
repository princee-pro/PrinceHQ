function newRow(file, number, date) {
  const segments = file.original_path.split('/');
  return {
    resource_id: 'R-' + String(number).padStart(4, '0'),
    ...file,
    category: segments.length > 1 ? segments[0] : '',
    date_received: date,
    processing_status: 'new',
    verification_status: 'unverified',
    publication_status: 'not-for-publication',
    sensitivity: 'personal',
  };
}

function appendNote(row, line) {
  row.notes = row.notes ? row.notes + '\n' + line : line;
}

export function reconcile(rows, files, date) {
  const byPath = new Map();
  const byId = new Map();
  let highestId = 0n;
  for (const row of rows) {
    if (!/^R-\d{4,}$/u.test(row.resource_id) || !row.original_path) throw new Error('Invalid inventory identity.');
    const id = BigInt(row.resource_id.slice(2));
    if (id < 1n || byId.has(id) || byPath.has(row.original_path)) throw new Error('Repeated inventory identity.');
    byId.set(id, row);
    byPath.set(row.original_path, row);
    if (id > highestId) highestId = id;
  }

  const lastExistingId = highestId;
  const counts = { new: 0, changed: 0, missing: 0, duplicates: 0 };
  const present = new Set();
  const missing = [];
  let modified = false;
  for (const file of files) {
    present.add(file.original_path);
    const row = byPath.get(file.original_path);
    if (!row) {
      highestId += 1n;
      const created = newRow(file, highestId, date);
      rows.push(created);
      byId.set(highestId, created);
      counts.new += 1;
      modified = true;
    } else if (row.sha256 !== file.sha256) {
      row.sha256 = file.sha256;
      row.size_bytes = file.size_bytes;
      appendNote(row, 'content changed ' + date);
      counts.changed += 1;
      modified = true;
    }
  }

  const orderedIds = [...byId.keys()].sort((a, b) => a < b ? -1 : 1);
  const firstPresentByHash = new Map();
  const firstMissingByHash = new Map();
  for (const id of orderedIds) {
    const row = byId.get(id);
    const notes = (row.notes ?? '').split(/\r\n|\n|\r/u);
    if (!present.has(row.original_path)) {
      if (!firstMissingByHash.has(row.sha256)) firstMissingByHash.set(row.sha256, row.resource_id);
      missing.push(row.original_path);
      counts.missing += 1;
      if (!notes.some((line) => /^missing since \d{4}-\d{2}-\d{2}$/u.test(line))) {
        appendNote(row, 'missing since ' + date);
        modified = true;
      }
      continue;
    }
    const missingMatch = firstMissingByHash.get(row.sha256);
    if (id > lastExistingId && missingMatch !== undefined) {
      appendNote(row, 'possibly renamed from ' + missingMatch);
    }
    const first = firstPresentByHash.get(row.sha256);
    if (first === undefined) {
      firstPresentByHash.set(row.sha256, row.resource_id);
      continue;
    }
    counts.duplicates += 1;
    const note = 'duplicate of ' + first;
    if (!notes.includes(note)) {
      appendNote(row, note);
      modified = true;
    }
  }
  return { counts, missing, modified };
}

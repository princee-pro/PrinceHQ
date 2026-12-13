import { readFileSync } from 'node:fs';
import { TextDecoder } from 'node:util';

const template = new URL('../../templates/workspace/workbench/resource-inventory.csv', import.meta.url);
export const columns = readFileSync(template, 'utf8').trimEnd().split(',');

export function readInventory(data) {
  if (data === undefined) {
    return { rows: [], bom: '', lineEnding: '\n', finalNewline: true };
  }

  const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(data);
  const bom = text.startsWith('\uFEFF') ? '\uFEFF' : '';
  const field = /("(?:""|[^"])*"|[^",\r\n]*)(,|\r\n|\n|\r|$)/y;
  const records = [];
  let row = [];
  let lineEnding;
  let finalNewline = false;
  let offset = bom.length;
  do {
    field.lastIndex = offset;
    const match = field.exec(text);
    if (!match) throw new Error('Invalid CSV field.');
    const value = match[1];
    row.push(value.startsWith('"') ? value.slice(1, -1).replaceAll('""', '"') : value);
    offset = field.lastIndex;
    const separator = match[2];
    if (separator !== ',') {
      if (separator) lineEnding ??= separator;
      if (row.length === 1 && /^[ \t]*$/u.test(value)) {
        records.push(null);
      } else {
        records.push(row);
        finalNewline = Boolean(separator);
      }
      row = [];
    }
  } while (offset < text.length || row.length > 0);

  while (records.at(-1) === null) records.pop();
  const [header, ...dataRows] = records;
  if (header?.length !== columns.length || columns.some((name, index) => name !== header[index])) {
    throw new Error('Unexpected CSV header.');
  }
  const rows = dataRows.map((values) => {
    if (values?.length !== columns.length) throw new Error('Unexpected CSV row length.');
    return Object.fromEntries(columns.map((name, index) => [name, values[index]]));
  });
  return { rows, bom, lineEnding: lineEnding ?? '\n', finalNewline };
}

function quote(value) {
  return /[",\r\n]/u.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
}

export function writeInventory({ rows, bom, lineEnding, finalNewline }) {
  const lines = [columns.join(','), ...rows.map((row) => columns.map((name) => quote(row[name] ?? '')).join(','))];
  return Buffer.from(bom + lines.join(lineEnding) + (finalNewline ? lineEnding : ''), 'utf8');
}

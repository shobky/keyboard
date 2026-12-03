import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const readJson = (relPath) => JSON.parse(readFileSync(resolve(ROOT, relPath), 'utf8'));

const isPrimitive = (v) => v === null || typeof v !== 'object';

/** JSON with 1-space indent where arrays of primitives and small leaf objects stay on one line (diff-friendly). */
export const stringifyCompact = (value, depth = 0) => {
  const pad = ' '.repeat(depth + 1);
  const end = ' '.repeat(depth);
  if (isPrimitive(value)) return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (value.every(isPrimitive)) return JSON.stringify(value);
    return `[\n${value.map((v) => pad + stringifyCompact(v, depth + 1)).join(',\n')}\n${end}]`;
  }
  const entries = Object.entries(value);
  if (entries.every(([, v]) => isPrimitive(v) || (Array.isArray(v) && v.every(isPrimitive)))) {
    const inline = JSON.stringify(value);
    if (inline.length <= 140) return inline;
  }
  return `{\n${entries.map(([k, v]) => `${pad}${JSON.stringify(k)}: ${stringifyCompact(v, depth + 1)}`).join(',\n')}\n${end}}`;
};

export const writeJson = (relPath, value) => {
  const target = resolve(ROOT, relPath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${stringifyCompact(value)}\n`);
};

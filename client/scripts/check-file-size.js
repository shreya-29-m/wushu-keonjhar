import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '../src');
const MAX_LINES = 400;
const EXTENSIONS = new Set(['.js', '.jsx', '.css']);

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files;
}

const files = walk(SRC_DIR);
const violations = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const lineCount = content === '' ? 0 : content.split(/\r?\n/).length;
  if (lineCount > MAX_LINES) {
    violations.push({
      file: path.relative(path.resolve(__dirname, '..'), file),
      lineCount,
    });
  }
}

if (violations.length > 0) {
  console.error(`File size check failed (max ${MAX_LINES} lines):`);
  for (const v of violations) {
    console.error(`  - ${v.file}: ${v.lineCount} lines`);
  }
  process.exit(1);
}

console.log(`File size check passed: ${files.length} files in src/ are all <= ${MAX_LINES} lines.`);

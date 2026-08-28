import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const entry of ['index.html', 'styles.css', 'app.js']) {
  const source = resolve(root, entry);
  if (!existsSync(source)) throw new Error(`Missing build file: ${entry}`);
  cpSync(source, resolve(output, entry));
}

const fontSource = resolve(root, 'assets', 'fonts');
if (existsSync(fontSource)) {
  mkdirSync(resolve(output, 'assets'), { recursive: true });
  cpSync(fontSource, resolve(output, 'assets', 'fonts'), { recursive: true });
}

console.log('The Shadow Interrogator build is ready in dist/.');

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const js = readFileSync(resolve(root, 'app.js'), 'utf8');
const css = readFileSync(resolve(root, 'styles.css'), 'utf8');

const checks = [
  ['page title', html.includes('The Shadow Interrogator')],
  ['local progress', js.includes('localStorage')],
  ['initial claim preserved', js.includes('initial_claim')],
  ['thinking drawer', js.includes('My thinking')],
  ['all four cases', ['case1', 'case2', 'case3', 'case4'].every((key) => js.includes(key))],
  ['final debrief', js.includes('debrief')],
  ['responsive layout', css.includes('@media (max-width: 760px)')],
  ['reduced motion', css.includes('prefers-reduced-motion')],
];

const failed = checks.filter(([, passed]) => !passed);
for (const [label, passed] of checks) console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`);
if (failed.length) process.exit(1);

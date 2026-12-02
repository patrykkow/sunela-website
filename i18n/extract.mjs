// Lists every unique translatable string in the Polish page, in page order. Usage: node i18n/extract.mjs > list.txt
import { readFileSync } from 'node:fs';
import { walk } from './lib.mjs';
const html = readFileSync(new URL('../sunela/index.html', import.meta.url), 'utf8');
const seen = new Set();
const add = s => { if (!seen.has(s)) { seen.add(s); console.log(JSON.stringify(s)); } };
walk(html, t => { add(t); }, (a, v) => { add(v); });
console.error(seen.size, 'unique strings');

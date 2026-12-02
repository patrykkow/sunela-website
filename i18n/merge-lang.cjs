// Joins a numbered translation file with the Polish keys into i18n/<lang>.json and checks it.
// The numbering follows the key order of i18n/en.json (print it with: node i18n/merge-lang.cjs --list).
// Usage: node i18n/merge-lang.cjs <lang> <numbered.json>   where numbered.json is {"1": "...", "2": "...", ...}
const fs = require('fs'), path = require('path');
const DIR = __dirname;
const en = JSON.parse(fs.readFileSync(path.join(DIR, 'en.json'), 'utf8'));
const keys = Object.keys(en);
if (process.argv[2] === '--list') { keys.forEach((k, i) => console.log(`${i + 1}\t${en[k]}`)); process.exit(0); }
const [lang, file] = process.argv.slice(2);
const vals = JSON.parse(fs.readFileSync(file, 'utf8'));
const problems = [];
if (Object.keys(vals).length !== keys.length) problems.push(`count ${Object.keys(vals).length} != ${keys.length}`);
const out = {};
keys.forEach((k, i) => {
  const v = vals[String(i + 1)], e = en[k];
  if (typeof v !== 'string' || !v.trim()) { problems.push(`#${i + 1} missing`); return; }
  if (v.includes('—')) problems.push(`#${i + 1} has an em dash`);
  // fragments keep the shape of the source: a leading comma, colon or full stop, a closing bracket, a &nbsp; at either end, the " / " line break
  if (/^[,.)]/.test(e) !== /^[,.)]/.test(v.replace(/^ /, ''))) problems.push(`#${i + 1} leading punctuation differs`);
  if (/&nbsp;$/.test(e) !== /&nbsp;$/.test(v)) problems.push(`#${i + 1} trailing &nbsp; differs`);
  if (/^&nbsp;/.test(e) !== /^&nbsp;/.test(v)) problems.push(`#${i + 1} leading &nbsp; differs`);
  if (e.includes(' / ') !== v.includes(' / ')) problems.push(`#${i + 1} line break marker " / " differs`);
  out[k] = v;
});
// the highlighted word of the hero title must be the title's last word (title and word are read from the Polish page)
const hero = fs.readFileSync(path.join(DIR, '..', 'sunela', 'index.html'), 'utf8').match(/<h1 class="h" data-split="soft" data-hl="([^"]+)">([^<]+)<\/h1>/);
const hl = hero && out[hero[1]], title = hero && out[hero[2]];
if (!title || !title.endsWith(' ' + hl)) problems.push(`hero highlight "${hl}" is not the last word of "${title}"`);
if (problems.length) { console.log(lang + ': PROBLEMS\n  ' + problems.join('\n  ')); process.exitCode = 1; }
else { fs.writeFileSync(path.join(DIR, `${lang}.json`), JSON.stringify(out, null, 2) + '\n'); console.log(`${lang}: ${keys.length} lines written to i18n/${lang}.json`); }

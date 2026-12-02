// Builds the English, German, French, Spanish, Italian and Russian pages from the Polish source pages:
//   sunela/index.html                      -> sunela/<lang>/index.html
//   sunela/polityka-prywatnosci/index.html -> sunela/<lang>/<privacy slug>/index.html (see META)
// Usage: node i18n/build.mjs   Run it once the Polish edits are done (it lists every Polish line still missing a translation).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { walk } from './lib.mjs';
const site = new URL('../sunela/', import.meta.url);
const read = p => readFileSync(new URL(p, site), 'utf8');
// brand names, codes, numbers and addresses that read the same in every language
const KEEP = new Set(['Sunela', 'SUNELA', 'PL', 'EN', 'DE', 'Polski', 'English', 'Deutsch', 'Dębe 47C', 'Dębe 47C, 62-817 Dębe',
  'Instagram', 'TikTok', 'Instagram&nbsp;@sunela_polska · TikTok&nbsp;@sunela.pl', 'sunela.pl','CZ', 'AT', 'NL', 'FR', 'IT', 'ES', 'sunelagastro.pl', 'WhatsApp',
  'info@sunela.pl', 'SUNELA SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ', 'NIP 8971924656', 'REGON 525772963', 'KRS 0001045375', 'pallet', 'truck',
  '+48&nbsp;739&nbsp;280&nbsp;721', '+48&nbsp;505&nbsp;066&nbsp;750', 'uodo.gov.pl',
  'SUNELA SPÓŁKA Z OGRANICZONĄ ODPOWIEDZIALNOŚCIĄ · Dębe 47C, 62-817 Dębe · NIP 8971924656 · KRS 0001045375',
  'Français', 'Español', 'Italiano', 'Русский', 'RU', 'Maksymilian Kubiak', 'Michał (Agroking)']);
const META = {
  en: { locale: 'en_GB', ld: 'Wholesale of Polish vegetables: full pallets and full truckloads, deliveries in Poland and across Europe.', privacy: 'privacy' },
  de: { locale: 'de_DE', ld: 'Großhandel mit polnischem Gemüse: volle Paletten und volle LKW, Lieferungen in Polen und ganz Europa.', privacy: 'datenschutz' },
  fr: { locale: 'fr_FR', ld: 'Grossiste en légumes polonais : palettes complètes et camions complets, livraisons en Pologne et dans toute l’Europe.', privacy: 'confidentialite' },
  es: { locale: 'es_ES', ld: 'Mayorista de verduras polacas: palés completos y camiones completos, entregas en Polonia y en toda Europa.', privacy: 'privacidad' },
  it: { locale: 'it_IT', ld: 'Ingrosso di verdure polacche: pallet completi e camion completi, consegne in Polonia e in tutta Europa.', privacy: 'privacy' },
  ru: { locale: 'ru_RU', ld: 'Оптовые поставки польских овощей: полные паллеты и полные грузовики, доставка по Польше и всей Европе.', privacy: 'privacy' }
};
// The Polish page leads with the owner's line (+48 505 066 750, Polish and English), and so does every language but German.
// German visitors get the line that speaks German (+48 739 280 721, Michał) first: the floating call button, "Prefer to call?",
// the form's phone, the business phone for search engines, the phone menu and the contact cards. (Since 2026-11-25 the line under
// the questions and the footer carry no phone number, so there is nothing to swap there.)
const DE_LINE = s => s.replace('href="tel:+48505066750"', 'href="tel:+48739280721"').replace('+48 505 066 750', '+48 739 280 721').replace('+48&nbsp;505&nbsp;066&nbsp;750', '+48&nbsp;739&nbsp;280&nbsp;721');
const inBlock = (s, start, end, fn) => { const a = s.indexOf(start); if (a < 0) throw new Error('block not found: ' + start); const b = s.indexOf(end, a) + end.length; return s.slice(0, a) + fn(s.slice(a, b)) + s.slice(b); };
const mustChange = (label, s, fn) => { const r = fn(s); if (r === s) throw new Error('German phone line: nothing changed in ' + label); return r; };
function germanLineFirst(out) {
  out = mustChange('call button', out, s => inBlock(s, '<a class="call-fab"', '</a>', DE_LINE));
  out = mustChange('sent panel', out, s => inBlock(s, '<p class="sent-call">', '</p>', DE_LINE));
  out = mustChange('form phone', out, s => inBlock(s, '<li><a href="tel:+48505066750"><svg', '</li>', DE_LINE));
  out = mustChange('search data', out, s => s.replace('"telephone":"+48505066750","contactPoint"', '"telephone":"+48739280721","contactPoint"'));
  out = mustChange('phone menu', out, s => inBlock(s, '<ul class="mm-phones">', '</ul>', b => b.replace(/<ul class="mm-phones">(<li>[^]*?<\/li>)(<li>[^]*?<\/li>)<\/ul>/, '<ul class="mm-phones">$2$1</ul>')));
  out = mustChange('contact cards', out, s => s.replace(/<a class="kcard kperson rv" style="--i:0" (href="tel:\+48505066750">[^]*?<\/a>)(\s*)<a class="kcard kperson rv" style="--i:1" (href="tel:\+48739280721">[^]*?<\/a>)/, (m, max, ws, mi) => `<a class="kcard kperson rv" style="--i:0" ${mi}${ws}<a class="kcard kperson rv" style="--i:1" ${max}`));
  return out;
}

let problems = 0;
// every language that has a dictionary next to this script
for (const lang of Object.keys(META).filter(l => existsSync(new URL(`${l}.json`, import.meta.url)))) {
  const dict = JSON.parse(readFileSync(new URL(`${lang}.json`, import.meta.url), 'utf8'));
  const missing = new Set(), used = new Set();
  const tr = s => {
    if (Object.hasOwn(dict, s)) { used.add(s); return dict[s]; }
    if (!KEEP.has(s)) missing.add(s);
    return undefined;
  };
  const priv = `/${lang}/${META[lang].privacy}/`;

  /* ---- the main page ---- */
  let out = walk(read('index.html'), tr, (a, v) => tr(v));
  out = out
    .replace('<html lang="pl">', `<html lang="${lang}">`)
    .replace('<meta property="og:locale" content="pl_PL">', `<meta property="og:locale" content="${META[lang].locale}">`)
    // this page's own address
    .replace('<link rel="canonical" href="https://sunela.pl/">', `<link rel="canonical" href="https://sunela.pl/${lang}/">`)
    .replace('<meta property="og:url" content="https://sunela.pl/">', `<meta property="og:url" content="https://sunela.pl/${lang}/">`)
    .replace(/"description":"[^"]*"/, `"description":"${META[lang].ld}"`)
    // the page sits one folder down, its files one folder up
    .replace(/(["'(])assets\//g, '$1../assets/')
    // the smaller copies listed in a srcset after the first one
    .replace(/srcset="[^"]*"/g, m => m.replace(/, assets\//g, ', ../assets/'))
    // the language button shows this page's language, both language menus mark it as current
    .replace(/(<use href="#i-globe"\/><\/svg>)PL(<span class="sr">)/, `$1${lang.toUpperCase()}$2`)
    .replace(/ aria-current="true">(Polski|PL)</g, '>$1<')
    .replace(new RegExp(`(<a href="/${lang}/" lang="${lang}" hreflang="${lang}")>`, 'g'), '$1 aria-current="true">')
    // the privacy policy in this language
    .replaceAll('href="/polityka-prywatnosci/"', `href="${priv}"`)
    // the catalogue e-mail subject
    .replace('?subject=Katalog', lang === 'en' ? '?subject=Catalogue' : '?subject=Katalog')
    // the narrow calendar shows month initials, taken from the translated month names
    .replace(/<span data-s="[^"]*">([^<]+)<\/span>/g, (m, mon) => `<span data-s="${mon[0]}">${mon}</span>`);
  if (lang === 'de') out = germanLineFirst(out);
  mkdirSync(new URL(`${lang}/`, site), { recursive: true });
  writeFileSync(new URL(`${lang}/index.html`, site), out);

  /* ---- the privacy page ---- */
  let p = walk(read('polityka-prywatnosci/index.html'), tr, (a, v) => tr(v));
  p = p
    .replace('<html lang="pl">', `<html lang="${lang}">`)
    .replace('<link rel="canonical" href="https://sunela.pl/polityka-prywatnosci/">', `<link rel="canonical" href="https://sunela.pl${priv}">`)
    .replaceAll('href="/#zapytanie"', `href="/${lang}/#zapytanie"`)
    .replaceAll('href="/"', `href="/${lang}/"`)
    .replace(/ aria-current="true">Polski</, '>Polski<')
    .replace(`<a href="${priv}" lang="${lang}" hreflang="${lang}">`, `<a href="${priv}" lang="${lang}" hreflang="${lang}" aria-current="true">`);
  if (lang === 'de') {
    p = mustChange('privacy text', p, s => inBlock(s, '<main', '</main>', DE_LINE));
    p = mustChange('privacy footer', p, s => s.replace('<a href="tel:+48505066750">+48 505 066 750</a> · <a href="tel:+48739280721">+48 739 280 721</a>', '<a href="tel:+48739280721">+48 739 280 721</a> · <a href="tel:+48505066750">+48 505 066 750</a>'));
  }
  mkdirSync(new URL(`${lang}/${META[lang].privacy}/`, site), { recursive: true });
  writeFileSync(new URL(`${lang}/${META[lang].privacy}/index.html`, site), p);

  // every page must carry its own address
  for (const [page, want] of [[out, `https://sunela.pl/${lang}/`], [p, `https://sunela.pl${priv}`]])
    if (!page.includes(`<link rel="canonical" href="${want}">`)) { console.log(`${lang}: canonical address missing (${want})`); problems++; }
  const unused = Object.keys(dict).filter(k => !used.has(k));
  problems += missing.size;
  console.log(`${lang}: ${used.size} strings translated, ${missing.size} missing${missing.size ? ':\n  ' + [...missing].map(s => JSON.stringify(s)).join('\n  ') : ''}${unused.length ? `\n  unused dictionary keys: ${unused.map(s => JSON.stringify(s)).join(', ')}` : ''}`);
}
process.exitCode = problems ? 1 : 0;

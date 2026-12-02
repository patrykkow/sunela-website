// Shared HTML walker for the translations: visits every text node and translatable attribute outside <script>/<style>.
// The Polish page (sunela/index.html) is the source; en/de pages are generated from it by build.mjs.
export const ATTRS = ['alt', 'aria-label', 'placeholder', 'title', 'value', 'data-product', 'data-hl', 'content'];
const hasWords = s => /\p{L}{2,}/u.test(s);

// Calls onText(text) for text segments and onAttr(name, value, tag) for attributes; each returns a replacement or undefined.
export function walk(html, onText, onAttr) {
  let out = '', i = 0;
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt < 0) { out += text(html.slice(i)); break; }
    out += text(html.slice(i, lt));
    // raw-text blocks pass through untouched (scripts, styles, comments)
    const rest = html.slice(lt, lt + 12).toLowerCase();
    if (rest.startsWith('<!--')) { const e = html.indexOf('-->', lt) + 3; out += html.slice(lt, e); i = e; continue; }
    if (rest.startsWith('<script') || rest.startsWith('<style')) {
      const name = rest.startsWith('<script') ? 'script' : 'style', e = html.indexOf('</' + name + '>', lt) + name.length + 3;
      out += html.slice(lt, e); i = e; continue;
    }
    const gt = html.indexOf('>', lt);
    out += tag(html.slice(lt, gt + 1));
    i = gt + 1;
  }
  return out;
  function text(t) {
    if (!hasWords(t)) return t;
    const lead = t.match(/^\s*/)[0], trail = t.match(/\s*$/)[0], core = t.trim();
    const r = onText(core);
    return r === undefined ? t : lead + r + trail;
  }
  function tag(t) {
    const name = (t.match(/^<\/?([a-zA-Z0-9-]+)/) || [])[1] || '';
    if (/^<meta\b/i.test(t) && !/(name="description"|property="og:(title|description|site_name)")/.test(t)) return t;
    return t.replace(/\s([a-zA-Z-]+)="([^"]*)"/g, (m, a, v) => {
      if (!ATTRS.includes(a) || !hasWords(v)) return m;
      if (a === 'value' && !/^(input|option)$/i.test(name)) return m;
      const r = onAttr(a, v, name);
      return r === undefined ? m : ` ${a}="${r}"`;
    });
  }
}

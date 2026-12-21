const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const base = new URL('https://anhhphuong06.github.io/LocketGold/');
const pages = ['index.html','tool.html','android/index.html','capcut/index.html','nf/index.html','install-guide/index.html',
  'tuy-chinh/index.html','shop/index.html','gioi-thieu/index.html','lien-he/index.html',
  'dieu-khoan/index.html','chinh-sach-bao-mat/index.html'];
const html = new Map(pages.map(p => [p, fs.readFileSync(path.join(root, p), 'utf8')]));

test('Public links and assets resolve within GitHub Pages, including fragment targets', () => {
  for (const [page, src] of html) {
    const current = new URL(page, base);
    for (const [, href] of src.matchAll(/\s(?:href|src)=["']([^"']+)["']/gi)) {
      const dest = new URL(href, current);
      if (dest.origin !== base.origin) continue;
      const context = page + ' → ' + href;
      assert.ok(dest.pathname.startsWith(base.pathname), context);
      const file = decodeURIComponent(dest.pathname.slice(base.pathname.length))
        + (dest.pathname.endsWith('/') ? 'index.html' : '');
      assert.ok(fs.statSync(path.join(root, file), {throwIfNoEntry:false})?.isFile(), context);
      if (dest.hash && html.has(file)) {
        assert.ok(html.get(file).includes('id="' + decodeURIComponent(dest.hash.slice(1)) + '"'), context);
      }
    }
  }
});

test('Every public page is linked and quick help has a matching dialog panel', () => {
  const seen = new Set(['index.html']);
  for (const page of seen) {
    const src = html.get(page);
    for (const [, href] of src.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const dest = new URL(href, new URL(page, base));
      if (!dest.href.startsWith(base.href)) continue;
      const p = dest.pathname.slice(base.pathname.length) + (dest.pathname.endsWith('/') ? 'index.html' : '');
      if (html.has(p)) seen.add(p);
    }
    for (const [, name] of src.matchAll(/data-help="([^"]+)"/g)) {
      assert.ok(src.includes('<section id="' + name + '"'), page + ' → ' + name);
    }
  }
  assert.deepEqual([...seen].sort(), [...pages].sort());
});

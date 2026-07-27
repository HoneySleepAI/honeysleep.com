const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');

const ribbonPages = [
  'index.html',
  'product.html',
  'support.html',
  'support-shipping.html',
  'support-returns.html',
  'support-warranty.html',
];

test('primary ribbons expose real Support and Blog child pages', () => {
  ribbonPages.forEach((file) => {
    const html = fs.readFileSync(file, 'utf8');

    assert.equal((html.match(/class="nav-dropdown"/g) || []).length, 2, `${file} needs two dropdowns`);
    assert.match(html, /href="\.\/support-shipping\.html"/);
    assert.match(html, /href="\.\/support-returns\.html"/);
    assert.match(html, /href="\.\/support-warranty\.html"/);
    assert.match(html, /href="\.\/blogs-science\.html"/);
    assert.match(html, /href="\.\/blogs-health\.html"/);
  });
});

test('dropdowns support hover, keyboard focus, and expanded mobile menus', () => {
  const css = fs.readFileSync('styles.css', 'utf8');

  assert.match(css, /\.nav-item:hover \.nav-dropdown/);
  assert.match(css, /\.nav-item:focus-within \.nav-dropdown/);
  assert.match(css, /\.nav-links\.is-open \.nav-dropdown\s*\{[^}]*position:\s*static/s);
  assert.match(css, /\.nav-dropdown__link:focus-visible/);
});

test('support subpages have a contained mobile navigation controller', () => {
  const script = fs.readFileSync('ribbon-nav.js', 'utf8');

  for (const file of ribbonPages.slice(3)) {
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /data-ribbon-nav-toggle/);
    assert.match(html, /id="supportSubpageNav"/);
    assert.match(html, /src="\.\/ribbon-nav\.js" defer/);
  }

  assert.match(script, /aria-expanded/);
  assert.match(script, /event\.key !== 'Escape'/);
  assert.match(script, /window\.innerWidth > 720/);
});

test('primary ribbons switch to a light palette after scrolling', () => {
  const css = fs.readFileSync('styles.css', 'utf8');
  const script = fs.readFileSync('top-ribbon.js', 'utf8');

  ribbonPages.forEach((file) => {
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /src="\.\/top-ribbon\.js" defer/);
  });

  assert.match(script, /window\.scrollY > 24/);
  assert.match(script, /top-ribbon--scrolled/);
  assert.match(css, /\.top-ribbon\.top-ribbon--scrolled\s*\{[^}]*background:\s*rgba\(246, 246, 242, 0\.94\)/s);
  assert.match(css, /\.top-ribbon--scrolled \.brand__text\s*\{[^}]*color:\s*#111517/s);
});

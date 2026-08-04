const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');

const ribbonPages = [
  'index.html',
  'product.html',
  'support.html',
  'support-setup.html',
  'support-shipping.html',
  'support-returns.html',
  'support-warranty.html',
];

const allRibbonPages = [
  ...ribbonPages,
  'blogs.html',
  'blogs-science.html',
  'blogs-health.html',
  'blog-article.html',
];

test('top ribbon orders Blogs before Support on every public page', () => {
  allRibbonPages.forEach((file) => {
    const html = fs.readFileSync(file, 'utf8');
    const nav = html.match(/<nav class="[^"]*\bnav-links\b[^"]*"[\s\S]*?<\/nav>/)?.[0];

    assert.ok(nav, `${file} needs a top-ribbon navigation`);
    const product = nav.indexOf('href="./product.html"');
    const blogs = nav.indexOf('href="./blogs.html"');
    const support = nav.indexOf('href="./support.html"');
    const about = nav.indexOf('href="./about.html"');

    assert.ok(product >= 0 && product < blogs, `${file} must place Product before Blogs`);
    assert.ok(blogs < support, `${file} must place Blogs before Support`);
    assert.ok(support < about, `${file} must place Support before About`);
  });
});

test('primary ribbons expose real Support and Blog child pages', () => {
  ribbonPages.forEach((file) => {
    const html = fs.readFileSync(file, 'utf8');

    assert.equal((html.match(/class="nav-dropdown"/g) || []).length, 2, `${file} needs two dropdowns`);
    assert.match(html, /href="\.\/support-setup\.html"/);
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

test('primary ribbons share compact dimensions and a visible blurred edge', () => {
  const sharedCss = fs.readFileSync('styles.css', 'utf8');
  const landingCss = fs.readFileSync('landing.css', 'utf8');
  const productCss = fs.readFileSync('product.css', 'utf8');

  assert.match(sharedCss, /\.top-ribbon\s*\{[^}]*min-height:\s*66px;[^}]*padding:\s*7px clamp\(20px,\s*4vw,\s*64px\);/s);
  assert.match(sharedCss, /\.top-ribbon::after\s*\{[^}]*bottom:\s*-5px;[^}]*height:\s*9px;[^}]*filter:\s*blur\(3px\);/s);
  assert.match(sharedCss, /\.support-page \.top-ribbon,\s*\.support-subpage \.top-ribbon\s*\{[^}]*width:\s*100%;[^}]*min-height:\s*66px;[^}]*1120px/s);
  assert.match(sharedCss, /@media \(max-width:\s*720px\)[\s\S]*?\.top-ribbon\s*\{[^}]*min-height:\s*58px;[^}]*padding:\s*6px 16px;/s);

  assert.match(landingCss, /\.landing-page \.top-ribbon\s*\{[^}]*min-height:\s*66px;[^}]*padding:\s*7px max\(24px,\s*calc\(\(100% - 1120px\) \/ 2\)\);/s);
  assert.match(landingCss, /@media \(max-width:\s*760px\)[\s\S]*?\.landing-page \.top-ribbon\s*\{[^}]*min-height:\s*58px;[^}]*padding:\s*6px 16px;/s);

  assert.match(productCss, /\.product-page \.product-ribbon\s*\{[^}]*padding-inline:\s*max\(24px,\s*calc\(\(100% - 1120px\) \/ 2\)\);/s);
  assert.match(productCss, /@media \(max-width:\s*720px\)[\s\S]*?\.product-page \.product-ribbon\s*\{[^}]*min-height:\s*58px;[^}]*padding:\s*6px 16px;/s);
});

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
  'about.html',
  '404.html',
];

const allRibbonPages = [
  ...ribbonPages,
  'blogs.html',
  'blogs-science.html',
  'blogs-health.html',
  'blog-article.html',
  'privacy-policy.html',
  'user-agreement.html',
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

test('landing ribbon does not mark Product as the current page', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const nav = html.match(/<nav class="[^"\n]*\bnav-links\b[^"\n]*"[\s\S]*?<\/nav>/)?.[0];

  assert.ok(nav, 'index.html needs a top-ribbon navigation');
  assert.doesNotMatch(nav, /nav-link--active/);
  assert.doesNotMatch(nav, /aria-current="page"/);
});

test('product ribbon marks Product as the current page', () => {
  const html = fs.readFileSync('product.html', 'utf8');

  assert.match(html, /class="nav-link nav-link--active" href="\.\/product\.html" aria-current="page">Product/);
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

  for (const file of ['support-setup.html', 'support-shipping.html', 'support-returns.html', 'support-warranty.html']) {
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /data-ribbon-nav-toggle/);
    assert.match(html, /id="supportSubpageNav"/);
    assert.match(html, /src="\.\/ribbon-nav\.js" defer/);
  }

  assert.match(script, /aria-expanded/);
  assert.match(script, /event\.key !== 'Escape'/);
  assert.match(script, /window\.innerWidth > 720/);
});

test('primary ribbons retain the Journal palette after scrolling', () => {
  const css = fs.readFileSync('styles.css', 'utf8');
  const script = fs.readFileSync('top-ribbon.js', 'utf8');

  ribbonPages.forEach((file) => {
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /src="\.\/top-ribbon\.js" defer/);
  });

  assert.match(script, /window\.scrollY > 24/);
  assert.match(script, /top-ribbon--scrolled/);
  assert.match(css, /body\.landing-page \.top-ribbon\.top-ribbon--scrolled,[\s\S]*?background:\s*rgba\(8, 9, 9, 0\.92\)/s);
  assert.match(css, /body\.about-page \.top-ribbon\.top-ribbon--scrolled/);
});

test('primary ribbons share compact dimensions and a visible blurred edge', () => {
  const sharedCss = fs.readFileSync('styles.css', 'utf8');
  const landingCss = fs.readFileSync('landing.css', 'utf8');
  const productCss = fs.readFileSync('product.css', 'utf8');
  const blogCss = fs.readFileSync('blog.css', 'utf8');

  assert.match(sharedCss, /--ribbon-content-width:\s*1240px;/);
  assert.match(sharedCss, /\.top-ribbon\s*\{[^}]*min-height:\s*66px;[^}]*padding:\s*7px max\(24px,\s*calc\(\(100% - var\(--ribbon-content-width\)\) \/ 2\)\);/s);
  assert.match(sharedCss, /\.top-ribbon::after\s*\{[^}]*bottom:\s*-5px;[^}]*height:\s*9px;[^}]*filter:\s*blur\(3px\);/s);
  assert.match(sharedCss, /\.support-page \.top-ribbon\s*\{[^}]*width:\s*100%;[^}]*min-height:\s*66px;[^}]*var\(--ribbon-content-width\)/s);
  assert.match(sharedCss, /\.support-subpage \.top-ribbon\s*\{[^}]*width:\s*100%;[^}]*min-height:\s*66px;[^}]*var\(--ribbon-content-width\)/s);
  assert.match(sharedCss, /@media \(max-width:\s*720px\)[\s\S]*?\.top-ribbon\s*\{[^}]*min-height:\s*58px;[^}]*padding:\s*6px 16px;/s);

  assert.match(landingCss, /\.landing-page \.top-ribbon\s*\{[^}]*min-height:\s*66px;[^}]*var\(--ribbon-content-width\)/s);
  assert.match(landingCss, /@media \(max-width:\s*760px\)[\s\S]*?\.landing-page \.top-ribbon\s*\{[^}]*min-height:\s*58px;[^}]*padding:\s*6px 16px;/s);

  assert.match(productCss, /\.product-page \.product-ribbon\s*\{[^}]*padding-inline:[^;]*var\(--ribbon-content-width\)/s);
  assert.match(productCss, /@media \(max-width:\s*720px\)[\s\S]*?\.product-page \.product-ribbon\s*\{[^}]*min-height:\s*58px;[^}]*padding:\s*6px 16px;/s);
  assert.match(blogCss, /\.blog-page \.top-ribbon,[\s\S]*?var\(--ribbon-content-width\)/);
  const aboutHtml = fs.readFileSync('about.html', 'utf8');
  assert.match(aboutHtml, /<header class="top-ribbon"[\s\S]*?<a class="brand"[^>]*>[\s\S]*?<span class="brand__text">HoneySleep<\/span>/);
  assert.match(aboutHtml, /data-ribbon-nav-toggle/);
  assert.match(aboutHtml, /family=DM\+Sans:ital,wght@0,600;1,600/);
});

test('page shells share the Product ribbon content width', () => {
  const sharedCss = fs.readFileSync('styles.css', 'utf8');
  const pageStyles = ['landing.css', 'product.css', 'blog.css', 'about.css'];

  pageStyles.forEach((file) => {
    const css = fs.readFileSync(file, 'utf8');
    assert.match(css, /--(?:landing|product|blog|about)-shell:\s*min\(var\(--ribbon-content-width\),\s*calc\(100% - 48px\)\)/, `${file} must use the shared ribbon width`);
  });

  assert.match(sharedCss, /--support-shell:\s*min\(var\(--ribbon-content-width\),\s*calc\(100% - 48px\)\)/);
  assert.match(sharedCss, /\.support-guide-shell\s*\{[^}]*width:\s*min\(var\(--ribbon-content-width\),\s*calc\(100% - 48px\)\);/s);
  assert.match(sharedCss, /\.site-waitlist__inner\s*\{[^}]*width:\s*min\(var\(--ribbon-content-width\),\s*calc\(100% - 48px\)\);/s);
  assert.match(sharedCss, /\.footer__inner\s*\{[^}]*width:\s*min\(var\(--ribbon-content-width\),\s*calc\(100% - 48px\)\);/s);
});

test('public footers share a fitted logo and slogan block', () => {
  const sharedCss = fs.readFileSync('styles.css', 'utf8');
  const footerPages = [
    'index.html', 'product.html', 'about.html', 'blogs.html', 'blogs-health.html',
    'blogs-science.html', 'blog-article.html', 'support.html', 'support-setup.html',
    'support-shipping.html', 'support-returns.html', 'support-warranty.html',
    'privacy-policy.html', 'user-agreement.html'
  ];

  footerPages.forEach((file) => {
    const html = fs.readFileSync(file, 'utf8');
    const footer = (file === 'index.html'
      ? html.match(/<footer class="landing-footer"[\s\S]*?<\/footer>/)
      : html.match(/<footer class="(?:about-footer\s+)?footer"[\s\S]*?<\/footer>/))?.[0] || '';
    assert.match(footer, /footer__brand/);
    assert.match(footer, /footer__slogan/);
    assert.doesNotMatch(footer, /footer__logo/);
  });

  assert.match(sharedCss, /\.footer__brand\s*\{[\s\S]*?flex-direction:\s*column/);
  assert.match(sharedCss, /\.footer__slogan\s*\{[\s\S]*?font-size:\s*clamp\(1\.55rem,\s*2\.8vw,\s*2\.35rem\)/);
});

test('public pages do not expose membership login content', () => {
  const footerPages = [
    'index.html', 'product.html', 'about.html', 'blogs.html', 'blogs-health.html',
    'blogs-science.html', 'blog-article.html', 'support.html', 'support-setup.html',
    'support-shipping.html', 'support-returns.html', 'support-warranty.html'
  ];

  footerPages.forEach((file) => {
    const html = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(html, /member login/i, `${file} should not mention member login`);
  });

  const localization = fs.readFileSync('localization.js', 'utf8');
  assert.doesNotMatch(localization, /member login/i);
});

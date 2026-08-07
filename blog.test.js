const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = __dirname;
const pages = [
  'blogs.html',
  'blogs-science.html',
  'blogs-health.html',
  'blog-article.html',
];
const htmlByPage = Object.fromEntries(
  pages.map((file) => [file, fs.readFileSync(path.join(root, file), 'utf8')]),
);
const allHtml = Object.values(htmlByPage).join('\n');
const cssPath = path.join(root, 'blog.css');
const sharedCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const jsPath = path.join(root, 'blog.js');
const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
const js = fs.existsSync(jsPath) ? fs.readFileSync(jsPath, 'utf8') : '';

test('all blog templates load the dedicated editorial assets', () => {
  for (const [file, html] of Object.entries(htmlByPage)) {
    assert.match(html, /<body class="blog-page/ , `${file} needs the blog page scope`);
    assert.match(html, /href="\.\/blog\.css"/ , `${file} needs blog.css`);
    assert.match(html, /src="\.\/blog\.js" defer/ , `${file} needs blog.js`);
    assert.match(html, /<main id="blog-content"/ , `${file} needs a semantic main`);
    assert.match(html, /DM\+Sans:ital,wght@0,600;1,600/, `${file} needs the canonical italic wordmark face`);
  }
});

test('blog copy and links use the final taxonomy and real destinations', () => {
  assert.doesNotMatch(allHtml, />Women Health</);
  assert.doesNotMatch(allHtml, /href="#"/);
  assert.doesNotMatch(allHtml, /picsum\.photos|https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp)/i);
  assert.match(allHtml, /Women(?:&rsquo;|’|'|&#39;)s Health/);
  assert.match(htmlByPage['blogs.html'], /href="\.\/blogs-science\.html"/);
  assert.match(htmlByPage['blogs.html'], /href="\.\/blogs-health\.html"/);
  assert.match(htmlByPage['blogs.html'], /href="\.\/blog-article\.html"/);
  assert.doesNotMatch(allHtml, /blog-story__index|blog-topic-link__number|Journal\s*\/\s*01|Field Note 0[1-9]|(?:Sleep Science|Women(?:&rsquo;|â€™|'|&#39;)s Health)\s*\/\s*0[1-9]/);
});

test('unfinished stories are visible but never interactive', () => {
  const comingSoon = allHtml.match(/<article class="blog-story blog-story--coming"[\s\S]*?<\/article>/g) || [];
  assert.ok(comingSoon.length >= 4, 'expected the unfinished story inventory');
  for (const story of comingSoon) {
    assert.match(story, /data-status="coming-soon"/);
    assert.match(story, /Coming soon/);
    assert.doesNotMatch(story, /<a\b/);
  }
});

test('hub and category pages share the asymmetric publication structure', () => {
  assert.match(htmlByPage['blogs.html'], /class="blog-lead"/);
  assert.match(htmlByPage['blogs.html'], /class="blog-topic-index"/);
  assert.match(htmlByPage['blogs.html'], /class="blog-story-list"/);
  assert.match(htmlByPage['blogs-science.html'], /data-topic="science"/);
  assert.match(htmlByPage['blogs-health.html'], /data-topic="health"/);
  assert.match(htmlByPage['blogs-health.html'], /class="blog-lead blog-lead--health"/);
});

test('article template keeps readable editorial semantics', () => {
  const html = htmlByPage['blog-article.html'];
  assert.match(html, /class="blog-article__header"/);
  assert.match(html, /class="blog-article__body"/);
  assert.match(html, /class="blog-article__related"/);
  assert.match(html, /<time datetime="2026-07/);
  assert.match(html, /images\/blog\/thermoregulation\.webp/);
});

test('journal pages provide context for every linked product statistic', () => {
  const article = htmlByPage['blog-article.html'];
  const science = htmlByPage['blogs-science.html'];

  assert.match(article, /id="temperature-and-sleep"/);
  assert.match(article, /roughly one degree Celsius/);
  assert.match(article, /about two hours before your habitual bedtime/);
  assert.match(science, /id="product-verification"/);
  assert.match(science, /id="noise-verification"/);
  assert.match(science, /30 dB at one metre is the current engineering design target/);
  assert.match(science, /id="mite-verification"/);
  assert.match(science, /up to 97% mite removal is a pre-release test figure/i);
  assert.match(science, /test methods, sample sizes, and limitations/i);
});

test('blog pages use one shared global ribbon and one mobile menu', () => {
  for (const [file, html] of Object.entries(htmlByPage)) {
    assert.match(html, /class="top-ribbon"/ , `${file} needs the shared site ribbon`);
    assert.match(html, /class="nav-link nav-link--active" href="\.\/blogs\.html"/);
    assert.match(html, /data-ribbon-nav-toggle/ , `${file} needs one global menu control`);
    assert.match(html, /aria-controls="blogGlobalNav"/);
    assert.match(html, /id="blogGlobalNav"/);
    assert.match(html, /aria-expanded="false"/);
    assert.match(html, /src="\.\/top-ribbon\.js" defer/);
    assert.match(html, /src="\.\/ribbon-nav\.js" defer/);
    assert.doesNotMatch(html, /class="blog-header"/);
    assert.doesNotMatch(html, /class="blog-nav-toggle"/);
  }
});

test('the Blogs dropdown is the only journal category navigation', () => {
  for (const [file, html] of Object.entries(htmlByPage)) {
    assert.doesNotMatch(html, /class="blog-masthead"/ , `${file} must not render a second ribbon`);
    assert.doesNotMatch(html, /aria-label="Journal sections"/);
    assert.match(html, /nav-dropdown[\s\S]*href="\.\/blogs\.html"[^>]*>Latest</);
    assert.match(html, /nav-dropdown[\s\S]*href="\.\/blogs-science\.html"[^>]*>Sleep Science</);
    assert.match(html, /nav-dropdown[\s\S]*href="\.\/blogs-health\.html"[^>]*>Women(?:&rsquo;|â€™|'|&#39;)s Health</);
  }

  assert.match(htmlByPage['blogs.html'], /nav-dropdown[\s\S]*href="\.\/blogs\.html" aria-current="page">Latest/);
  assert.match(htmlByPage['blogs-science.html'], /nav-dropdown[\s\S]*href="\.\/blogs-science\.html" aria-current="page">Sleep Science/);
  assert.match(htmlByPage['blogs-health.html'], /nav-dropdown[\s\S]*href="\.\/blogs-health\.html" aria-current="page">Women/);
  assert.match(htmlByPage['blog-article.html'], /nav-dropdown[\s\S]*href="\.\/blogs-science\.html" aria-current="page">Sleep Science/);
});

test('one shared waitlist controller preserves the existing API contract', () => {
  for (const html of Object.values(htmlByPage)) {
    assert.match(html, /data-waitlist/);
    assert.doesNotMatch(html, /fetch\("\/api\/waitlist"/);
    assert.match(html, /<form class="waitlist__form waitlist__form--visible site-waitlist__form" id="waitlistFormFooter" data-waitlist data-waitlist-source="Blogs"/);
    assert.match(html, /<p class="waitlist__success site-waitlist__success" id="waitlistSuccessFooter" data-waitlist-success hidden>/);
    assert.match(html, /<p class="waitlist__error site-waitlist__error" id="waitlistErrorFooter" data-waitlist-error role="alert" hidden><\/p>/);
    assert.match(html, /<section class="site-waitlist" id="waitlistFooter"/);
    assert.doesNotMatch(html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] || '', /waitlist/);
  }
  assert.match(js, /fetch\('\/api\/waitlist'/);
  assert.match(js, /source:\s*form\.dataset\.waitlistSource\s*\|\|\s*'Blogs'/);
  assert.match(js, /Please enter a valid email address\./);
  assert.match(js, /Something went wrong\. Please try again\./);
});

test('blog styling has stable desktop, mobile, and reduced-motion contracts', () => {
  assert.match(css, /--blog-shell:\s*min\(var\(--ribbon-content-width\), calc\(100% - 48px\)\)/);
  assert.match(css, /\.blog-page \.top-ribbon \.brand__text,[\s\S]*?color:\s*var\(--text\);/);
  assert.match(css, /\.blog-lead\s*\{[\s\S]*?grid-template-columns:/);
  assert.match(css, /\.blog-story\s*\{[\s\S]*?grid-template-columns:/);
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /\.blog-page \.top-ribbon\.top-ribbon--scrolled/);
  assert.match(css, /\.blog-page \.nav-links\.is-open/);
  assert.doesNotMatch(css, /\.blog-masthead/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
  assert.match(css, /\.blog-page\s+\[data-waitlist\]\[hidden\]\s*\{\s*display:\s*none;/);
  assert.match(sharedCss, /\.site-waitlist \[data-waitlist-success\]:not\(\[hidden\]\)/);
  assert.match(sharedCss, /\.site-waitlist \[data-waitlist-error\]:not\(\[hidden\]\)/);
});

test('editorial imagery is local and complete', () => {
  const expected = [
    'thermoregulation.webp',
    'deep-sleep.webp',
    'phone-sleep.webp',
    'menopause-sleep.webp',
    'pregnancy-sleep.webp',
    'women-sleep.webp',
  ];
  for (const file of expected) {
    assert.ok(fs.existsSync(path.join(root, 'images', 'blog', file)), `${file} is missing`);
  }
});

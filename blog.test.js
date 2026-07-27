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
const jsPath = path.join(root, 'blog.js');
const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
const js = fs.existsSync(jsPath) ? fs.readFileSync(jsPath, 'utf8') : '';

test('all blog templates load the dedicated editorial assets', () => {
  for (const [file, html] of Object.entries(htmlByPage)) {
    assert.match(html, /<body class="blog-page/ , `${file} needs the blog page scope`);
    assert.match(html, /href="\.\/blog\.css"/ , `${file} needs blog.css`);
    assert.match(html, /src="\.\/blog\.js" defer/ , `${file} needs blog.js`);
    assert.match(html, /<main id="blog-content"/ , `${file} needs a semantic main`);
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

test('mobile navigation is contained and keyboard-addressable', () => {
  for (const [file, html] of Object.entries(htmlByPage)) {
    assert.match(html, /class="blog-nav-toggle"/ , `${file} needs a menu control`);
    assert.match(html, /aria-controls="blog-navigation"/);
    assert.match(html, /id="blog-navigation"/);
    assert.match(html, /aria-expanded="false"/);
  }
  assert.match(js, /Escape/);
  assert.match(js, /aria-expanded/);
  assert.match(js, /focus\(\)/);
});

test('one shared waitlist controller preserves the existing API contract', () => {
  for (const html of Object.values(htmlByPage)) {
    assert.match(html, /data-waitlist/);
    assert.doesNotMatch(html, /fetch\("\/api\/waitlist"/);
    assert.match(html, /<form class="waitlist__form waitlist__form--visible" id="waitlistFormFooter" data-waitlist data-waitlist-source="Blogs"/);
    assert.match(html, /<p class="waitlist__success" id="waitlistSuccessFooter" data-waitlist-success hidden>/);
    assert.match(html, /<p class="waitlist__error" id="waitlistErrorFooter" data-waitlist-error role="alert" hidden><\/p>/);
  }
  assert.match(js, /fetch\('\/api\/waitlist'/);
  assert.match(js, /source:\s*form\.dataset\.waitlistSource\s*\|\|\s*'Blogs'/);
  assert.match(js, /Please enter a valid email address\./);
  assert.match(js, /Something went wrong\. Please try again\./);
});

test('blog styling has stable desktop, mobile, and reduced-motion contracts', () => {
  assert.match(css, /--blog-shell:\s*min\(1152px, calc\(100% - 48px\)\)/);
  assert.match(css, /\.blog-lead\s*\{[\s\S]*?grid-template-columns:/);
  assert.match(css, /\.blog-story\s*\{[\s\S]*?grid-template-columns:/);
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /\.blog-navigation\.is-open/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
  assert.match(css, /\.blog-page\s+\[data-waitlist\]\[hidden\]\s*\{\s*display:\s*none;/);
  assert.match(css, /\.blog-page\s+\.footer\s+\.waitlist__success:not\(\[hidden\]\)\s*\{\s*display:\s*block;/);
  assert.match(css, /\.blog-page\s+\.footer\s+\.waitlist__error:not\(\[hidden\]\)\s*\{\s*display:\s*block;/);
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

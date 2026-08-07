const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = __dirname;
const html = fs.readFileSync(path.join(root, 'about.html'), 'utf8');
const cssPath = path.join(root, 'about.css');
const sharedCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const jsPath = path.join(root, 'about.js');
const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
const js = fs.existsSync(jsPath) ? fs.readFileSync(jsPath, 'utf8') : '';
const main = html.match(/<main id="about-content">([\s\S]*?)<\/main>/)?.[1] || '';

test('about page uses a dedicated editorial surface', () => {
  assert.match(html, /<body class="about-page">/);
  assert.match(html, /<main id="about-content">/);
  assert.match(html, /href="\.\/about\.css"/);
  assert.match(html, /src="\.\/localization\.js" defer/);
  assert.match(html, /src="\.\/about\.js" defer/);
  assert.doesNotMatch(html, /style=/);
});

test('brand premise leads with affordable good sleep', () => {
  assert.match(html, /<h1 id="about-title">Good sleep should be affordable\.<\/h1>/);
  assert.match(html, /Sleep is a basic part of a good life\./);
  assert.match(html, /ordinary bedrooms and real budgets/);
  assert.match(html, /without turning bedtime into a project/);
  assert.doesNotMatch(main, /about-eyebrow|about-kicker|About HoneySleep<\/p>/);
});

test('founder story is specific, human, and text-only', () => {
  assert.match(html, /<h2 id="founder-title">Tony kept waking up tired\.<\/h2>/);
  assert.match(html, /Tony Zhao was a robot product manager/);
  assert.match(html, /Silicon Valley/);
  assert.match(html, /Foster City/);
  assert.match(html, /more than a decade of product development experience/);
  assert.match(html, /thoughtful sleep products that do their job quietly/);
  assert.doesNotMatch(main, /about-founder__media|about-founder__caption|user-hot\.png/);
});

test('culture closes the narrative with one core value', () => {
  assert.match(html, /<h2 id="culture-title">Good sleep within reach\. Technology without intrusion\.<\/h2>/);
  assert.doesNotMatch(main, /好眠可及，科技无扰/);
  assert.match(html, /earns its place in the bedroom/);
  assert.match(html, /afford, trust, and forget about until morning/);
  assert.equal((main.match(/<h2\b/g) || []).length, 2);
});

test('about page keeps the main narrative text-led while retaining the shared waitlist rendering', () => {
  assert.equal((html.match(/<img\b/g) || []).length, 0);
  assert.doesNotMatch(html, /images\/(?:product-front|user-hot|feature-[^"']+)\.(?:jpg|png)/);
  assert.doesNotMatch(main, /about-hero__media|about-hero__scrim/);
  assert.match(main, /class="about-hero__wordmark" aria-hidden="true">HONEY<br \/>SLEEP<\/div>/);
  assert.doesNotMatch(html, /picsum\.photos|images\.unsplash\.com/);
  assert.doesNotMatch(main, /about-principle|about-mission|about-cta|feature-(?:privacy|temp|sound|companion)/);
});

test('old product positioning and visible section labels are removed', () => {
  assert.doesNotMatch(html, /US sleep technology|American bedrooms|United States|Company \/|The founder story \/|What we believe|>Our mission<|The first piece/i);
  assert.doesNotMatch(html, /Privacy is the architecture|Intelligence shouldn.t rent-seek|If you notice it, we failed/);
  assert.doesNotMatch(main, /We are just getting started|early access list|data-about-waitlist/);
  assert.doesNotMatch(main, /class="[^"]*(?:eyebrow|kicker|label|meta)[^"]*"/);
});

test('navigation and the shared pre-footer waitlist retain accessible behavior', () => {
  assert.match(html, /<header class="top-ribbon"/);
  assert.match(html, /class="support-nav-toggle"/);
  assert.match(html, /data-ribbon-nav-toggle/);
  assert.match(html, /aria-controls="aboutGlobalNav"/);
  assert.match(html, /id="aboutGlobalNav"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /src="\.\/top-ribbon\.js" defer/);
  assert.match(html, /src="\.\/ribbon-nav\.js" defer/);
  assert.equal((html.match(/data-about-waitlist/g) || []).length, 1);
  assert.equal((html.match(/data-about-success/g) || []).length, 1);
  assert.equal((html.match(/data-about-error/g) || []).length, 1);
  assert.match(html, /<form class="[^"]*waitlist__form[^"]*" id="waitlistFormFooter" data-about-waitlist/);
  assert.match(html, /<p class="[^"]*waitlist__success[^"]*" id="waitlistSuccessFooter" data-about-success hidden>/);
  assert.match(html, /<p class="[^"]*waitlist__error[^"]*" id="waitlistErrorFooter" data-about-error role="alert" hidden><\/p>/);
  assert.match(html, /<section class="site-waitlist" id="waitlistFooter"/);
  assert.doesNotMatch(html.match(/<footer class="about-footer[\s\S]*?<\/footer>/)?.[0] || '', /waitlist/);
  assert.doesNotMatch(html, /fetch\("\/api\/waitlist"/);
  assert.match(js, /document\.querySelectorAll\('\[data-about-waitlist\]'\)\.forEach/);
  assert.match(js, /fetch\('\/api\/waitlist'/);
  assert.match(js, /source:\s*'About'/);
});

test('metadata, links, and semantics support the company story', () => {
  assert.match(html, /Meet HoneySleep and read Tony Zhao's founder story: why good sleep should be affordable, private, and easy to live with\./);
  assert.match(html, /<section class="about-hero" aria-labelledby="about-title">/);
  assert.match(html, /<section class="about-story" aria-labelledby="founder-title">/);
  assert.match(html, /<section class="about-culture" aria-labelledby="culture-title">/);
  assert.doesNotMatch(html, /href="#"/);
  assert.doesNotMatch(html, /TODO:/);
  assert.match(html, /aria-current="page"/);
  assert.match(html, /<footer class="about-footer(?:\s|")/);
});

test('responsive styling supports the editorial layout and reduced motion', () => {
  assert.match(css, /--about-shell:\s*min\(var\(--ribbon-content-width\), calc\(100% - 48px\)\)/);
  assert.match(css, /\.about-hero__content\s*\{[\s\S]*?grid-template-columns:/);
  assert.match(css, /\.about-hero__wordmark\s*\{/);
  assert.doesNotMatch(css, /\.about-hero__media/);
  assert.match(css, /\.about-story__inner\s*\{[\s\S]*?grid-template-columns:/);
  assert.doesNotMatch(css, /border-block:/);
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(sharedCss, /body\.about-page \.nav-links\.is-open/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
  assert.match(css, /text-wrap:\s*(?:balance|pretty)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.about-page\s+\[data-about-waitlist\]\[hidden\]\s*\{\s*display:\s*none;/);
  assert.match(sharedCss, /\.site-waitlist \[data-about-success\]:not\(\[hidden\]\)/);
  assert.match(sharedCss, /\.site-waitlist \[data-about-error\]:not\(\[hidden\]\)/);
  assert.match(css, /\.about-page \.site-waitlist\s*\{[\s\S]*?background-image:\s*url\("\.\/images\/waitlist-back\.png"\)/);
});

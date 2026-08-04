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

test('company overview leads with the approved mission', () => {
  assert.match(html, /<h1 id="about-title">Sleep should ask less of you\.<\/h1>/);
  assert.match(html, /HoneySleep exists because the bedroom has become crowded with things that ask for attention\./);
  assert.match(html, /Our mission is to make genuinely good sleep easier to afford/);
  assert.match(html, /complete sleep system that lets the phone stay outside the bedroom/);
  assert.match(html, /The room should know enough to help and be quiet enough to leave you alone\./);
  assert.doesNotMatch(main, /about-eyebrow|about-kicker|About HoneySleep<\/p>/);
});

test('founder story is specific, human, and text-only', () => {
  assert.match(html, /<h2 id="founder-title">Tony kept waking up tired\.<\/h2>/);
  assert.match(html, /Tony Zhao started HoneySleep after too many mornings that felt the same\./);
  assert.match(html, /expensive and often came with monthly fees/);
  assert.match(html, /without turning sleep into a project/);
  assert.doesNotMatch(main, /about-founder__media|about-founder__caption|user-hot\.png/);
});

test('team and culture close the narrative with one core value', () => {
  assert.match(html, /HoneySleep is still a small, founder-led company\./);
  assert.match(html, /research, design, engineering, and the day-to-day work of building the company/);
  assert.match(html, /Founder verification required before public launch/);
  assert.match(html, /<h2 id="culture-title">Good sleep within reach\. Technology without intrusion\.<\/h2>/);
  assert.doesNotMatch(main, /好眠可及，科技无扰/);
  assert.match(html, /keeping technology from taking more attention than it gives back/);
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
  assert.match(html, /class="about-nav-toggle"/);
  assert.match(html, /aria-controls="about-navigation"/);
  assert.match(html, /id="about-navigation"/);
  assert.match(html, /aria-expanded="false"/);
  assert.equal((html.match(/data-about-waitlist/g) || []).length, 1);
  assert.equal((html.match(/data-about-success/g) || []).length, 1);
  assert.equal((html.match(/data-about-error/g) || []).length, 1);
  assert.match(html, /<form class="[^"]*waitlist__form[^"]*" id="waitlistFormFooter" data-about-waitlist/);
  assert.match(html, /<p class="[^"]*waitlist__success[^"]*" id="waitlistSuccessFooter" data-about-success hidden>/);
  assert.match(html, /<p class="[^"]*waitlist__error[^"]*" id="waitlistErrorFooter" data-about-error role="alert" hidden><\/p>/);
  assert.match(html, /<section class="site-waitlist" id="waitlistFooter"/);
  assert.doesNotMatch(html.match(/<footer class="about-footer[\s\S]*?<\/footer>/)?.[0] || '', /waitlist/);
  assert.doesNotMatch(html, /fetch\("\/api\/waitlist"/);
  assert.match(js, /Escape/);
  assert.match(js, /document\.querySelectorAll\('\[data-about-waitlist\]'\)\.forEach/);
  assert.match(js, /fetch\('\/api\/waitlist'/);
  assert.match(js, /source:\s*'About'/);
});

test('metadata, links, and semantics support the company story', () => {
  assert.match(html, /Meet HoneySleep, read Tony Zhao's founder story, and learn the mission and culture behind a quieter, more accessible way to sleep\./);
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
  assert.match(css, /\.about-navigation\.is-open/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
  assert.match(css, /text-wrap:\s*(?:balance|pretty)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.about-page\s+\[data-about-waitlist\]\[hidden\]\s*\{\s*display:\s*none;/);
  assert.match(sharedCss, /\.site-waitlist \[data-about-success\]:not\(\[hidden\]\)/);
  assert.match(sharedCss, /\.site-waitlist \[data-about-error\]:not\(\[hidden\]\)/);
  assert.match(css, /\.about-page \.site-waitlist\s*\{[\s\S]*?background-image:\s*url\("\.\/images\/waitlist-back\.png"\)/);
});

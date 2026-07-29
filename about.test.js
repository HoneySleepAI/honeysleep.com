const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = __dirname;
const html = fs.readFileSync(path.join(root, 'about.html'), 'utf8');
const cssPath = path.join(root, 'about.css');
const jsPath = path.join(root, 'about.js');
const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
const js = fs.existsSync(jsPath) ? fs.readFileSync(jsPath, 'utf8') : '';

test('about page uses a dedicated editorial surface', () => {
  assert.match(html, /<body class="about-page">/);
  assert.match(html, /<main id="about-content"/);
  assert.match(html, /href="\.\/about\.css"/);
  assert.match(html, /src="\.\/about\.js" defer/);
  assert.doesNotMatch(html, /style=/);
});

test('company positioning is US-based without the Shenzhen location story', () => {
  assert.match(html, /US sleep technology company/);
  assert.match(html, /class="about-company"/);
  assert.doesNotMatch(html, /Shenzhen|Nanshan|China|hardware capital|factories that build it/i);
});

test('founder story remains specific and intact', () => {
  assert.match(html, /It started because one person couldn(?:'|’|&rsquo;)t sleep/);
  assert.match(html, /Tony Zhao/);
  assert.match(html, /2025/);
  assert.match(html, /waking up tired/);
  assert.match(html, /private, intelligent, and owned/);
});

test('three principles explicitly explain what decides company decisions', () => {
  assert.match(html, /What decides our decisions/);
  const principles = html.match(/class="about-principle"/g) || [];
  assert.equal(principles.length, 3);
  assert.match(html, /Privacy is the architecture/);
  assert.match(html, /Intelligence shouldn(?:'|’|&rsquo;)t rent-seek/);
  assert.match(html, /If you notice it, we failed/);
  assert.doesNotMatch(html, /about-principle__number|0[1-3]\s*\/\s*(?:Privacy|Ownership|Restraint)/);
});

test('phone-free bedroom mission remains a central story', () => {
  assert.match(html, /A bedroom without a phone/);
  assert.match(html, /sleep environment that works as a concierge, not a gadget/);
  assert.match(html, /class="about-mission"/);
});

test('about imagery is local, meaningful, and complete', () => {
  assert.doesNotMatch(html, /picsum\.photos|images\.unsplash\.com/);
  const expected = [
    'images/product-front.jpg',
    'images/feature-privacy.jpg',
    'images/feature-companion.jpg',
    'images/user-hot.png',
  ];
  for (const asset of expected) {
    assert.match(html, new RegExp(asset.replace(/[/.]/g, '\\$&')));
    assert.ok(fs.existsSync(path.join(root, asset)), `${asset} is missing`);
  }
});

test('navigation and waitlist share accessible behavior', () => {
  assert.match(html, /class="about-nav-toggle"/);
  assert.match(html, /aria-controls="about-navigation"/);
  assert.match(html, /id="about-navigation"/);
  assert.match(html, /aria-expanded="false"/);
  assert.equal((html.match(/data-about-waitlist/g) || []).length, 2);
  assert.equal((html.match(/data-about-success/g) || []).length, 2);
  assert.equal((html.match(/data-about-error/g) || []).length, 2);
  assert.match(html, /<form class="waitlist__form waitlist__form--visible" id="waitlistFormFooter" data-about-waitlist/);
  assert.match(html, /<p class="waitlist__success" id="waitlistSuccessFooter" data-about-success hidden>/);
  assert.match(html, /<p class="waitlist__error" id="waitlistErrorFooter" data-about-error role="alert" hidden><\/p>/);
  assert.doesNotMatch(html, /fetch\("\/api\/waitlist"/);
  assert.match(js, /Escape/);
  assert.match(js, /document\.querySelectorAll\('\[data-about-waitlist\]'\)\.forEach/);
  assert.match(js, /fetch\('\/api\/waitlist'/);
  assert.match(js, /source:\s*'About'/);
});

test('links and semantics do not retain placeholder behavior', () => {
  assert.doesNotMatch(html, /href="#"/);
  assert.doesNotMatch(html, /TODO:/);
  assert.match(html, /aria-current="page"/);
  assert.match(html, /<footer class="about-footer(?:\s|")/);
});

test('responsive styling prevents clipped content and respects motion preferences', () => {
  assert.match(css, /--about-shell:\s*min\(1160px, calc\(100% - 48px\)\)/);
  assert.match(css, /\.about-founder\s*\{[\s\S]*?grid-template-columns:/);
  assert.match(css, /\.about-principle\s*\{[\s\S]*?grid-template-columns:/);
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /\.about-navigation\.is-open/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.about-page\s+\[data-about-waitlist\]\[hidden\]\s*\{\s*display:\s*none;/);
  assert.match(css, /\.about-page\s+\.about-footer\s+\.waitlist__success:not\(\[hidden\]\)\s*\{\s*display:\s*block;/);
  assert.match(css, /\.about-page\s+\.about-footer\s+\.waitlist__error:not\(\[hidden\]\)\s*\{\s*display:\s*block;/);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const landingCssPath = path.join(root, 'landing.css');
const css = fs.existsSync(landingCssPath)
  ? fs.readFileSync(landingCssPath, 'utf8')
  : '';

test('landing page opens with an image-led cinematic hero', () => {
  assert.match(html, /<body class="landing-page">/);
  assert.match(html, /class="landing-hero__media"/);
  assert.match(html, /<span>Sleep at your temperature\.<\/span>/);
  assert.match(html, /<span>Wake at your best\.<\/span>/);
  assert.match(html, /href="\.\/landing\.css"/);
});

test('overnight story has exactly three unboxed narrative moments', () => {
  const moments = html.match(/class="night-story__moment"/g) || [];
  assert.equal(moments.length, 3);
  assert.match(html, />Drift off</);
  assert.match(html, />Stay asleep</);
  assert.match(html, />Wake restored</);
});

test('all five original audience groups are preserved', () => {
  const panels = html.match(/class="audience-panel(?:\s[^"]*)?"/g) || [];
  assert.equal(panels.length, 5);
  assert.match(html, /Two Sleepers, Two Temperatures/);
  assert.match(html, /Hot Sleepers/);
  assert.match(html, /High Stakes, Deep Sleep/);
  assert.match(html, /Menopause, Undisturbed/);
  assert.match(html, /Recovery Athletes/);
});

test('landing proof section layers human, scientific, and inspectable evidence', () => {
  const storyPanels = html.match(/class="evidence-story(?:\s[^"]*)?"/g) || [];
  const ledgerItems = html.match(/class="evidence-ledger__item"/g) || [];

  assert.equal(storyPanels.length, 2);
  assert.equal(ledgerItems.length, 3);
  assert.match(html, /Proof, from the bedroom to the lab\./);
  assert.match(html, /Beta sleeper stories/);
  assert.match(html, /Why temperature shapes sleep/);
  assert.match(html, /Prototype testing/);
  assert.match(html, /Private by architecture/);
  assert.match(html, /Source-linked claims/);
});

test('landing proof section uses honest launch states and valid destinations', () => {
  assert.match(html, /Testing report in preparation/);
  assert.match(html, /href="\.\/blog-article\.html"/);
  assert.match(html, /href="\.\/product\.html#product-features"/);
  assert.match(html, /href="\.\/blogs-science\.html"/);
  assert.doesNotMatch(html, /98%|Stanford|Dr\. Sarah Lin|James K\./);
  assert.doesNotMatch(html, /href="#"/);
  assert.doesNotMatch(html, /[\u2013\u2014]/);
});

test('waitlist integration and accessible navigation remain intact', () => {
  assert.match(html, /id="landingNavToggle"/);
  assert.match(html, /aria-controls="landingNav"/);
  assert.match(html, /id="waitlistFormFooter"/);
  assert.match(html, /id="waitlistEmailFooter"/);
  assert.match(html, /fetch\("\/api\/waitlist"/);
});

test('landing stylesheet includes responsive and reduced-motion fallbacks', () => {
  assert.match(css, /\.landing-hero/);
  assert.match(css, /\.audience-panels/);
  assert.match(css, /\.evidence__media-grid\s*{[^}]*grid-template-columns:\s*minmax\(0, 1\.45fr\) minmax\(280px, 0\.75fr\);/s);
  assert.match(css, /\.evidence-ledger\s*{[^}]*grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\);/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence__media-grid\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence-ledger\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test('top ribbon spans the viewport at desktop and mobile widths', () => {
  assert.match(css, /--landing-shell:\s*min\(1120px, calc\(100% - 48px\)\)/);
  assert.match(css, /\.landing-page \.top-ribbon\s*{[^}]*width:\s*100%;/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?--landing-shell:\s*calc\(100% - 32px\)/);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*?--landing-shell:\s*calc\(100% - 32px\)/);
});

test('engineering image and copy columns share the same vertical edges', () => {
  assert.match(css, /\.engineering__layout\s*{[^}]*align-items:\s*stretch;/s);
  assert.match(css, /\.engineering__visuals\s*{[^}]*height:\s*100%;/s);
  assert.match(css, /\.engineering__copy\s*{[^}]*position:\s*relative;/s);
});

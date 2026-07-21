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

test('proof content avoids unsupported social-proof claims', () => {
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
  assert.match(css, /@media \(max-width: 760px\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test('content shell aligns with the ribbon at desktop and mobile widths', () => {
  assert.match(css, /--landing-shell:\s*min\(1120px, calc\(100% - 48px\)\)/);
  assert.match(css, /\.landing-page \.top-ribbon\s*{[^}]*width:\s*var\(--landing-shell\);/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?--landing-shell:\s*calc\(100% - 32px\)/);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*?--landing-shell:\s*calc\(100% - 32px\)/);
});

test('engineering image and copy columns share the same vertical edges', () => {
  assert.match(css, /\.engineering__layout\s*{[^}]*align-items:\s*stretch;/s);
  assert.match(css, /\.engineering__visuals\s*{[^}]*height:\s*100%;/s);
  assert.match(css, /\.engineering__copy\s*{[^}]*position:\s*relative;/s);
});

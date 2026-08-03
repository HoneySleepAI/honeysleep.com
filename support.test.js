const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");

const html = fs.readFileSync("support.html", "utf8");
const css = fs.readFileSync("styles.css", "utf8");
const shippingHtml = fs.readFileSync("support-shipping.html", "utf8");

test("support hub uses an image-led hero with service facts", () => {
  assert.match(html, /class="support-hero__media"/);
  assert.match(html, /images\/support-hero\.png/);
  assert.match(html, /alt="HoneySleep smart mattress cover, bedside companion, and hub in a warmly lit bedroom"/);
  assert.match(html, /class="support-facts"/);
  assert.match(html, /Replies within 24 hours/);
  assert.doesNotMatch(html, /heroCanvas|PARTICLES|requestAnimationFrame\(draw\)/);
});

test("support routes use distinct primary actions and a clean topic directory", () => {
  assert.match(html, /class="support-primary-actions"/);
  assert.match(html, /class="support-secondary-actions"/);
  assert.match(html, /class="support-directory"/);
  assert.doesNotMatch(html, /class="support-topics"/);
  assert.doesNotMatch(html, /support-directory__num|support-chat__index|<small>0[1-4]<\/small>/);
});

test("contact actions have real destinations", () => {
  assert.match(html, /href="mailto:support@honeysleep\.com"/);
  assert.match(html, /href="mailto:support@honeysleep\.com\?subject=Book%20a%2015-minute%20HoneySleep%20support%20call"/);
  assert.doesNotMatch(html, /class="contact-strip__action" href="#"/);
});

test("support contact callout uses the supplied bedroom render", () => {
  assert.match(html, /src="\.\/images\/support-still-need-help\.png"/);
  assert.match(html, /alt="HoneySleep smart mattress cover and bedside companion in a softly lit bedroom"/);
});

test('support routes retain topic metadata for guided help', () => {
  assert.match(html, /data-support-search=/);
  assert.match(html, /track order shipping delivery timeline/);
  assert.match(html, /warranty claim coverage defect replacement/);
});

test('support uses the embedded shared concierge without duplicate inline chat', () => {
  assert.match(html, /data-chat-root data-chat-mode="embedded"/);
  assert.match(html, /data-chat-mode="embedded" role="region" aria-label="HoneySleep concierge"/);
  assert.equal((html.match(/\bdata-chat-root\b/g) || []).length, 1);
  assert.match(html, /src="\.\/chat-widget\.js" defer/);
  assert.doesNotMatch(html, /fetch\('\/api\/chat'/);
  assert.doesNotMatch(html, /id=["'](?:supportChat|chatMessages|chatInput|chatSend|chatTyping)["']/);
  assert.match(html, /<script src="\.\/chat-widget\.js" defer><\/script>\s*<\/body>/);
});

test("mobile support styles prevent nav and hero overflow", () => {
  assert.match(css, /\.support-page \.nav-links\s*\{[^}]*display:\s*none/s);
  assert.match(css, /\.support-nav-toggle\s*\{/);
  assert.match(css, /\.support-page \.support-hero__headline\s*\{[^}]*max-width:\s*100%/s);
  assert.match(css, /\.support-page \.support-hero__headline br\s*\{[^}]*display:\s*none/s);
});

test("embedded concierge is centered and wider on the support hero", () => {
  assert.match(css, /\.support-hero__copy\s*\{[^}]*width:\s*100%/s);
  assert.match(css, /\.support-page \.support-hero__search\s*\{[^}]*width:\s*min\(760px, 100%\)[^}]*margin-inline:\s*auto/s);
  assert.match(css, /\.support-chat--embedded\s*\{[^}]*width:\s*100%/s);
});

test("support compatibility guidance includes California King", () => {
  assert.match(shippingHtml, /California King/i);
});

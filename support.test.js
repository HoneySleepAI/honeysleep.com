const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");

const html = fs.readFileSync("support.html", "utf8");
const css = fs.readFileSync("styles.css", "utf8");

test("support hub uses an image-led hero with service facts", () => {
  assert.match(html, /class="support-hero__media"/);
  assert.match(html, /images\/product-front\.jpg/);
  assert.match(html, /class="support-facts"/);
  assert.match(html, /Replies within 24 hours/);
  assert.doesNotMatch(html, /heroCanvas|PARTICLES|requestAnimationFrame\(draw\)/);
});

test("support routes use distinct primary actions and an indexed directory", () => {
  assert.match(html, /class="support-primary-actions"/);
  assert.match(html, /class="support-secondary-actions"/);
  assert.match(html, /class="support-directory"/);
  assert.doesNotMatch(html, /class="support-topics"/);
});

test("contact actions have real destinations", () => {
  assert.match(html, /href="mailto:support@honeysleep\.com"/);
  assert.match(html, /href="mailto:support@honeysleep\.com\?subject=Book%20a%2015-minute%20HoneySleep%20support%20call"/);
  assert.doesNotMatch(html, /class="contact-strip__action" href="#"/);
});

test("search exposes an inline result region and searchable route metadata", () => {
  assert.match(html, /id="supportSearchResults"/);
  assert.match(html, /aria-controls="supportSearchResults"/);
  assert.match(html, /data-support-search=/);
  assert.match(html, /const searchEntries =/);
});

test("mobile support styles prevent nav and hero overflow", () => {
  assert.match(css, /\.support-page \.nav-links\s*\{[^}]*display:\s*none/s);
  assert.match(css, /\.support-nav-toggle\s*\{/);
  assert.match(css, /\.support-page \.support-hero__headline\s*\{[^}]*max-width:\s*100%/s);
  assert.match(css, /\.support-page \.support-hero__headline br\s*\{[^}]*display:\s*none/s);
});

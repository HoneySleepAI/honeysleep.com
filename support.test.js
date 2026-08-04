const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync('support.html', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');
const script = fs.readFileSync('support-page.js', 'utf8');
const guideScript = fs.readFileSync('support-guide.js', 'utf8');
const guideFiles = [
  'support-setup.html',
  'support-shipping.html',
  'support-returns.html',
  'support-warranty.html',
];

const readGuide = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');

test('support hub is a search-first workspace without poster imagery', () => {
  assert.match(html, /class="support-workspace"/);
  assert.match(html, /id="supportSearchInput"/);
  assert.match(html, /placeholder="Search setup, orders, returns, warranty\.\.\."/);
  assert.doesNotMatch(html, /support-hero__media|support-contact-cta__media/);
  assert.doesNotMatch(html, /images\/support-(?:hero|still-need-help)\.png/);
});

test('support flow places search before the full embedded concierge', () => {
  const searchPosition = html.indexOf('data-support-search role="search"');
  const chatPosition = html.indexOf('data-chat-root data-chat-mode="embedded"');
  const routesPosition = html.indexOf('class="support-routes"');

  assert.ok(searchPosition > 0, 'search should exist');
  assert.ok(chatPosition > searchPosition, 'chat should follow search');
  assert.ok(routesPosition > chatPosition, 'direct routes should follow chat');
  assert.equal((html.match(/\bdata-chat-root\b/g) || []).length, 1);
  assert.match(html, /src="\.\/chat-widget\.js" defer/);
});

test('search is centered and the concierge restores the original FAQ prompts', () => {
  assert.match(css, /\.support-page \.support-search\s*\{[^}]*width:\s*min\(760px, 100%\);[^}]*margin-right:\s*auto;[^}]*margin-left:\s*auto;/s);

  const faqQuestions = [
    'When will my order ship?',
    'What is your return process?',
    'How do I set up the cover?',
    'What does the warranty cover?',
    'Does the cover need WiFi?',
    'How do I clean the cover?',
    'Do you ship internationally?',
    'Does this work on an adjustable bed?',
  ];

  assert.equal((html.match(/class="support-chat__quick-action"/g) || []).length, faqQuestions.length);
  faqQuestions.forEach((question) => {
    const escaped = question.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(html, new RegExp(`data-chat-query="${escaped}"`));
  });
});

test('search uses the existing knowledge base and provides short-path fallbacks', () => {
  assert.match(html, /src="\.\/support-page\.js" defer/);
  assert.match(script, /fetch\('\.\/knowledge\.json'\)/);
  assert.match(script, /TOPIC_ROUTES/);
  assert.match(script, /support-shipping\.html/);
  assert.match(script, /support-returns\.html/);
  assert.match(script, /support-warranty\.html/);
  assert.match(script, /Ask the concierge instead/);
  assert.match(script, /ArrowDown/);
  assert.match(script, /event\.key === 'Escape'/);
});

test('direct help and human support actions have real destinations', () => {
  assert.match(html, /class="support-route-list"/);
  assert.match(html, /href="\.\/support-shipping\.html"/);
  assert.match(html, /href="\.\/support-returns\.html"/);
  assert.match(html, /href="\.\/support-warranty\.html"/);
  assert.match(html, /href="mailto:support@honeysleep\.com\?subject=HoneySleep%20support"/);
  assert.match(html, /Book a 15-minute call/);
  assert.doesNotMatch(html, /href="#"/);
});

test('chat is sized as a primary support tool on desktop and mobile', () => {
  assert.match(css, /\.support-page \.support-chat__transcript\s*\{[^}]*min-height:\s*330px/s);
  assert.match(css, /\.support-page \.support-search__input\s*\{[^}]*height:\s*76px/s);
  assert.match(css, /@media \(max-width:\s*720px\)[\s\S]*?\.support-page \.support-chat__transcript\s*\{[^}]*min-height:\s*350px/s);
  assert.match(css, /@media \(max-width:\s*720px\)[\s\S]*?\.support-route-list\s*\{[^}]*grid-template-columns:\s*1fr/s);
});

test('mobile navigation remains keyboard and touch operable', () => {
  assert.match(html, /class="support-nav-toggle"/);
  assert.match(script, /aria-expanded/);
  assert.match(script, /nav\?\.classList\.toggle\('is-open'/);
  assert.match(css, /\.support-page \.support-nav-toggle\s*\{[^}]*display:\s*block/s);
});

test('support guides share one functional article template', () => {
  guideFiles.forEach((file) => {
    const page = readGuide(file);

    assert.match(page, /class="support-guide-shell"/, `${file} needs the shared shell`);
    assert.match(page, /class="support-guide-nav"/, `${file} needs desktop guide navigation`);
    assert.match(page, /class="support-guide-article"/, `${file} needs a concise article`);
    assert.match(page, /class="support-guide-mobile-nav"/, `${file} needs mobile guide navigation`);
    assert.match(page, /src="\.\/support-guide\.js" defer/, `${file} needs shared guide behavior`);
    assert.match(page, /href="\.\/support-setup\.html"/);
    assert.match(page, /href="\.\/support-shipping\.html"/);
    assert.match(page, /href="\.\/support-returns\.html"/);
    assert.match(page, /href="\.\/support-warranty\.html"/);
    assert.equal((page.match(/aria-current="page"/g) || []).length >= 1, true, `${file} needs an active page link`);
    assert.doesNotMatch(page, /support-subpage-hero|trust-strip|timeline-cards|faq__item/);
    assert.doesNotMatch(page, /images\/support-(?:hero|still-need-help)\.png/);
  });
});

test('setup and shipping are separate short-path support routes', () => {
  assert.match(html, /href="\.\/support-setup\.html"[^>]*>[\s\S]*?Setup &amp; care/);
  assert.match(html, /href="\.\/support-shipping\.html"[^>]*>[\s\S]*?Shipping/);
  assert.match(html, /id="concierge"/);
  assert.match(script, /setup:\s*\['\.\/support-setup\.html'/);
  assert.match(script, /care:\s*\['\.\/support-setup\.html#cleaning'/);
  assert.match(script, /shipping:\s*\['\.\/support-shipping\.html'/);
  assert.match(script, /getElementById\('concierge'\)/);
});

test('guide claims stay aligned with the public knowledge base', () => {
  const knowledge = JSON.parse(fs.readFileSync('knowledge.json', 'utf8'));
  const byId = Object.fromEntries(knowledge.map((entry) => [entry.id, entry]));
  const setup = readGuide('support-setup.html');
  const shipping = readGuide('support-shipping.html');
  const returns = readGuide('support-returns.html');
  const warranty = readGuide('support-warranty.html');

  assert.match(byId['setup-steps'].answer, /5 minutes/);
  assert.match(setup, /5 minutes/);
  assert.match(byId['shipping-details'].answer, /4 to 6 weeks/);
  assert.match(shipping, /4 to 6 weeks/);
  assert.match(byId['return-policy'].answer, /30-night trial/);
  assert.match(returns, /30-night trial/);
  assert.match(byId['refund-timeline'].answer, /5 business days/);
  assert.match(returns, /5 business days/);
  assert.match(byId['warranty-coverage'].answer, /2 years/);
  assert.match(warranty, /2 years/);
  assert.match(byId['warranty-claim'].answer, /48 hours/);
  assert.match(warranty, /48 hours/);
  assert.match(warranty, /id="privacy"/);
  assert.match(warranty, /id="hsa-fsa"/);
});

test('support guide styles use HoneySleep tokens and responsive navigation', () => {
  assert.match(css, /\.support-guide\s*\{[^}]*background:\s*var\(--bg\)/s);
  assert.match(css, /\.support-guide-nav a\[aria-current="page"\][\s\S]*?var\(--cyan\)/);
  assert.match(css, /@media \(max-width:\s*800px\)[\s\S]*?\.support-guide-sidebar\s*\{[^}]*display:\s*none/s);
  assert.match(css, /@media \(max-width:\s*800px\)[\s\S]*?\.support-guide-mobile-nav\s*\{[^}]*display:\s*block/s);
});

test('support guides retain functional waitlist and mobile navigation behavior', () => {
  assert.match(guideScript, /fetch\('\/api\/waitlist'/);
  assert.match(guideScript, /Support - \$\{title\}/);
  assert.match(guideScript, /Please enter a valid email address\./);
  assert.match(guideScript, /mobileNav\.removeAttribute\('open'\)/);
});

const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');

const privacy = fs.readFileSync('privacy-policy.html', 'utf8');
const terms = fs.readFileSync('user-agreement.html', 'utf8');
const css = fs.readFileSync('legal.css', 'utf8');
const script = fs.readFileSync('legal.js', 'utf8');
const pages = [
  'index.html', 'product.html', 'about.html', 'blogs.html', 'blogs-health.html',
  'blogs-science.html', 'blog-article.html', 'support.html', 'support-setup.html',
  'support-shipping.html', 'support-returns.html', 'support-warranty.html',
  'privacy-policy.html', 'user-agreement.html',
];

const sectionsFor = (html, locale) => {
  const marker = `<div class="legal-locale" lang="${locale === 'en' ? 'en' : 'zh-CN'}" data-legal-locale="${locale}"`;
  const start = html.indexOf(marker);
  const end = html.indexOf('<div class="legal-locale"', start + marker.length);
  const root = start < 0 ? '' : html.slice(start, end < 0 ? html.indexOf('</article>', start) : end);
  return [...root.matchAll(/<section id="([^"]+)" class="support-guide-section legal-section">/g)].map((match) => match[1]);
};

test('every public footer links both standalone legal pages', () => {
  for (const page of pages) {
    const html = fs.readFileSync(page, 'utf8');
    const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] || '';
    assert.match(footer, /href="\.\/privacy-policy\.html"(?: aria-current="page")?>Privacy Policy<\/a>/, `${page} needs the standalone privacy link`);
    assert.match(footer, /href="\.\/user-agreement\.html"(?: aria-current="page")?>User Agreement<\/a>/, `${page} needs the standalone agreement link`);
    assert.doesNotMatch(footer, /support(?:-warranty)?\.html#privacy">Privacy Policy/, `${page} must not use the warranty privacy anchor as the full policy`);
  }
});

test('legal pages are readable documents rather than waitlist landing pages', () => {
  for (const html of [privacy, terms]) {
    assert.doesNotMatch(html, /site-waitlist|waitlistFormFooter/);
    assert.match(html, /name="viewport" content="width=device-width, initial-scale=1\.0"/);
    assert.match(html, /class="support-subpage legal-page"/);
    assert.match(html, /href="\.\/legal\.css"/);
    assert.match(html, /data-legal-toc="desktop"/);
    assert.match(html, /data-legal-toc="mobile"/);
  }
});

test('each language has a complete, matching table-of-contents target set', () => {
  for (const [html, count] of [[privacy, 12], [terms, 15]]) {
    const english = sectionsFor(html, 'en');
    const chinese = sectionsFor(html, 'zh');
    assert.equal(english.length, count);
    assert.deepEqual(chinese, english.map((id) => `${id}-zh`));
    assert.match(html, /data-en="Effective December 12, 2026"/);
    assert.match(html, /support@honeysleep\.com/);
  }
});

test('privacy copy describes actual providers and the on-device data model', () => {
  assert.match(privacy, /Feishu Bitable/);
  assert.match(privacy, /DeepSeek/);
  assert.match(privacy, /mattress size/);
  assert.match(privacy, /Core HoneySleep sleep processing and sleep history are designed to remain on the device by default/);
  assert.match(privacy, /browser local storage/);
  assert.doesNotMatch(privacy, /cookie banner|Google Analytics|Stripe|Shopify/);
});

test('agreement covers preview status, wellness limits, and user protections', () => {
  assert.match(terms, /currently in private preview/);
  assert.match(terms, /not a medical device or medical service/);
  assert.match(terms, /does not offer user accounts/);
  assert.match(terms, /Nothing in these terms requires binding arbitration/);
  assert.match(terms, /support-returns\.html/);
  assert.match(terms, /support-warranty\.html/);
});

test('localization and responsive styles preserve access to all sections', () => {
  assert.match(script, /document\.documentElement\.lang === 'zh-CN'/);
  assert.match(script, /data-legal-locale/);
  assert.match(script, /IntersectionObserver/);
  assert.match(script, /details\.open = false/);
  assert.match(css, /@media \(max-width: 800px\)/);
  assert.match(css, /\.legal-mobile-nav\s*\{[^}]*display:\s*block/s);
  assert.match(css, /\.legal-locale\[hidden\]\s*\{[^}]*display:\s*none/s);
  assert.match(css, /\.legal-article \.legal-section a\s*\{[^}]*color:\s*var\(--text\)[^}]*font-weight:\s*600/s);
  assert.match(css, /\.legal-notice\s*\{[^}]*border-left:\s*3px solid var\(--text\)[^}]*background:\s*rgba\(255, 255, 255, 0\.025\)/s);
  assert.match(css, /\.legal-header \.support-guide-kicker\s*\{[^}]*color:\s*var\(--text\)/s);
});

test('one canonical URL per policy supports an app content-only embed mode', () => {
  for (const html of [privacy, terms]) {
    assert.match(html, /<script src="\.\/legal-embed\.js"><\/script>/);
    assert.match(html, /src="\.\/legal-chat\.js"/);
    assert.doesNotMatch(html, /embed\/privacy|app\/privacy|embed\/terms|app\/terms/);
  }
  const embedScript = fs.readFileSync('legal-embed.js', 'utf8');
  const localization = fs.readFileSync('localization.js', 'utf8');
  assert.match(embedScript, /script\.type = 'text\/plain'/);
  assert.match(localization, /classList\.contains\('is-embedded'\)/);
  const chatLoader = fs.readFileSync('legal-chat.js', 'utf8');
  assert.match(chatLoader, /contains\('is-embedded'\)\) return/);
  assert.match(chatLoader, /script\.src = '\.\/chat-widget\.js'/);
  assert.match(css, /\.is-embedded \.top-ribbon,/);
  assert.match(script, /embedded \? null : document\.querySelector/);
  assert.match(script, /if \(embedded && .*privacy-policy\|user-agreement.*searchParams\.set\('embed', '1'\)/);
  assert.match(css, /\.is-embedded \.legal-main\s*\{[^}]*padding:\s*0/s);
});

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

function hasClass(openingTag, className) {
  const classAttribute = openingTag.match(/\bclass\s*=\s*(["'])([^"']*)\1/i);
  return classAttribute?.[2].split(/\s+/).includes(className) ?? false;
}

function getEvidenceSection(document) {
  const section = [...document.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/gi)]
    .find((match) => hasClass(match[0].match(/^<section\b[^>]*>/i)[0], 'evidence'));

  assert.ok(section, 'Expected index.html to include a <section> with the evidence class.');
  return section[0];
}

function getSectionWithClass(document, className) {
  const section = [...document.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/gi)]
    .find((match) => hasClass(match[0].match(/^<section\b[^>]*>/i)[0], className));

  assert.ok(section, `Expected index.html to include a <section> with the ${className} class.`);
  return section[0];
}

function elementsWithClass(fragment, className) {
  const openTagPattern = /<([a-z][\w:-]*)\b[^>]*\bclass\s*=\s*(["'])([^"']*)\2[^>]*>/gi;
  const elements = [];

  for (const match of fragment.matchAll(openTagPattern)) {
    const [openingTag, tagName, , classNames] = match;
    if (!classNames.split(/\s+/).includes(className)) continue;

    const contentStart = match.index + openingTag.length;
    const closeTag = new RegExp(`</${tagName}\\s*>`, 'i');
    const closingMatch = closeTag.exec(fragment.slice(contentStart));
    elements.push({
      tagName: tagName.toLowerCase(),
      openingTag,
      source: closingMatch
        ? fragment.slice(match.index, contentStart + closingMatch.index + closingMatch[0].length)
        : openingTag,
    });
  }

  return elements;
}

test('landing page opens with an image-led cinematic hero', () => {
  assert.match(html, /<body class="landing-page">/);
  assert.match(html, /class="landing-hero__media"/);
  assert.match(html, /<span>Sleep at your temperature\.<\/span>/);
  assert.match(html, /<span>Wake at your best\.<\/span>/);
  assert.match(html, /href="\.\/landing\.css"/);
});

test('landing page consolidates product proof into one interactive console', () => {
  const consoleHtml = getSectionWithClass(html, 'product-console');
  const nightStoryHtml = getSectionWithClass(html, 'night-story');
  const tabs = elementsWithClass(consoleHtml, 'product-console__tab');
  const panels = elementsWithClass(consoleHtml, 'product-console__panel');
  const proofItems = elementsWithClass(consoleHtml, 'product-console__proof-item');

  assert.equal(tabs.length, 5);
  assert.equal(panels.length, 5);
  assert.equal(proofItems.length, 4);
  const consoleOpeningTag = consoleHtml.match(/^<section\b[^>]*>/i)[0];
  assert.match(consoleOpeningTag, /\bid="product"/);
  assert.doesNotMatch(consoleOpeningTag, /\breveal-on-scroll\b/);
  assert.doesNotMatch(nightStoryHtml.match(/^<section\b[^>]*>/i)[0], /\bid="product"/);
  assert.doesNotMatch(html, /class="landing-proof(?:\s|\")/);
  assert.doesNotMatch(html, /class="engineering(?:\s|\")/);
  assert.match(html, /<script src="\.\/landing-product-console\.js" defer><\/script>/);
});

test('product console uses approved copy, imagery, and tab relationships', () => {
  const consoleHtml = getSectionWithClass(html, 'product-console');
  const controls = [...consoleHtml.matchAll(/<button\b[^>]*class="[^"]*product-console__tab[^"]*"[^>]*>/g)];

  assert.match(consoleHtml, /Quiet intelligence, built in\./);
  assert.match(consoleHtml, /Engineered for the whole night\./);
  assert.match(consoleHtml, /Each side adjusts independently as the night changes\./);
  assert.match(consoleHtml, /Sound plays through the cover, bedside controls keep your phone away, and core processing stays in the room\./);
  assert.match(consoleHtml, /Your side\. Their side\./);
  assert.match(consoleHtml, /No midnight corrections\./);
  assert.match(consoleHtml, /Sound, minus the earbuds\./);
  assert.match(consoleHtml, /Less phone by the bed\./);
  assert.match(consoleHtml, /Your sleep stays in the room\./);
  assert.match(consoleHtml, /Dual-zone climate/);
  assert.match(consoleHtml, /Overnight adjustment/);
  assert.match(consoleHtml, /Sound through the cover/);
  assert.match(consoleHtml, /Bedside controls/);
  assert.match(consoleHtml, /Local processing/);

  for (const image of ['feature-temp.jpg', 'product-front.jpg', 'feature-sound.jpg', 'feature-companion.jpg', 'feature-privacy.jpg']) {
    assert.match(consoleHtml, new RegExp(`src="\\.\\/images\\/${image.replace('.', '\\.')}`));
  }

  assert.equal(controls.length, 5);
  controls.forEach((control) => {
    assert.match(control[0], /role="tab"/);
    assert.match(control[0], /aria-controls="product-console-panel-[1-5]"/);
    assert.match(control[0], /aria-selected="(?:true|false)"/);
    assert.doesNotMatch(control[0], /<span>0[1-5]<\/span>/);
  });
  assert.doesNotMatch(consoleHtml, /product-console__media-note"[^>]*><span>0[1-5]<\/span>/);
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

test('landing proof section layers human, editorial, and inspectable evidence', () => {
  const evidenceHtml = getEvidenceSection(html);
  const storyPanels = elementsWithClass(evidenceHtml, 'evidence-story');
  const ledgerItems = elementsWithClass(evidenceHtml, 'evidence-ledger__item');

  assert.equal(storyPanels.length, 2);
  assert.equal(ledgerItems.length, 3);
  assert.match(evidenceHtml, /<ul class="evidence-ledger" aria-label="HoneySleep evidence paths">/);
  assert.equal((evidenceHtml.match(/<li class="evidence-ledger__item">/g) || []).length, 3);
  assert.doesNotMatch(evidenceHtml, /evidence-ledger__number|>0[1-3]</);
  assert.match(evidenceHtml, /Proof, from the bedroom to the lab\./);
  assert.match(evidenceHtml, /Beta stories · Sleep journal · Testing in progress/);
  assert.match(evidenceHtml, /Follow HoneySleep's testing progress, read our field notes on sleep and temperature, and see verified stories and reports as they are published\./);
  assert.match(evidenceHtml, /Beta sleeper stories/);
  assert.match(evidenceHtml, /Beta stories are being documented\./);
  assert.match(evidenceHtml, /Editorial field note/);
  assert.match(evidenceHtml, /Why temperature shapes sleep/);
  assert.match(evidenceHtml, /Prototype testing/);
  assert.match(evidenceHtml, /Private by architecture/);
  assert.match(evidenceHtml, /Evidence library in progress/);
});

test('landing proof section uses honest launch states and valid destinations', () => {
  const evidenceHtml = getEvidenceSection(html);
  const storyPanels = elementsWithClass(evidenceHtml, 'evidence-story');
  const ledgerItems = elementsWithClass(evidenceHtml, 'evidence-ledger__item');
  const ledgerHtml = ledgerItems.map((item) => item.source).join('\n');
  const sleeperStory = storyPanels.find((story) => /Beta sleeper stories/.test(story.source));
  const scienceStory = storyPanels.find((story) => /Why temperature shapes sleep/.test(story.source));
  const prototypeItem = ledgerItems.find((item) => /Prototype testing/.test(item.source));
  const architectureItem = ledgerItems.find((item) => /Private by architecture/.test(item.source));
  const evidenceLibraryItem = ledgerItems.find((item) => /Evidence library in progress/.test(item.source));

  assert.ok(sleeperStory, 'Expected a Beta sleeper stories evidence story.');
  assert.equal(sleeperStory.tagName, 'article');
  assert.match(sleeperStory.source, /src="\.\/images\/product-front\.jpg"/);
  assert.match(sleeperStory.source, /alt="HoneySleep cover and bedside system shown in a bedroom setting"/);
  assert.doesNotMatch(sleeperStory.source, /user-couple\.png/);
  assert.match(sleeperStory.source, /Stories coming soon/);
  assert.doesNotMatch(sleeperStory.source, /<(?:a|button|video)\b/i);
  assert.doesNotMatch(sleeperStory.source, /\b(?:class|aria-label)\s*=\s*["'][^"']*(?<![A-Za-z0-9])(?:play(?:[-_\s]?control)?|playback|media-control)\b[^"']*["']/i);
  assert.ok(scienceStory, 'Expected a Why temperature shapes sleep evidence story.');
  assert.equal(scienceStory.tagName, 'a');
  assert.match(scienceStory.openingTag, /\bhref\s*=\s*["']\.\/blog-article\.html["']/);
  assert.match(scienceStory.openingTag, /\baria-label="Read the editorial field note: Why temperature shapes sleep"/);
  assert.doesNotMatch(scienceStory.openingTag, /\baria-labelledby\s*=/);
  assert.ok(prototypeItem, 'Expected a Prototype testing ledger item.');
  assert.equal(prototypeItem.tagName, 'li');
  assert.match(prototypeItem.source, /<span class="evidence-ledger__status">Testing report in preparation<\/span>/);
  assert.ok(architectureItem, 'Expected a Private by architecture ledger item.');
  assert.equal(architectureItem.tagName, 'li');
  assert.match(architectureItem.source, /href="\.\/product\.html#local-processing"/);
  assert.match(architectureItem.source, /Read about local processing/);
  assert.ok(evidenceLibraryItem, 'Expected an Evidence library in progress ledger item.');
  assert.equal(evidenceLibraryItem.tagName, 'li');
  assert.match(evidenceLibraryItem.source, /Research citations and verified testing will be added as each report is completed\./);
  assert.match(evidenceLibraryItem.source, /<span class="evidence-ledger__status">Source index in preparation<\/span>/);
  assert.doesNotMatch(evidenceLibraryItem.source, /<a\b|href="\.\/blogs-science\.html"/i);
  assert.match(evidenceHtml, /<footer class="evidence__footer">[\s\S]*?<a class="landing-text-link" href="\.\/blogs-science\.html">Visit the sleep journal/);
  assert.doesNotMatch(ledgerHtml, /href="\.\/blogs-science\.html"/);
  assert.doesNotMatch(evidenceHtml, /Independent experts|the science that informs the product/);
  assert.doesNotMatch(scienceStory.openingTag, /\baria-label="Read the field note: Why temperature shapes sleep"/);
  assert.doesNotMatch(evidenceHtml, /98%|Stanford|Dr\. Sarah Lin|James K\./);
  assert.doesNotMatch(evidenceHtml, /\bhref\s*=\s*["']#["']/i);
  assert.doesNotMatch(evidenceHtml, /[\u2013\u2014]/);

  for (const destination of ['blog-article.html', 'product.html', 'blogs-science.html']) {
    assert.ok(fs.existsSync(path.join(root, destination)), `Expected ${destination} to exist.`);
  }
  assert.ok(fs.existsSync(path.join(root, 'images', 'product-front.jpg')), 'Expected the local product-front image to exist.');

  const productHtml = fs.readFileSync(path.join(root, 'product.html'), 'utf8');
  const productFeatures = elementsWithClass(productHtml, 'product-feature');
  const localProcessingFeature = productFeatures.find((feature) => /Processing stays in the room\./.test(feature.source));

  assert.ok(localProcessingFeature, 'Expected the local-processing product feature to exist.');
  assert.equal(localProcessingFeature.tagName, 'article');
  assert.match(localProcessingFeature.openingTag, /\bid="local-processing"/);
  assert.match(
    localProcessingFeature.source,
    /Powered by an on-device processor, our hub handles all sleep data locally\. Enjoy total data privacy, reliable offline functionality, and full core features without a monthly fee\./
  );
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
  assert.match(css, /\.evidence-ledger\s*{(?=[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);)(?=[^}]*list-style:\s*none;)(?=[^}]*padding:\s*0;)(?=[^}]*margin:\s*0;)[^}]*}/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence__media-grid\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence-ledger\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test('evidence story media remain constrained at stacked breakpoints', () => {
  assert.match(css, /\.evidence-story img\s*{(?=[^}]*position:\s*absolute;)(?=[^}]*inset:\s*0;)(?=[^}]*height:\s*100%;)(?=[^}]*min-height:\s*0;)[^}]*}/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence-story\s*{[^}]*min-height:\s*390px;/s);
  assert.doesNotMatch(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence-story\s*,\s*\.evidence-story img\s*{[^}]*min-height:\s*390px;/s);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*?\.evidence-story\s*{[^}]*min-height:\s*350px;/s);
  assert.doesNotMatch(css, /@media \(max-width: 480px\)[\s\S]*?\.evidence-story\s*,\s*\.evidence-story img\s*{[^}]*min-height:\s*350px;/s);
});

test('evidence metadata remains readable and proof links have touch targets', () => {
  assert.match(css, /\.evidence-story__status\s*{[^}]*color:\s*var\(--landing-muted\);/s);
  assert.match(css, /\.evidence-ledger__status\s*{[^}]*color:\s*var\(--landing-muted\);/s);
  assert.match(css, /\.evidence__footer p\s*{[^}]*color:\s*var\(--landing-muted\);/s);
  assert.match(css, /\.evidence-ledger__item a\s*{(?=[^}]*display:\s*inline-flex;)(?=[^}]*align-items:\s*center;)(?=[^}]*min-height:\s*44px;)[^}]*}/s);
  assert.match(css, /\.evidence__footer \.landing-text-link\s*{(?=[^}]*flex:\s*0 0 auto;)(?=[^}]*align-items:\s*center;)(?=[^}]*min-height:\s*44px;)[^}]*}/s);
});

test('top ribbon spans the viewport at desktop and mobile widths', () => {
  assert.match(css, /--landing-shell:\s*min\(1120px, calc\(100% - 48px\)\)/);
  assert.match(css, /\.landing-page \.top-ribbon\s*{[^}]*width:\s*100%;/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?--landing-shell:\s*calc\(100% - 32px\)/);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*?--landing-shell:\s*calc\(100% - 32px\)/);
});

test('product console stylesheet covers desktop, responsive, focus, and reduced motion states', () => {
  assert.match(css, /\.product-console__stage\s*{[^}]*grid-template-columns:\s*minmax\(0,\s*1\.7fr\) minmax\(280px,\s*0\.72fr\);/s);
  assert.match(css, /\.product-console__tab:focus-visible/);
  assert.match(css, /@media \(max-width: 1040px\)[\s\S]*?\.product-console__stage\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.product-console__proof\s*{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/s);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.product-console__image/s);
});

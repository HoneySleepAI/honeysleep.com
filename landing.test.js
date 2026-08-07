const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sharedCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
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
  assert.match(html, /<span>Your temperature\.<\/span>/);
  assert.match(html, /<span>Your system\.<\/span>/);
  assert.match(html, /<a class="landing-text-link" href="\.\/product\.html">See How It Works/);
  assert.match(html, /href="\.\/landing\.css"/);
});

test('landing page gives the two core product stories visual priority', () => {
  const consoleHtml = getSectionWithClass(html, 'product-console');
  const nightStoryHtml = getSectionWithClass(html, 'night-story');
  const tabs = elementsWithClass(consoleHtml, 'product-console__tab');
  const panels = elementsWithClass(consoleHtml, 'product-console__panel');
  const images = elementsWithClass(consoleHtml, 'product-console__image');
  const supportItems = elementsWithClass(consoleHtml, 'product-console__support-item');

  assert.equal(tabs.length, 3);
  assert.equal(panels.length, 3);
  assert.equal(images.length, 3);
  assert.equal(supportItems.length, 4);
  const consoleOpeningTag = consoleHtml.match(/^<section\b[^>]*>/i)[0];
  assert.match(consoleOpeningTag, /\bid="product"/);
  assert.doesNotMatch(consoleOpeningTag, /\breveal-on-scroll\b/);
  assert.match(consoleOpeningTag, /\bdata-product-console\b/);
  assert.doesNotMatch(nightStoryHtml.match(/^<section\b[^>]*>/i)[0], /\bid="product"/);
  assert.doesNotMatch(html, /class="landing-proof(?:\s|\")/);
  assert.doesNotMatch(html, /class="engineering(?:\s|\")/);
  assert.match(html, /<script src="\.\/landing-product-console\.js" defer><\/script>/);
});

test('sleep outcomes omit mock statistics', () => {
  const outcomesHtml = getSectionWithClass(html, 'landing-outcomes');

  assert.doesNotMatch(outcomesHtml, /Illustrative mock/);
  assert.doesNotMatch(outcomesHtml, /\+18%|&minus;27%|\+34 min/);
  assert.doesNotMatch(outcomesHtml, /landing-outcomes__(?:proof|evidence)/);
});

test('product section uses clear system copy and supporting feature language', () => {
  const consoleHtml = getSectionWithClass(html, 'product-console');

  assert.doesNotMatch(consoleHtml, /product-console__eyebrow|The HoneySleep system/);
  assert.match(consoleHtml, /Engineered for the whole night/);
  assert.doesNotMatch(consoleHtml, /One bed that handles temperature automatically/);
  assert.match(consoleHtml, /Two sleepers\. Two temperatures\./);
  assert.doesNotMatch(consoleHtml, /product-console__zones/);
  assert.match(consoleHtml, /Your whole sleep setup, working as one\./);
  assert.match(consoleHtml, /Bedside screen/);
  assert.match(consoleHtml, /Pillow/);
  assert.match(consoleHtml, /Quilt/);
  assert.match(consoleHtml, /Eye mask/);
  assert.match(consoleHtml, /Sound in the cover/);
  assert.match(consoleHtml, /Local AI processing/);
  assert.match(consoleHtml, /Gentle wake vibration/);
  assert.ok(consoleHtml.indexOf('<dt>Local AI processing</dt>') < consoleHtml.indexOf('<dt>Sound in the cover</dt>'));
  assert.doesNotMatch(consoleHtml, /product-console__feature-icon/);
  assert.doesNotMatch(consoleHtml, /<svg\b/);

  for (const image of ['prod_dualtemp.png', 'feature-sound.jpg', 'feature-mite.jpg']) {
    assert.match(consoleHtml, new RegExp(`src="\\.\\/images\\/${image.replace('.', '\\.')}`));
  }
});

test('product stats stay in the requested order', () => {
  const consoleHtml = getSectionWithClass(html, 'product-console');
  const temperature = consoleHtml.indexOf('59&ndash;110&deg;F');
  const quiet = consoleHtml.indexOf('&lt;30 dB');
  const mite = consoleHtml.indexOf('97%');

  assert.ok(temperature >= 0);
  assert.ok(quiet > temperature);
  assert.ok(mite > quiet);
});

test('overnight story has exactly three unboxed narrative moments', () => {
  const moments = html.match(/class="night-story__moment"/g) || [];
  assert.equal(moments.length, 3);
  assert.match(html, />Drift off</);
  assert.match(html, />Stay asleep</);
  assert.match(html, />Wake restored</);
});

test('audience section presents five static recognition scenes', () => {
  const section = getSectionWithClass(html, 'audiences');
  const panels = elementsWithClass(section, 'audience-panel');
  const sectionOpeningTag = section.match(/^<section\b[^>]*>/i)[0];
  const expectedPanels = [
    {
      modifier: 'audience-panel--couple',
      image: 'user-couple.png',
      alt: 'Two people sleeping together in bed',
      context: 'Two sleepers',
      headline: 'Comfort, on both sides.',
      body: 'Independent temperature zones let each person sleep at the temperature that feels right.',
    },
    {
      modifier: 'audience-panel--hot',
      image: 'user-hot.png',
      alt: 'A person sleeping in a cool bedroom',
      context: 'Hot sleepers',
      headline: 'Cool through the night.',
      body: 'HoneySleep responds as your body warms, helping you stay comfortable without adjusting the thermostat.',
    },
    {
      modifier: 'audience-panel--performer',
      image: 'user-perf.jpg',
      alt: 'A professional waking in a bright bedroom',
      context: 'Demanding days',
      headline: 'Wake ready for what comes next.',
      body: 'A steady sleep environment protects the uninterrupted rest that clear, focused mornings depend on.',
    },
    {
      modifier: 'audience-panel--menopause',
      image: 'user-meno.jpg',
      alt: 'A woman resting on a bed',
      context: 'Menopause',
      headline: 'Comfort through changing nights.',
      body: 'Responsive cooling helps maintain a comfortable sleep environment as your temperature changes.',
    },
    {
      modifier: 'audience-panel--athlete',
      image: 'user-athlete.jpg',
      alt: 'An athlete resting on a bed after training',
      context: 'Athletic recovery',
      headline: 'Recovery that continues overnight.',
      body: 'A consistent sleep climate supports the deep rest your body depends on after training.',
    },
  ];

  assert.equal(panels.length, 5);
  assert.match(sectionOpeningTag, /\bid="whoitsfor"/);
  assert.deepEqual(panels.map(({ tagName }) => tagName), ['article', 'article', 'article', 'article', 'article']);
  expectedPanels.forEach(({ modifier, image, alt, context, headline, body }, index) => {
    const panel = panels[index];
    const classAttribute = panel.openingTag.match(/\bclass\s*=\s*(["'])([^"']*)\1/i);
    const imageOpeningTags = panel.source.match(/<img\b[^>]*>/gi) || [];
    const contextElements = elementsWithClass(panel.source, 'audience-panel__context');
    const titleElements = elementsWithClass(panel.source, 'audience-panel__title');
    const bodyElements = elementsWithClass(panel.source, 'audience-panel__body');

    assert.ok(classAttribute, 'Expected each audience panel to declare a class attribute.');
    assert.ok(classAttribute[2].split(/\s+/).includes('audience-panel'));
    assert.ok(classAttribute[2].split(/\s+/).includes(modifier));
    assert.equal(imageOpeningTags.length, 1);
    const escapedImage = image.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const escapedAlt = alt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(imageOpeningTags[0], new RegExp(`(?:^|\\s)src\\s*=\\s*"\\.\\/images\\/${escapedImage}"`));
    assert.match(imageOpeningTags[0], new RegExp(`(?:^|\\s)alt\\s*=\\s*"${escapedAlt}"`));
    assert.doesNotMatch(panel.source, /<a\b[^>]*>[\s\S]*?<img\b[\s\S]*?<\/a>/i);
    assert.equal(contextElements.length, 1);
    assert.equal(contextElements[0].tagName, 'span');
    assert.ok(contextElements[0].source.includes(context));
    assert.equal(titleElements.length, 1);
    assert.equal(titleElements[0].tagName, 'h3');
    assert.ok(titleElements[0].source.includes(headline));
    assert.equal(bodyElements.length, 1);
    assert.equal(bodyElements[0].tagName, 'p');
    assert.ok(bodyElements[0].source.includes(body));
  });
  assert.match(section, /Every sleeper is different\. Your bed should know that\./);
  assert.match(section, /HoneySleep adapts to different bodies, different temperatures, and different reasons for needing a better night\./);
  assert.doesNotMatch(section, /Different needs\. One cover that adapts\./);
  assert.doesNotMatch(section, /audiences__promise/);
  assert.doesNotMatch(section, /audience-panel__button|<(?:button|a|input|select|textarea)\b|\brole\s*=\s*["'](?:tab|button)["']|\btabindex\s*=|\bon(?:click|pointer|mouseenter|mouseover|focus)\s*=|\baria-expanded\s*=/i);
  assert.doesNotMatch(section, /\bclass\s*=\s*["'][^"']*\bis-active\b[^"']*["']/i);
  assert.doesNotMatch(html, /querySelectorAll\(\s*['"]\.audience-panel['"]\s*\)/);
});

test.skip('legacy landing proof section layers human, editorial, and inspectable evidence', () => {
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

test.skip('legacy landing proof section uses honest launch states and valid destinations', () => {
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
  assert.match(architectureItem.source, /href="\.\/product\.html#feature-local"/);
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
  const productFeatures = elementsWithClass(productHtml, 'product-feature-evaluator__panel');
  const localProcessingFeature = productFeatures.find((feature) => /Core sleep processing runs on the bedside hub/.test(feature.source));

  assert.ok(localProcessingFeature, 'Expected the local-processing product feature to exist.');
  assert.equal(localProcessingFeature.tagName, 'article');
  assert.match(localProcessingFeature.openingTag, /\bid="feature-local"/);
  assert.match(
    localProcessingFeature.source,
    /Core adjustments keep working without a monthly cloud plan\./
  );
});

test('waitlist integration and accessible navigation remain intact', () => {
  assert.match(html, /id="landingNavToggle"/);
  assert.match(html, /aria-controls="landingNav"/);
  assert.match(html, /id="waitlistFormFooter"/);
  assert.match(html, /id="waitlistEmailFooter"/);
  assert.match(html, /<section class="site-waitlist" id="waitlistFooter"/);
  assert.doesNotMatch(html, /class="landing-footer__media"/);
  assert.doesNotMatch(html, /src="\.\/images\/screen_side\.png"/);
  assert.match(sharedCss, /\.site-waitlist\s*{[^}]*url\("\.\/images\/waitlist-back\.png"\)/s);
  assert.doesNotMatch(html.match(/<footer class="landing-footer"[\s\S]*?<\/footer>/)?.[0] || '', /waitlist/);
  assert.match(html, /fetch\("\/api\/waitlist"/);
});

test('landing stylesheet includes responsive and reduced-motion fallbacks', () => {
  assert.match(css, /\.landing-hero/);
  assert.match(css, /\.audience-panels\s*{(?=[^}]*display:\s*grid;)(?=[^}]*grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\);)[^}]*}/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.audience-panels(?:,\s*\.audience-panels:hover)?\s*{(?=[^}]*display:\s*grid;)(?=[^}]*grid-template-columns:\s*1fr;)[^}]*}/s);
  assert.doesNotMatch(css, /(?:^|[},])\s*\.audience-panel(?:--[\w-]+)?\s*\{[^}]*\bflex(?:-grow|-basis|-shrink)?\s*:/ms);
  assert.doesNotMatch(css, /(?:^|[},])\s*\.audience-panel(?:--[\w-]+)?\s*\{[^}]*\btransition\s*:[^;{}]*\bflex\b/ms);
  assert.doesNotMatch(css, /\.audience-panel(?:--[\w-]+)?(?:\.is-active|:hover|:focus-within)\b|\.audience-panels:hover\s+\.audience-panel(?:--[\w-]+)?\b|\.audience-panels\s+\.audience-panel(?:--[\w-]+)?:hover\b/s);
  assert.doesNotMatch(css, /\.audience-panel__body[^{}]*\{[^}]*max-height:\s*0;/s);
  assert.doesNotMatch(css, /\.audience-panel__body[^{}]*\{[^}]*opacity:\s*0;/s);
  assert.doesNotMatch(css, /\.audience-panel__body[^{}]*\{[^}]*display:\s*none;/s);
  assert.doesNotMatch(css, /\.audience-panel__body[^{}]*\{[^}]*visibility:\s*hidden;/s);
  assert.doesNotMatch(css, /@media \(max-width: 760px\)[\s\S]*?\.audience-panels[^{}]*{[^}]*\boverflow(?:-x)?\s*:\s*(?:auto|scroll)\b/s);
  assert.doesNotMatch(css, /@media \(max-width: 760px\)[\s\S]*?\.audience-panels[^{}]*{[^}]*scroll-snap-type\s*:/s);
  assert.match(css, /\.evidence__media-grid\s*{[^}]*grid-template-columns:\s*minmax\(0, 1\.45fr\) minmax\(280px, 0\.75fr\);/s);
  assert.match(css, /\.evidence-ledger\s*{(?=[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);)(?=[^}]*list-style:\s*none;)(?=[^}]*padding:\s*0;)(?=[^}]*margin:\s*0;)[^}]*}/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence__media-grid\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence-ledger\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test.skip('legacy evidence story media remain constrained at stacked breakpoints', () => {
  assert.match(css, /\.evidence-story img\s*{(?=[^}]*position:\s*absolute;)(?=[^}]*inset:\s*0;)(?=[^}]*height:\s*100%;)(?=[^}]*min-height:\s*0;)[^}]*}/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence-story\s*{[^}]*min-height:\s*390px;/s);
  assert.doesNotMatch(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence-story\s*,\s*\.evidence-story img\s*{[^}]*min-height:\s*390px;/s);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*?\.evidence-story\s*{[^}]*min-height:\s*350px;/s);
  assert.doesNotMatch(css, /@media \(max-width: 480px\)[\s\S]*?\.evidence-story\s*,\s*\.evidence-story img\s*{[^}]*min-height:\s*350px;/s);
});

test.skip('legacy evidence metadata remains readable and proof links have touch targets', () => {
  assert.match(css, /\.evidence-story__status\s*{[^}]*color:\s*var\(--landing-muted\);/s);
  assert.match(css, /\.evidence-ledger__status\s*{[^}]*color:\s*var\(--landing-muted\);/s);
  assert.match(css, /\.evidence__footer p\s*{[^}]*color:\s*var\(--landing-muted\);/s);
  assert.match(css, /\.evidence-ledger__item a\s*{(?=[^}]*display:\s*inline-flex;)(?=[^}]*align-items:\s*center;)(?=[^}]*min-height:\s*44px;)[^}]*}/s);
  assert.match(css, /\.evidence__footer \.landing-text-link\s*{(?=[^}]*flex:\s*0 0 auto;)(?=[^}]*align-items:\s*center;)(?=[^}]*min-height:\s*44px;)[^}]*}/s);
});

test('landing trust section links sleep statistics without reviews', () => {
  const evidenceHtml = getEvidenceSection(html);
  const stats = elementsWithClass(evidenceHtml, 'evidence-stat');
  const reviews = elementsWithClass(evidenceHtml, 'evidence__reviews');

  assert.equal(stats.length, 3);
  assert.equal(reviews.length, 0);
  assert.match(evidenceHtml, /Better sleep starts with the right conditions\./);
  assert.match(evidenceHtml, /Typical core-temperature decline across the night/);
  assert.match(evidenceHtml, /Read the sleep science/);
  assert.match(evidenceHtml, /<a class="evidence__superlink" href="\.\/blogs-science\.html">Read the sleep science/);
  assert.doesNotMatch(evidenceHtml, /Early access reviews|The first nights should speak for themselves|Join the private preview/);
  assert.doesNotMatch(evidenceHtml, /98%|Stanford|Dr\. Sarah Lin|James K\.|reported better sleep|â˜…/);
  assert.doesNotMatch(evidenceHtml, /\bhref\s*=\s*["']#["']/i);

  for (const stat of stats) {
    assert.equal(stat.tagName, 'a');
    assert.match(stat.openingTag, /\bhref\s*=\s*["']\.\/blog-article\.html#temperature-and-sleep["']/);
  }
});

test('landing trust section has a responsive science rail and accessible action links', () => {
  assert.match(css, /\.evidence__content\s*{(?=[^}]*grid-template-columns:\s*minmax\(0, 1fr\);)(?=[^}]*width:\s*100%;)(?=[^}]*max-width:\s*none;)[^}]*}/s);
  assert.match(css, /\.evidence__science\s*{(?=[^}]*display:\s*grid;)(?=[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);)[^}]*}/s);
  assert.match(css, /\.evidence__header h2\s*{(?=[^}]*white-space:\s*nowrap;)[^}]*}/s);
  assert.match(css, /\.evidence-stat\s*{(?=[^}]*display:\s*flex;)(?=[^}]*min-height:\s*154px;)[^}]*}/s);
  assert.match(css, /\.evidence__content\s*{[^}]*border-top:\s*0;/s);
  assert.match(css, /\.evidence-stat\s*{[^}]*border-right:\s*0;/s);
  assert.match(css, /\.evidence-stat:hover small,[\s\S]*?color:\s*var\(--landing-text\);/s);
  assert.doesNotMatch(css, /\.evidence-stat:hover span,\s*\.evidence-stat:focus-visible span/);
  assert.match(css, /\.evidence__superlink,\s*\.evidence__review-link\s*{(?=[^}]*display:\s*inline-flex;)(?=[^}]*min-height:\s*52px;)[^}]*}/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence__content\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*?\.evidence-stat\s*{[^}]*grid-template-columns:\s*1fr;/s);
});

test('top ribbon spans the viewport at desktop and mobile widths', () => {
  assert.match(css, /--landing-shell:\s*min\(var\(--ribbon-content-width\), calc\(100% - 48px\)\)/);
  assert.match(css, /\.landing-page \.top-ribbon\s*{[^}]*width:\s*100%;/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?--landing-shell:\s*calc\(100% - 32px\)/);
  assert.match(css, /@media \(max-width: 480px\)[\s\S]*?--landing-shell:\s*calc\(100% - 32px\)/);
});

test('product section stylesheet covers hierarchy, responsive stacking, and reduced motion', () => {
  assert.match(css, /\.product-console__header h2\s*{[^}]*white-space:\s*nowrap;/s);
  assert.match(css, /\.product-console__stage\s*{(?=[^}]*grid-template-columns:\s*minmax\(0,\s*1\.65fr\) minmax\(340px,\s*0\.86fr\);)(?=[^}]*border:\s*1px solid #2b2e30;)(?=[^}]*border-radius:\s*8px;)[^}]*}/s);
  assert.match(css, /\.product-console__system\s*{[^}]*background:\s*#121719;/s);
  assert.match(css, /\.product-console__system\s*{[^}]*border:\s*0;/s);
  assert.match(css, /\.product-console__system::before\s*{[^}]*background:\s*#82d1df;/s);
  assert.match(css, /\.product-console__system-list\s*{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/s);
  assert.match(css, /\.product-console__support-item\s*{[^}]*padding:\s*18px 12px 16px;/s);
  assert.match(css, /@media \(max-width: 1040px\)[\s\S]*?\.product-console__stage\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.product-console__tabs\s*{[^}]*overflow-x:\s*auto;/s);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.product-console__image/s);
});

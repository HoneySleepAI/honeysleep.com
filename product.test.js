const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const read = (file) => {
  const target = path.join(root, file);
  return fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
};

const html = read('product.html');
const css = read('product.css');
const script = read('product.js');
const explorerScript = read('product-explorer.js');
const packageJson = JSON.parse(read('package.json') || '{}');
const indexOfOrFail = (source, value, start = 0) => {
  const index = source.indexOf(value, start);
  assert.notEqual(index, -1, `missing ${value}`);
  return index;
};

test('product page loads dedicated product assets', () => {
  assert.match(html, /<body class="product-page">/);
  assert.match(html, /href="\.\/product\.css"/);
  assert.match(html, /src="\.\/product\.js"/);
  assert.ok(css.length > 1000, 'product.css should contain the product visual system');
  assert.ok(script.length > 300, 'product.js should contain product interactions');
});

test('product evaluator opens with the preserved explorer and no standalone hero', () => {
  assert.doesNotMatch(html, /class="product-hero(?:\s|")/);
  assert.doesNotMatch(html, /\.\/images\/prod_hero\.png/);
  assert.match(html, /id="product-overview"/);
  assert.match(html, /<title>HoneySleep \| One integrated sleep system<\/title>/);
  assert.match(
    html,
    /<meta\s+name="description"\s+content="HoneySleep combines dual-side climate, local processing, integrated sound, and bedside control[^"\n]*"\s*\/>/s
  );
  assert.match(html, /<h1 id="product-headline">One system instead of four separate sleep products\.<\/h1>/);
  assert.match(html, /data-product-explorer/);
  assert.equal((html.match(/data-explorer-hotspot=/g) || []).length, 5);
  assert.match(html, /src="\.\/images\/product-angle-perspective\.png"/);
  assert.ok(
    indexOfOrFail(html, 'id="product-overview"') < indexOfOrFail(html, 'id="product-comparison"'),
    'product overview must precede the category comparison'
  );
});

test('product-local navigation targets every evaluator stage', () => {
  const navStart = indexOfOrFail(html, '<nav class="product-local-nav"');
  const navEnd = indexOfOrFail(html, '</nav>', navStart);
  const nav = html.slice(navStart, navEnd);
  const targets = [
    '#product-overview',
    '#product-comparison',
    '#product-features',
    '#product-hub',
    '#product-specs',
    '#product-faq',
    '#product-waitlist',
  ];

  assert.match(nav, /data-product-local-nav/);
  let targetStart = 0;
  for (const target of targets) {
    targetStart = indexOfOrFail(nav, `href="${target}"`, targetStart) + 1;
  }
  assert.match(nav, /href="#product-overview"\s+aria-current="location">Overview<\/a>/);
});

test('overview gives compatibility and conversion proof around the explorer', () => {
  const overviewStart = indexOfOrFail(html, 'id="product-overview"');
  const overviewEnd = indexOfOrFail(html, 'id="product-comparison"', overviewStart);
  const overview = html.slice(overviewStart, overviewEnd);

  assert.equal((overview.match(/product-evaluator__proof-item/g) || []).length, 4);
  assert.match(overview, /US Queen, King, and California King/);
  assert.match(overview, /Fits 8&ndash;16 inch mattresses/);
  assert.match(overview, /href="#product-waitlist"/);
  assert.match(overview, /href="#product-comparison"/);
});

test('category comparison is qualified and category-level', () => {
  const comparisonStart = indexOfOrFail(html, 'id="product-comparison"');
  const comparisonEnd = indexOfOrFail(html, 'id="product-features"', comparisonStart);
  const comparison = html.slice(comparisonStart, comparisonEnd);
  const rows = [...comparison.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, row]) =>
    [...row.matchAll(/<(?:th|td)(?:\s[^>]*)?>([\s\S]*?)<\/(?:th|td)>/g)]
      .map(([, cell]) => cell.trim().replace(/\s+/g, ' '))
  );

  assert.match(comparison, /<caption(?:\s[^>]*)?>HoneySleep compared with typical sleep-product categories\.<\/caption>/);
  assert.deepEqual(rows, [
    ['Capability', 'Typical cooling pad', 'Typical smart mattress', 'Typical sleep tracker', 'HoneySleep'],
    ['Dual-side climate', 'Varies', 'Some models', 'Not included', 'Included'],
    ['Automatic overnight adjustment', 'Varies', 'Varies', 'Observes only', 'Included'],
    ['Sleep insights', 'Not typical', 'Varies', 'Included', 'Included'],
    ['Local core processing', 'Not typical', 'Varies', 'Varies', 'On device by default'],
    ['Offline core operation', 'Varies', 'Varies', 'Varies', 'Included'],
    ['Integrated sleep sound', 'Not typical', 'Not typical', 'Not included', 'Built into cover'],
    ['Bedside controls', 'Varies', 'Varies', 'App-based', 'Included'],
    ['Scheduled hygiene cycle', 'Not typical', 'Not typical', 'Not included', 'Included'],
    ['Subscription for core use', 'Varies', 'Varies', 'Often required', 'No'],
  ]);
  assert.match(comparison, /Category configurations vary by product and can change over time\./);
  assert.match(comparison, />Varies<|>Some models<|>Not typical</);
  assert.doesNotMatch(comparison, /Eight Sleep|ChiliSleep|Sleep Number/);
});

test('system section explains exactly three physical parts', () => {
  assert.match(html, /class="product-system(?:\s|")/);
  assert.doesNotMatch(html, /class="product-explorer__panel"/);
  assert.match(explorerScript, /Dual-side temperature control/);
  assert.match(explorerScript, /Ultra quiet hub/);
  assert.match(explorerScript, /Personalized sleep companion/);
});

test('all six product feature chapters remain without decorative counters', () => {
  assert.equal((html.match(/class="product-feature(?:\s|\")/g) || []).length, 6);
  assert.doesNotMatch(html, /product-feature__index|0[1-6]\s*\/\s*06/);
  assert.match(html, /Two sides\. Two climates\./);
  assert.match(html, /Processing stays in the room\./);
  assert.match(html, /30 dB at 1 metre/);
  assert.match(html, /Sound lives in the cover\./);
  assert.match(html, /Your personalized sleep companion\./);
  assert.match(html, /wellness guidance shaped by your nightly trends/);
  assert.match(html, /Temperature · Alarms · Music · Night light/);
  assert.match(html, /97% mite removal · Scheduled heat cycle/);
});

test('cinematic runways release around normal-flow product sections', () => {
  const soloStart = html.indexOf('data-cinematic-runway="solo"');
  const soloEnd = html.indexOf('<!-- /solo-cinematic-runway -->');
  const localProcessing = html.indexOf('id="local-processing"');
  const sequenceStart = html.indexOf('data-cinematic-runway="sequence"');
  const sequenceEnd = html.indexOf('<!-- /sequence-cinematic-runway -->');
  const productDetails = html.indexOf('<section class="product-details"');

  assert.ok(soloStart > -1 && soloEnd > soloStart, 'missing bounded solo runway');
  assert.ok(localProcessing > soloEnd, 'feature 02 must follow the solo runway');
  assert.ok(sequenceStart > localProcessing, 'feature 02 must precede the sequence runway');
  assert.ok(sequenceEnd > sequenceStart, 'missing bounded sequence runway');
  assert.ok(productDetails > sequenceEnd, 'product details must follow the released sequence runway');

  const solo = html.slice(soloStart, soloEnd);
  const sequence = html.slice(sequenceStart, sequenceEnd);
  assert.match(solo, /Two sides\. Two climates\./);
  assert.doesNotMatch(solo, /Processing stays in the room\.|30 dB\. Designed for the bedroom\./);
  assert.deepEqual(
    [...sequence.matchAll(/<h3>([^<]+)<\/h3>/g)].map((match) => match[1]),
    [
      '30 dB. Designed for the bedroom.',
      'Sound lives in the cover.',
      'Your personalized sleep companion.',
      '97% mite removal · Scheduled heat cycle'
    ]
  );
  assert.doesNotMatch(sequence, /Processing stays in the room\.|class="product-details"/);
  assert.equal((html.match(/data-cinematic-stage/g) || []).length, 2);
});

test('interactive system explorer maps five features to the reference render', () => {
  assert.equal(packageJson.dependencies?.three, undefined);
  assert.match(html, /data-product-explorer/);
  assert.match(html, /src="\.\/product-explorer\.js"/);
  assert.match(html, /src="\.\/images\/product-angle-perspective\.png"/);
  assert.doesNotMatch(html, /product-explorer__canvas/);
  assert.equal((html.match(/data-explorer-part=/g) || []).length, 0);
  assert.equal((html.match(/data-explorer-hotspot=/g) || []).length, 5);
  assert.equal((html.match(/data-explorer-view=/g) || []).length, 0);
  assert.match(explorerScript, /companion: \[8\.6, 45\.3\]/);
  assert.match(explorerScript, /hub: \[21\.8, 66\.6\]/);
  assert.match(explorerScript, /bedside: \[34\.2, 56\]/);
  assert.match(explorerScript, /climate: \[57\.6, 48\]/);
  assert.match(explorerScript, /sound: \[71\.2, 66\.5\]/);
  assert.match(explorerScript, /Bedside control button/);
  assert.match(explorerScript, /Integrated sound system/);
  assert.doesNotMatch(html, /data-explorer-overlay-count/);
  assert.doesNotMatch(explorerScript, /\bindex:\s*'0[1-6]'/);
});

test('secondary benefits use two open feature rails before setup', () => {
  const sectionStart = html.indexOf('<section class="product-details"');
  const sectionEnd = html.indexOf('<section class="product-setup"');
  const section = sectionStart > -1 && sectionEnd > sectionStart
    ? html.slice(sectionStart, sectionEnd)
    : '';
  assert.ok(section, 'missing compact secondary-benefits section');
  assert.ok(html.indexOf('class="product-details"') > html.indexOf('id="product-features"'));
  assert.ok(html.indexOf('class="product-details"') < html.indexOf('class="product-setup"'));
  assert.equal((section.match(/class="product-detail-rail"/g) || []).length, 2);
  assert.equal((section.match(/class="product-detail-rail__item"/g) || []).length, 8);
  assert.doesNotMatch(section, />0[1-8]<\/span>/);
  assert.match(section, /Comfort &amp; wake/);
  assert.match(section, /Care &amp; system/);
  for (const benefit of [
    'Gentle vibration wake',
    'Bedside controls',
    'Skin-soft cover',
    'Easy to wash',
    'Water-care alerts',
    'Silver-ion water care',
    'Accessory-ready',
    'Built-in soundscapes',
  ]) {
    assert.match(section, new RegExp(benefit));
  }
  assert.doesNotMatch(section, /<table\b|<dl\b|product-card/);
  assert.match(css, /\.product-detail-rail__items\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\);/s);

  const mobileStart = css.indexOf('@media (max-width: 720px)');
  const mobileEnd = css.indexOf('@media (max-width: 480px)');
  const mobileCss = css.slice(mobileStart, mobileEnd);
  assert.match(mobileCss, /\.product-detail-rail__items\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/s);
});

test('product showcase uses five cinematic feature chapters', () => {
  const articles = [...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)];
  const features = articles
    .map(([, attributes, content]) => {
      const classMatch = attributes.match(/(?:^|\s)class\s*=\s*(["'])([\s\S]*?)\1/i);
      const classes = classMatch ? classMatch[2].trim().split(/\s+/).filter(Boolean) : [];
      return { classes, content };
    })
    .filter(({ classes }) => classes.includes('product-feature'));

  assert.equal(features.length, 6);

  const byHeading = new Map(features.map((feature) => {
    const heading = feature.content.match(/<h3>([\s\S]*?)<\/h3>/)?.[1];
    assert.ok(heading, 'each product feature should include a heading');
    return [heading, feature];
  }));
  const modifiers = (feature) => feature.classes.filter((className) => className.startsWith('product-feature--'));
  const miteFeature = features.find(({ classes }) => classes.includes('product-feature--mite'));

  assert.equal(byHeading.size, 6);
  assert.ok(miteFeature, 'missing mite-removal feature');
  assert.deepEqual(modifiers(byHeading.get('Two sides. Two climates.')), ['product-feature--cinematic']);
  assert.deepEqual(modifiers(byHeading.get('Processing stays in the room.')), ['product-feature--reverse']);
  assert.deepEqual(modifiers(byHeading.get('30 dB. Designed for the bedroom.')), ['product-feature--cinematic', 'product-feature--cinematic-right']);
  assert.deepEqual(modifiers(byHeading.get('Sound lives in the cover.')), ['product-feature--cinematic']);
  assert.deepEqual(modifiers(byHeading.get('Your personalized sleep companion.')), ['product-feature--cinematic', 'product-feature--cinematic-right', 'product-feature--companion']);
  assert.match(byHeading.get('30 dB. Designed for the bedroom.').content, /30 dB at 1 metre/);
  assert.match(miteFeature.content, /97% mite removal · Scheduled heat cycle/);
  assert.match(miteFeature.content, /A scheduled heat cycle removes bed mites from the cover automatically\./);
  assert.doesNotMatch(miteFeature.content, /product-feature__proof/);
});

test('sleep companion uses the supplied local reference asset', () => {
  assert.ok(fs.existsSync(path.join(root, 'images', 'bedside-screen.png')));
  assert.doesNotMatch(html, />Six connected features</);
  assert.match(html, /src="\.\/images\/bedside-screen\.png"/);
  assert.match(html, /width="1672"/);
  assert.match(html, /height="941"/);
  assert.match(html, /alt="HoneySleep bedside companion displaying sleep insights, dual-zone temperature, music, and night-light controls"/);
  assert.match(html, /Sleep Companion concept · Display under development/);
  assert.match(html, /wellness guidance shaped by your nightly trends/);
  assert.match(html, /set alarms, play music, or switch on a soft night light/);
  assert.match(css, /\.product-feature--companion \.product-feature__media/);
  assert.match(css, /\.product-feature--companion \.product-feature__media img/);
});

test('dual-zone climate chapter uses the supplied local rendering', () => {
  assert.ok(fs.existsSync(path.join(root, 'images', 'prod_dualtemp.png')));
  assert.match(html, /src="\.\/images\/prod_dualtemp\.png"/);
  assert.match(html, /width="1672"/);
  assert.match(html, /height="941"/);
  assert.match(html, /Dual-zone climate rendering/);
});

test('mite-removal chapter uses the supplied local cinematic rendering', () => {
  assert.ok(fs.existsSync(path.join(root, 'images', 'mite-free-v2.png')));
  assert.match(html, /src="\.\/images\/mite-free-v2\.png"/);
  assert.match(html, /width="1536"/);
  assert.match(html, /height="1024"/);
  assert.match(html, /alt="Woman checking the HoneySleep cover after its scheduled mite-removal cycle"/);
  assert.match(html, /Scheduled mite-removal cycle rendering/);
  assert.doesNotMatch(html, /picsum\.photos\/seed\/mite-free-cover/);
});

test('cinematic chapters use a full-bleed viewport poster system', () => {
  const ruleBody = (selector) => {
    const escapedSelector = selector
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\s+/g, '\\s+');
    const match = css.match(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`));
    assert.ok(match, `missing CSS rule: ${selector}`);
    return match[1];
  };

  const cinematic = ruleBody('.product-feature--cinematic');
  assert.match(cinematic, /min-height:\s*100dvh;/);
  assert.match(cinematic, /padding:\s*0;/);
  assert.match(cinematic, /overflow:\s*hidden;/);

  const inner = ruleBody('.product-feature--cinematic .product-feature__inner');
  assert.match(inner, /width:\s*100%;/);
  assert.match(inner, /grid-template-columns:\s*var\(--product-shell\);/);
  assert.match(inner, /justify-content:\s*center;/);

  const media = ruleBody('.product-feature--cinematic .product-feature__media');
  assert.match(media, /position:\s*absolute;/);
  assert.match(media, /inset:\s*0;/);
  assert.match(media, /border:\s*0;/);
  assert.match(media, /border-radius:\s*0;/);

  const rightCopy = ruleBody('.product-feature--cinematic-right .product-feature__copy');
  assert.match(rightCopy, /justify-self:\s*end;/);

  const image = ruleBody('.product-feature--cinematic .product-feature__media img');
  assert.match(image, /transform:\s*scale\(1\);/);

  const heading = ruleBody('.product-feature--cinematic .product-feature__copy h3');
  assert.match(heading, /max-width:\s*14ch;/);
  assert.match(heading, /font-size:\s*clamp\(2\.8rem,\s*4\.4vw,\s*4\.7rem\);/);

  const body = ruleBody('.product-feature--cinematic .product-feature__copy > p:not(.product-feature__proof)');
  assert.match(body, /max-width:\s*48ch;/);
  assert.match(body, /font-size:\s*clamp\(0\.98rem,\s*1vw,\s*1\.08rem\);/);

  const labels = ruleBody('.product-feature--cinematic .product-feature__proof');
  assert.match(labels, /font-size:\s*0\.7rem;/);

  const miteImage = ruleBody('.product-feature--mite .product-feature__media img');
  assert.match(miteImage, /object-position:\s*center 48%;/);

  const miteHeading = ruleBody('.product-feature--mite .product-feature__copy h3');
  assert.match(miteHeading, /text-wrap:\s*wrap;/);

  const stableReveal = ruleBody('.product-page.is-reveal-ready .product-feature--cinematic [data-reveal]');
  assert.match(stableReveal, /opacity:\s*1;/);
  assert.match(stableReveal, /transform:\s*none;/);
  assert.match(stableReveal, /transition:\s*none;/);

  const mediaNote = ruleBody('.product-feature--cinematic .product-media-note');
  assert.match(mediaNote, /right:\s*max\(16px,\s*calc\(\(100vw\s*-\s*var\(--product-shell\)\)\s*\/\s*2\)\);/);
  assert.match(mediaNote, /bottom:\s*auto;/);
  assert.match(mediaNote, /z-index:\s*2;/);

  const rightMediaNote = ruleBody('.product-feature--cinematic-right .product-media-note');
  assert.match(rightMediaNote, /right:\s*auto;/);
  assert.match(rightMediaNote, /left:\s*max\(16px,\s*calc\(\(100vw\s*-\s*var\(--product-shell\)\)\s*\/\s*2\)\);/);
});

test('enhanced cinematic stages are sticky and bounded by their runways', () => {
  const ruleBody = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
    assert.ok(match, `missing CSS rule for ${selector}`);
    return match[1];
  };

  const feature = ruleBody('.product-feature');
  assert.match(feature, /border-top:\s*0;/);

  const cinematic = ruleBody('.product-feature--cinematic');
  assert.match(cinematic, /min-height:\s*100dvh;/);
  assert.match(cinematic, /overflow:\s*hidden;/);
  assert.match(cinematic, /isolation:\s*isolate;/);
  assert.match(cinematic, /background:\s*var\(--product-bg\);/);
  assert.doesNotMatch(css, /--product-cinematic-bridge/);

  assert.doesNotMatch(css, /\.product-feature--cinematic::before\s*\{/);
  assert.doesNotMatch(css, /\.product-feature--cinematic::after\s*\{/);

  const sequence = ruleBody('.product-cinematic-runway--sequence.is-cinematic-ready');
  const stage = ruleBody('.product-cinematic-runway.is-cinematic-ready .product-cinematic-stage');
  const scene = ruleBody('.product-cinematic-runway.is-cinematic-ready .product-feature--cinematic');
  const inner = ruleBody('.product-cinematic-runway.is-cinematic-ready .product-feature--cinematic .product-feature__inner');

  assert.doesNotMatch(css, /\.product-cinematic-runway--solo\.is-cinematic-ready\s*\{/);
  assert.match(sequence, /min-height:\s*365dvh;/);
  assert.match(stage, /position:\s*sticky;/);
  assert.match(stage, /top:\s*var\(--product-ribbon-height,\s*66px\);/);
  assert.match(stage, /height:\s*calc\(100dvh - var\(--product-ribbon-height,\s*66px\)\);/);
  assert.match(stage, /overflow:\s*clip;/);
  assert.doesNotMatch(stage, /position:\s*fixed;/);
  assert.match(scene, /position:\s*absolute;/);
  assert.match(scene, /inset:\s*0;/);
  assert.match(scene, /height:\s*100%;/);
  assert.match(inner, /height:\s*100%;/);
  assert.doesNotMatch(css, /has-cinematic-scroll[^{]*\{[^}]*position:\s*fixed;/s);
});

test('cinematic rendering notes stay above media overlay layers', () => {
  const ruleBody = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
    assert.ok(match, `missing CSS rule for ${selector}`);
    return match[1];
  };

  const media = ruleBody('.product-feature--cinematic .product-feature__media');
  assert.match(media, /z-index:\s*auto;/);

  const image = ruleBody('.product-feature--cinematic .product-feature__media img');
  assert.match(image, /position:\s*relative;/);
  assert.match(image, /z-index:\s*-1;/);
  assert.match(media, /background:\s*transparent;/);

  const mediaOverlays = css.match(/\.product-feature--cinematic \.product-feature__media::before,\s*\.product-feature--cinematic \.product-feature__media::after\s*\{([^}]*)\}/);
  assert.ok(mediaOverlays, 'missing shared cinematic media overlay rule');
  assert.match(mediaOverlays[1], /z-index:\s*0;/);

  const mediaScrim = css.match(/(?:^|\})\s*\.product-feature--cinematic \.product-feature__media::after\s*\{([^}]*)\}/);
  assert.ok(mediaScrim, 'missing cinematic media after scrim rule');
  assert.match(mediaScrim[1], /box-shadow:\s*none;/);

  const copy = ruleBody('.product-feature--cinematic .product-feature__copy');
  assert.match(copy, /z-index:\s*2;/);

  const mediaNote = ruleBody('.product-feature--cinematic .product-media-note');
  assert.match(mediaNote, /z-index:\s*2;/);
});

test('cinematic runway compositor avoids article-level edge overlays', () => {
  const enhancedMotion = css.match(
    /\.product-cinematic-runway\.is-cinematic-ready \.product-feature__media,\s*\.product-cinematic-runway\.is-cinematic-ready \.product-feature__media img,\s*\.product-cinematic-runway\.is-cinematic-ready \.product-feature__copy,\s*\.product-cinematic-runway\.is-cinematic-ready \.product-media-note\s*\{([^}]*)\}/
  );

  assert.doesNotMatch(css, /product-feature__inner::before,\s*\n?\s*\.product-page\.has-cinematic-scroll/);
  assert.doesNotMatch(css, /product-feature__inner::after\s*\{[^}]*linear-gradient/s);
  assert.ok(enhancedMotion, 'missing enhanced cinematic compositor hints');
  assert.match(enhancedMotion[1], /will-change:\s*opacity,\s*transform;/);
});

test('cinematic chapters keep mobile viewport and reduced-motion fallbacks', () => {
  const mobileStart = css.indexOf('@media (max-width: 720px)');
  const mobileEnd = css.indexOf('@media (max-width: 480px)');
  assert.notEqual(mobileStart, -1, 'missing max-width 720px media query');
  assert.notEqual(mobileEnd, -1, 'missing max-width 480px media query');
  assert.ok(mobileEnd > mobileStart, 'max-width 480px media query should follow max-width 720px');
  const mobileCss = css.slice(mobileStart, mobileEnd);

  const reducedStart = css.indexOf('@media (prefers-reduced-motion: reduce)');
  assert.notEqual(reducedStart, -1, 'missing reduced-motion media query');
  const reducedCss = css.slice(reducedStart);

  const ruleBody = (source, selector) => {
    const escapedSelector = selector
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\s+/g, '\\s+');
    const match = source.match(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`));
    assert.ok(match, `missing CSS rule: ${selector}`);
    return match[1];
  };

  const cinematic = ruleBody(mobileCss, '.product-feature--cinematic');
  assert.match(cinematic, /min-height:\s*100svh;/);
  assert.match(cinematic, /padding:\s*0;/);

  const sequenceRunway = ruleBody(mobileCss, '.product-cinematic-runway--sequence.is-cinematic-ready');
  assert.doesNotMatch(mobileCss, /\.product-cinematic-runway--solo\.is-cinematic-ready\s*\{/);
  assert.match(sequenceRunway, /min-height:\s*325svh;/);

  const mobileStage = ruleBody(mobileCss, '.product-cinematic-runway.is-cinematic-ready .product-cinematic-stage');
  assert.match(mobileStage, /top:\s*var\(--product-ribbon-height,\s*58px\);/);
  assert.match(mobileStage, /height:\s*calc\(100svh - var\(--product-ribbon-height,\s*58px\)\);/);

  const supportsStart = mobileCss.indexOf('@supports (height: 100dvh)');
  assert.notEqual(supportsStart, -1, 'missing mobile 100dvh support query');
  const supportsCss = mobileCss.slice(supportsStart);
  const supportedCinematic = ruleBody(supportsCss, '.product-feature--cinematic');
  assert.match(supportedCinematic, /min-height:\s*100dvh;/);
  const supportedStage = ruleBody(supportsCss, '.product-cinematic-runway.is-cinematic-ready .product-cinematic-stage');
  assert.match(supportedStage, /height:\s*calc\(100dvh - var\(--product-ribbon-height,\s*58px\)\);/);

  const inner = ruleBody(mobileCss, '.product-feature--cinematic .product-feature__inner');
  assert.match(inner, /grid-template-columns:\s*var\(--product-shell\);/);
  assert.match(inner, /gap:\s*0;/);

  const copy = ruleBody(mobileCss, `.product-feature--cinematic .product-feature__copy,
.product-feature--cinematic-right .product-feature__copy`);
  assert.match(copy, /width:\s*100%;/);
  assert.match(copy, /justify-self:\s*stretch;/);
  assert.match(copy, /padding-left:\s*24px;/);

  const mediaNote = ruleBody(mobileCss, `.product-feature--cinematic .product-media-note,
.product-feature--cinematic-right .product-media-note`);
  assert.match(mediaNote, /top:\s*84px;/);
  assert.match(mediaNote, /right:\s*16px;/);
  assert.match(mediaNote, /left:\s*auto;/);

  const quietImage = ruleBody(mobileCss, '.product-feature--cinematic .product-feature__media--quiet img');
  assert.match(quietImage, /object-fit:\s*contain;/);
  assert.match(quietImage, /object-position:\s*center 42%;/);

  const mobileHeading = ruleBody(mobileCss, '.product-feature--cinematic .product-feature__copy h3');
  assert.match(mobileHeading, /font-size:\s*clamp\(2\.3rem,\s*10\.5vw,\s*3\.15rem\);/);

  const mobileMiteImage = ruleBody(mobileCss, '.product-feature--mite .product-feature__media img');
  assert.match(mobileMiteImage, /object-position:\s*62% center;/);

  const reducedRunway = ruleBody(reducedCss, '.product-cinematic-runway.is-cinematic-ready');
  const reducedStage = ruleBody(reducedCss, '.product-cinematic-runway.is-cinematic-ready .product-cinematic-stage');
  const reducedScene = ruleBody(reducedCss, '.product-cinematic-runway.is-cinematic-ready .product-feature--cinematic');
  assert.match(reducedRunway, /min-height:\s*auto;/);
  assert.match(reducedStage, /position:\s*relative;/);
  assert.match(reducedStage, /height:\s*auto;/);
  assert.match(reducedScene, /position:\s*relative;/);
  assert.match(reducedScene, /opacity:\s*1\s*!important;/);

  const reducedImage = ruleBody(reducedCss, '.product-feature--cinematic .product-feature__media img');
  assert.match(reducedImage, /transform:\s*none\s*!important;/);
  assert.doesNotMatch(reducedCss, /\.product-feature__media\.is-visible img/);
});

test('setup and proof sections use open editorial structures', () => {
  const proofStart = indexOfOrFail(html, '<section class="product-proof"');
  const proofEnd = indexOfOrFail(html, '<section class="product-faq"', proofStart);
  const proof = html.slice(proofStart, proofEnd);

  assert.equal((html.match(/class="product-setup__step"/g) || []).length, 3);
  assert.match(proof, /class="product-proof"/);
  assert.match(proof, /The proof is in the architecture\./);
  assert.match(proof, /Mattress depth/);
  assert.match(proof, /Default data location/);
  assert.match(proof, /Often included with service/);
  assert.match(proof, /Cloud features need a connection/);
  assert.match(proof, /Typically remote/);
  assert.doesNotMatch(proof, /<td>Required<\/td>/);
  assert.doesNotMatch(proof, /<td>No<\/td>/);
  assert.doesNotMatch(proof, /You control everything/);
  assert.doesNotMatch(proof, />Instant</);
});

test('mobile navigation has an accessible contained menu contract', () => {
  assert.match(html, /id="product-menu-toggle"/);
  assert.match(html, /aria-controls="product-navigation"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(css, /@media \(max-width: 720px\)/);
  assert.match(css, /\.product-menu-toggle/);
  assert.match(css, /\.product-navigation\.is-open/);
  assert.match(script, /aria-expanded/);
  assert.match(script, /Escape/);
  assert.match(script, /event\.key === 'Escape'\s*&&\s*menuToggle\.getAttribute\('aria-expanded'\) === 'true'/);
  assert.match(css, /html,\s*body\.product-page\s*\{\s*scroll-behavior:\s*auto\s*!important;/);
});

test('legacy scroll sequence and dead links are removed', () => {
  assert.doesNotMatch(html, /cine-track/);
  assert.doesNotMatch(html, /FRAMES_PER_FEATURE/);
  assert.doesNotMatch(html, /href="#"/);
  assert.doesNotMatch(html, /style="/);
  assert.match(html, /href="\.\/support-warranty\.html#privacy">Privacy Policy<\/a>/);
});

test('cinematic controller enhances only the shared sequence timeline', () => {
  const controllerStart = script.indexOf('const setupCinematicScroll = async () => {');
  const controllerEnd = script.indexOf("const form = document.getElementById('product-waitlist-form');");
  assert.notEqual(controllerStart, -1, 'missing cinematic scroll controller');
  assert.ok(controllerEnd > controllerStart, 'cinematic controller should precede waitlist setup');
  const controller = script.slice(controllerStart, controllerEnd);

  assert.match(script, /import\(['"]\.\/node_modules\/gsap\/index\.js['"]\)/);
  assert.match(script, /import\(['"]\.\/node_modules\/gsap\/ScrollTrigger\.js['"]\)/);
  assert.match(script, /gsap\.registerPlugin\(ScrollTrigger\)/);
  assert.doesNotMatch(controller, /querySelector\('\[data-cinematic-runway="solo"\]'\)/);
  assert.match(controller, /querySelector\('\[data-cinematic-runway="sequence"\]'\)/);
  assert.doesNotMatch(controller, /const createSoloController =/);
  assert.match(controller, /const createSequenceController =/);
  assert.equal((controller.match(/gsap\.timeline\(/g) || []).length, 1);
  assert.equal((controller.match(/scrub:\s*0\.65/g) || []).length, 1);
  assert.equal((controller.match(/start:\s*\(\) => `top top\+=\$\{getRibbonHeight\(\)\}`/g) || []).length, 1);
  assert.equal((controller.match(/end:\s*'bottom bottom'/g) || []).length, 1);
  assert.doesNotMatch(controller, /product-cinematic-solo/);
  assert.doesNotMatch(script, /addEventListener\(['"]scroll['"]/);
  assert.doesNotMatch(script, /requestAnimationFrame/);
});

test('shared sequence keeps scene changes visibly cinematic in the shorter runway', () => {
  assert.match(script, /const sceneStep = 1;/);
  assert.match(script, /const transitionDuration = 0\.4;/);
  assert.match(script, /const heroHoldEnd = 0\.6;/);
  assert.match(script, /const sceneStart = index \* sceneStep;/);
  assert.match(script, /const entryStart = index === 0 \? 0 : sceneStart - transitionDuration;/);
  assert.match(script, /const exitStart = sceneStart \+ heroHoldEnd;/);
  assert.match(script, /duration:\s*0\.36/);
});

test('cinematic setup validates and activates only the sequence runway', () => {
  assert.match(script, /const getSceneTargets = \(runway\) =>/);
  assert.match(script, /return targets\.length && targets\.every/);
  assert.match(script, /runway\.classList\.add\('is-cinematic-ready'\)/);
  assert.match(script, /runway\.classList\.remove\('is-cinematic-ready'\)/);
  assert.doesNotMatch(script, /createSoloController/);
  assert.match(script, /cinematicControllers\.push\(createSequenceController/);
  assert.match(script, /context\.revert\(\)/);
});

test('cinematic stages clear whenever their runways are inactive', () => {
  const inactiveStage = css.match(
    /\.product-cinematic-runway\.is-cinematic-ready:not\(\.is-cinematic-active\) \.product-cinematic-stage\s*\{([^}]*)\}/
  );
  const controllerStart = script.indexOf('const setupCinematicScroll = async () => {');
  const controllerEnd = script.indexOf("const form = document.getElementById('product-waitlist-form');");
  const controller = script.slice(controllerStart, controllerEnd);

  assert.ok(inactiveStage, 'missing inactive cinematic stage gate');
  assert.match(inactiveStage[1], /opacity:\s*0;/);
  assert.match(inactiveStage[1], /visibility:\s*hidden;/);
  assert.match(inactiveStage[1], /pointer-events:\s*none;/);
  assert.match(script, /const setRunwayActive = \(runway, isActive\) =>/);
  assert.match(controller, /const createRunwayVisibilityTrigger = \(runway\) => ScrollTrigger\.create\(\{/);
  assert.match(controller, /start:\s*'top bottom'/);
  assert.match(controller, /end:\s*'bottom top'/);
  assert.match(controller, /onEnter:\s*\(\) => setRunwayActive\(runway, true\)/);
  assert.match(controller, /onEnterBack:\s*\(\) => setRunwayActive\(runway, true\)/);
  assert.match(controller, /onLeave:\s*\(\) => setRunwayActive\(runway, false\)/);
  assert.match(controller, /onLeaveBack:\s*\(\) => setRunwayActive\(runway, false\)/);
  assert.equal((controller.match(/createRunwayVisibilityTrigger\(runway\);/g) || []).length, 1);
});

test('first cinematic feature remains a natural full-screen section', () => {
  assert.match(html, /data-cinematic-runway="solo"[\s\S]*?data-cinematic-scene/);
  assert.match(css, /\.product-feature--cinematic\s*\{[^}]*min-height:\s*100dvh;/s);
  assert.doesNotMatch(css, /\.product-cinematic-runway--solo\.is-cinematic-ready\s*\{/);
  assert.doesNotMatch(script, /product-cinematic-solo/);
  assert.doesNotMatch(script, /createSoloController/);
});

test('cinematic rendering notes follow each scene visibility window', () => {
  const normalized = script.replace(/\s+/g, '');
  assert.match(normalized, /\.fromTo\(target\.note,\{autoAlpha:0\},\{autoAlpha:1,duration:0\.16,ease:'none'\}/);
  assert.match(normalized, /\.to\(target\.note,\{autoAlpha:0,duration:transitionDuration,ease:'none'\},exitStart\)/);
});

test('cinematic stage tracks the persistent ribbon height', () => {
  assert.match(script, /const ribbon = document\.querySelector\('\.product-ribbon'\);/);
  assert.match(script, /getBoundingClientRect\(\)\.height/);
  assert.match(script, /--product-ribbon-height/);
  assert.match(script, /new ResizeObserver/);
  assert.match(script, /ribbonObserver\.disconnect\(\)/);
});

test('cinematic scenes are excluded from one-shot reveals and reduced motion', () => {
  assert.match(script, /!item\.closest\('\.product-feature--cinematic'\)/);
  assert.match(script, /if \(reducedMotion \|\| !page\) return;/);
  assert.match(script, /classList\.remove\('has-cinematic-scroll'\)/);
  assert.match(script, /Cinematic scroll enhancement unavailable\./);
});

test('cinematic setup reverts partial state when initialization fails', () => {
  const cleanupStart = script.indexOf('const cleanupCinematicScroll = () => {');
  const setupStart = script.indexOf('const setupCinematicScroll = async () => {');
  const setupEnd = script.indexOf('void setupCinematicScroll();');
  const cleanup = script.slice(cleanupStart, setupStart);
  const setup = script.slice(setupStart, setupEnd);
  const catchBlock = setup.match(/catch \(error\) \{([\s\S]*?)\n\s*\} finally \{/)?.[1] || '';

  assert.match(script, /let cinematicControllers = \[\];/);
  assert.match(cleanup, /cinematicControllers\.forEach\(\(\{ context, runway \}\) => \{/);
  assert.match(cleanup, /context\.revert\(\);/);
  assert.match(cleanup, /cinematicControllers = \[\];/);
  assert.match(cleanup, /page\.style\.removeProperty\('--product-ribbon-height'\)/);
  assert.match(catchBlock, /cleanupCinematicScroll\(\);/);
  assert.match(catchBlock, /Cinematic scroll enhancement unavailable\./);
});

test('cinematic lifecycle restores bfcache pages without duplicate setup', () => {
  const lifecycleStart = script.indexOf("window.addEventListener('pagehide'");
  const waitlistStart = script.indexOf("const form = document.getElementById('product-waitlist-form');");
  const lifecycleEnd = script.lastIndexOf('void setupCinematicScroll();', waitlistStart);
  const lifecycle = script.slice(lifecycleStart, lifecycleEnd);

  assert.match(script, /let cinematicSetupPromise = null;/);
  assert.match(script, /let cinematicPageActive = true;/);
  assert.match(script, /if \(cinematicControllers\.length\) return;/);
  assert.match(script, /if \(cinematicSetupPromise\) return cinematicSetupPromise;/);
  assert.match(script, /if \(!cinematicPageActive\) return;/);
  assert.match(lifecycle, /window\.addEventListener\('pagehide', \(\) => \{\s*cinematicPageActive = false;\s*cleanupCinematicScroll\(\);\s*\}\);/);
  assert.match(lifecycle, /window\.addEventListener\('pageshow', \(event\) => \{\s*cinematicPageActive = true;\s*if \(event\.persisted\) void setupCinematicScroll\(\);\s*\}\);/);
  assert.equal((script.match(/addEventListener\('pagehide'/g) || []).length, 1);
  assert.equal((script.match(/addEventListener\('pageshow'/g) || []).length, 1);
});

test('product script preserves reveal and waitlist behavior', () => {
  assert.match(script, /IntersectionObserver/);
  assert.match(script, /prefers-reduced-motion/);
  assert.match(script, /\/api\/waitlist/);
  assert.match(script, /Please enter a valid email address\./);
  assert.match(script, /We couldn't add you right now\. Please try again\./);
});

test('legacy Product email-only waitlists use distinct non-Product sources', () => {
  const footerWaitlist = html.slice(html.indexOf('<!-- Footer waitlist -->'));
  const unqualifiedProductPayload = /JSON\.stringify\(\{\s*email,\s*source:\s*(['"])Product\1\s*,?\s*\}\)/;

  assert.match(script, /JSON\.stringify\(\{\s*email,\s*source:\s*['"]Product Preview['"]\s*\}\)/);
  assert.match(footerWaitlist, /JSON\.stringify\(\{\s*email,\s*source:\s*['"]Product Footer['"]\s*\}\)/);
  assert.doesNotMatch(script, unqualifiedProductPayload);
  assert.doesNotMatch(footerWaitlist, unqualifiedProductPayload);
});

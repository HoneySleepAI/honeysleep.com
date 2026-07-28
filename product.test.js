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
const remoteScriptSources = (markup) => [...markup.matchAll(/<script\b[^>]*\bsrc=(["'])(.*?)\1/gi)]
  .map(([, , source]) => source)
  .filter((source) => /^(?:https?:)?\/\//i.test(source));

test('product page loads dedicated product assets', () => {
  assert.match(html, /<body class="product-page">/);
  assert.match(html, /href="\.\/product\.css"/);
  assert.match(html, /src="\.\/product\.js"/);
  assert.ok(css.length > 1000, 'product.css should contain the product visual system');
  assert.ok(script.length > 300, 'product.js should contain product interactions');
});

test('cinematic scroll uses an exact local GSAP dependency', () => {
  assert.equal(packageJson.dependencies?.gsap, '3.15.0');
  assert.deepEqual(remoteScriptSources(html), []);
  assert.deepEqual(
    remoteScriptSources('<script src="//unpkg.com/gsap@3.15.0/dist/gsap.min.js"></script>'),
    ['//unpkg.com/gsap@3.15.0/dist/gsap.min.js']
  );
  assert.deepEqual(
    remoteScriptSources('<script src="https://cdn.example.com/vendor/runtime.js"></script>'),
    ['https://cdn.example.com/vendor/runtime.js']
  );
});

test('hero leads with compatibility and a local waitlist action', () => {
  assert.match(html, /Sleep climate that learns both sides\./);
  assert.match(html, /href="#product-waitlist"/);
  assert.match(html, /Queen and King/);
  assert.match(html, /8–16 in mattresses/);
  assert.doesNotMatch(html, /fits any mattress/i);
  assert.doesNotMatch(html, /No data leaving your bedroom/i);
  assert.doesNotMatch(html, /processor\. All sewn into a cover/i);
});

test('system section explains exactly three physical parts', () => {
  assert.match(html, /class="product-system"/);
  assert.doesNotMatch(html, /class="product-explorer__panel"/);
  assert.match(explorerScript, /Adaptive dual-zone climate/);
  assert.match(explorerScript, /Quiet, accessory-ready hub/);
  assert.match(explorerScript, /Personalized sleep companion/);
});

test('all six product feature chapters remain', () => {
  assert.equal((html.match(/class="product-feature(?:\s|\")/g) || []).length, 6);
  for (const chapter of ['01 / 06', '02 / 06', '03 / 06', '04 / 06', '05 / 06', '06 / 06']) {
    assert.match(html, new RegExp(chapter.replace('/', '\\/')));
  }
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
  assert.match(solo, /01 \/ 06/);
  assert.doesNotMatch(solo, /02 \/ 06|03 \/ 06/);
  assert.deepEqual(
    [...sequence.matchAll(/0([3-6]) \/ 06/g)].map((match) => match[1]),
    ['3', '4', '5', '6']
  );
  assert.doesNotMatch(sequence, /02 \/ 06|class="product-details"/);
  assert.equal((html.match(/data-cinematic-stage/g) || []).length, 2);
});

test('interactive system explorer uses the supplied local product renders', () => {
  assert.equal(packageJson.dependencies?.three, undefined);
  assert.match(html, /data-product-explorer/);
  assert.match(html, /src="\.\/product-explorer\.js"/);
  assert.match(html, /src="\.\/images\/product-angle-perspective\.png"/);
  assert.doesNotMatch(html, /product-explorer__canvas/);
  assert.equal((html.match(/data-explorer-part=/g) || []).length, 0);
  assert.equal((html.match(/data-explorer-hotspot=/g) || []).length, 6);
  assert.equal((html.match(/data-explorer-view=/g) || []).length, 0);
  assert.match(explorerScript, /companion: 'perspective'/);
  assert.match(explorerScript, /climate: 'top'/);
  assert.match(explorerScript, /wake: 'top'/);
  assert.match(explorerScript, /textile: 'front'/);
  assert.match(explorerScript, /hygiene: 'front'/);
  assert.match(explorerScript, /hub: 'perspective'/);
  assert.match(explorerScript, /Gentle wake and sleep audio/);
  assert.match(explorerScript, /Washable, skin-soft cover/);
  assert.match(explorerScript, /Hygiene and water care/);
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

  const byIndex = new Map(features.map((feature) => {
    const index = feature.content.match(/\b(0[1-6] \/ 06)\b/)?.[1];
    assert.ok(index, 'each product feature should include an index from 01 / 06 to 06 / 06');
    return [index, feature];
  }));
  const modifiers = (feature) => feature.classes.filter((className) => className.startsWith('product-feature--'));

  assert.equal(byIndex.size, 6);
  assert.deepEqual(modifiers(byIndex.get('01 / 06')), ['product-feature--cinematic']);
  assert.deepEqual(modifiers(byIndex.get('02 / 06')), ['product-feature--reverse']);
  assert.deepEqual(modifiers(byIndex.get('03 / 06')), ['product-feature--cinematic', 'product-feature--cinematic-right']);
  assert.deepEqual(modifiers(byIndex.get('04 / 06')), ['product-feature--cinematic']);
  assert.deepEqual(modifiers(byIndex.get('05 / 06')), ['product-feature--cinematic', 'product-feature--cinematic-right', 'product-feature--companion']);
  assert.deepEqual(modifiers(byIndex.get('06 / 06')), ['product-feature--cinematic', 'product-feature--mite']);
  assert.match(byIndex.get('01 / 06').content, /Two sides\. Two climates\./);
  assert.match(byIndex.get('03 / 06').content, /30 dB at 1 metre/);
  assert.match(byIndex.get('04 / 06').content, /Sound lives in the cover\./);
  assert.match(byIndex.get('05 / 06').content, /Your personalized sleep companion\./);
  assert.match(byIndex.get('06 / 06').content, /97% mite removal · Scheduled heat cycle/);
  assert.match(byIndex.get('06 / 06').content, /A scheduled heat cycle removes bed mites from the cover automatically\./);
  assert.doesNotMatch(byIndex.get('06 / 06').content, /product-feature__proof/);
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

  const body = ruleBody('.product-feature--cinematic .product-feature__copy > p:not(.product-feature__index, .product-feature__proof)');
  assert.match(body, /max-width:\s*48ch;/);
  assert.match(body, /font-size:\s*clamp\(0\.98rem,\s*1vw,\s*1\.08rem\);/);

  const labels = ruleBody(`.product-feature--cinematic .product-feature__index,
.product-feature--cinematic .product-feature__proof`);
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

test('cinematic chapters use contained sticky stages over progressive runways', () => {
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

  const enhancedScene = ruleBody('.product-page.has-cinematic-scroll .product-feature--cinematic');
  assert.match(enhancedScene, /min-height:\s*150dvh;/);
  assert.match(enhancedScene, /overflow:\s*visible;/);
  assert.doesNotMatch(enhancedScene, /overflow:\s*clip;/);

  const enhancedStage = ruleBody('.product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner');
  assert.match(enhancedStage, /position:\s*sticky;/);
  assert.match(enhancedStage, /top:\s*0;/);
  assert.match(enhancedStage, /width:\s*100%;/);
  assert.match(enhancedStage, /height:\s*100dvh;/);
  assert.match(enhancedStage, /min-height:\s*100dvh;/);
  assert.match(enhancedStage, /pointer-events:\s*none;/);
  assert.doesNotMatch(enhancedStage, /position:\s*fixed;/);
  assert.doesNotMatch(enhancedStage, /inset:\s*0;/);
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

test('cinematic sticky stages feather their shared edges', () => {
  const sharedEdges = css.match(
    /\.product-page\.has-cinematic-scroll \.product-feature--cinematic \.product-feature__inner::before,\s*\.product-page\.has-cinematic-scroll \.product-feature--cinematic \.product-feature__inner::after\s*\{([^}]*)\}/
  );
  const topEdge = css.match(
    /\.product-page\.has-cinematic-scroll \.product-feature--cinematic \.product-feature__inner::before\s*\{([^}]*)\}/
  );
  const bottomEdge = css.match(
    /(?:^|\})\s*\.product-page\.has-cinematic-scroll \.product-feature--cinematic \.product-feature__inner::after\s*\{([^}]*)\}/
  );
  const enhancedMotion = css.match(
    /\.product-page\.has-cinematic-scroll \.product-feature--cinematic \.product-feature__media,\s*\.product-page\.has-cinematic-scroll \.product-feature--cinematic \.product-feature__media img,\s*\.product-page\.has-cinematic-scroll \.product-feature--cinematic \.product-feature__copy,\s*\.product-page\.has-cinematic-scroll \.product-feature--cinematic \.product-media-note\s*\{([^}]*)\}/
  );

  assert.ok(sharedEdges, 'missing shared cinematic edge fade layers');
  assert.match(sharedEdges[1], /position:\s*absolute;/);
  assert.match(sharedEdges[1], /inset-inline:\s*0;/);
  assert.match(sharedEdges[1], /height:\s*clamp\(120px,\s*20dvh,\s*220px\);/);
  assert.match(sharedEdges[1], /z-index:\s*1;/);
  assert.match(sharedEdges[1], /pointer-events:\s*none;/);
  assert.ok(topEdge, 'missing top cinematic edge fade');
  assert.match(topEdge[1], /top:\s*0;/);
  assert.match(topEdge[1], /linear-gradient\(\s*180deg,\s*var\(--product-bg\)\s*0%/);
  assert.ok(bottomEdge, 'missing bottom cinematic edge fade');
  assert.match(bottomEdge[1], /bottom:\s*0;/);
  assert.match(bottomEdge[1], /linear-gradient\(\s*0deg,\s*var\(--product-bg\)\s*0%/);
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

  const enhancedCinematic = ruleBody(mobileCss, '.product-page.has-cinematic-scroll .product-feature--cinematic');
  assert.match(enhancedCinematic, /min-height:\s*135svh;/);

  const enhancedInner = ruleBody(mobileCss, '.product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner');
  assert.match(enhancedInner, /height:\s*100svh;/);
  assert.match(enhancedInner, /min-height:\s*100svh;/);

  const supportsStart = mobileCss.indexOf('@supports (height: 100dvh)');
  assert.notEqual(supportsStart, -1, 'missing mobile 100dvh support query');
  const supportsCss = mobileCss.slice(supportsStart);
  const supportedCinematic = ruleBody(supportsCss, '.product-feature--cinematic');
  assert.match(supportedCinematic, /min-height:\s*100dvh;/);
  const supportedEnhancedInner = ruleBody(supportsCss, '.product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner');
  assert.match(supportedEnhancedInner, /height:\s*100dvh;/);
  assert.match(supportedEnhancedInner, /min-height:\s*100dvh;/);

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

  const reducedCinematic = ruleBody(reducedCss, '.product-page.has-cinematic-scroll .product-feature--cinematic');
  assert.match(reducedCinematic, /min-height:\s*100dvh;/);

  const reducedInner = ruleBody(reducedCss, '.product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner');
  assert.match(reducedInner, /position:\s*relative;/);
  assert.match(reducedInner, /inset:\s*auto;/);
  assert.match(reducedInner, /height:\s*auto;/);
  assert.match(reducedInner, /min-height:\s*inherit;/);
  assert.match(reducedInner, /pointer-events:\s*auto;/);

  const reducedImage = ruleBody(reducedCss, '.product-feature--cinematic .product-feature__media img');
  assert.match(reducedImage, /transform:\s*none\s*!important;/);
  assert.doesNotMatch(reducedCss, /\.product-feature__media\.is-visible img/);
});

test('setup and proof sections use open editorial structures', () => {
  assert.equal((html.match(/class="product-setup__step"/g) || []).length, 3);
  assert.match(html, /class="product-proof"/);
  assert.match(html, /The proof is in the architecture\./);
  assert.match(html, /Mattress depth/);
  assert.match(html, /Default data location/);
  assert.match(html, /Often included with service/);
  assert.match(html, /Cloud features need a connection/);
  assert.match(html, /Typically remote/);
  assert.doesNotMatch(html, /<td>Required<\/td>/);
  assert.doesNotMatch(html, /<td>No<\/td>/);
  assert.doesNotMatch(html, /You control everything/);
  assert.doesNotMatch(html, />Instant</);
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

test('cinematic scenes use reversible local ScrollTrigger timelines', () => {
  const controllerStart = script.indexOf('const setupCinematicScroll = async () => {');
  const controllerEnd = script.indexOf("const form = document.getElementById('product-waitlist-form');");
  assert.notEqual(controllerStart, -1, 'missing cinematic scroll controller');
  assert.ok(controllerEnd > controllerStart, 'cinematic controller should precede waitlist setup');
  const controller = script.slice(controllerStart, controllerEnd);
  const sceneLoop = controller.match(/^(\s*)sceneTargets\.forEach\(\(\{ scene, media, image, copy, note \}, index\) => \{[\s\S]*?^\1\}\);/m)?.[0] || '';
  const timelineChain = sceneLoop.match(/timeline\s*\.[\s\S]*?;/)?.[0] || '';

  assert.match(script, /import\(['"]\.\/node_modules\/gsap\/index\.js['"]\)/);
  assert.match(script, /import\(['"]\.\/node_modules\/gsap\/ScrollTrigger\.js['"]\)/);
  assert.match(script, /gsap\.registerPlugin\(ScrollTrigger\)/);
  assert.match(script, /classList\.add\('has-cinematic-scroll'\)/);
  assert.match(script, /querySelectorAll\('\.product-feature--cinematic'\)/);
  assert.match(script, /start:\s*'top bottom'/);
  assert.match(script, /end:\s*'bottom top'/);
  assert.match(script, /scrub:\s*0\.35/);
  assert.doesNotMatch(script, /scrub:\s*true/);
  assert.match(script, /invalidateOnRefresh:\s*true/);
  assert.match(script, /autoAlpha:\s*0/);
  assert.match(script, /scale:\s*1\.025/);
  assert.match(script, /y:\s*24/);
  assert.match(script, /duration:\s*0\.18/);
  assert.match(script, /duration:\s*0\.60/);
  assert.match(script, /duration:\s*0\.22/);
  assert.equal((controller.match(/gsap\.timeline\(/g) || []).length, 1);
  assert.equal((sceneLoop.match(/gsap\.timeline\(/g) || []).length, 1);
  assert.doesNotMatch(sceneLoop, /if \(!media \|\| !image \|\| !copy\) return;/);
  assert.doesNotMatch(sceneLoop, /followsCinematicScene|sceneStart/);
  assert.match(sceneLoop, /const copyEntryPosition = 0\.04;/);
  assert.match(sceneLoop, /const copyHoldPosition = 0\.18;/);
  assert.match(sceneLoop, /const copyHoldDuration = 0\.60;/);
  assert.equal(
    timelineChain.replace(/\s+/g, ''),
    [
      'timeline',
      ".fromTo(media,{autoAlpha:0},{autoAlpha:1,duration:0.18,ease:'none'},0)",
      ".fromTo(image,{scale:1.025},{scale:1,duration:0.18,ease:'none'},0)",
      ".fromTo(copy,{autoAlpha:0,y:24},{autoAlpha:1,y:0,duration:0.14,ease:'none'},copyEntryPosition)",
      ".fromTo(note,{autoAlpha:0},{autoAlpha:1,duration:0.14,ease:'none'},copyEntryPosition)",
      ".to(copy,{autoAlpha:1,y:0,duration:copyHoldDuration,ease:'none'},copyHoldPosition)",
      ".to(note,{autoAlpha:1,duration:copyHoldDuration,ease:'none'},copyHoldPosition)",
      ".to(media,{autoAlpha:1,duration:0.60,ease:'none'},0.18)",
      ".to(image,{scale:1,duration:0.60,ease:'none'},0.18)",
      ".to(copy,{autoAlpha:0,y:-16,duration:0.22,ease:'none'},0.78)",
      ".to(note,{autoAlpha:0,duration:0.22,ease:'none'},0.78)",
      ".to(media,{autoAlpha:0,duration:0.22,ease:'none'},0.78)",
      ".to(image,{scale:1.005,duration:0.22,ease:'none'},0.78);"
    ].join('')
  );
  assert.doesNotMatch(script, /addEventListener\(['"]scroll['"]/);
  assert.doesNotMatch(script, /requestAnimationFrame/);
});

test('cinematic targets are validated before enhancement activation', () => {
  const controllerStart = script.indexOf('const setupCinematicScroll = async () => {');
  const controllerEnd = script.indexOf("const form = document.getElementById('product-waitlist-form');");
  const controller = script.slice(controllerStart, controllerEnd);
  const validationIndex = controller.indexOf('const sceneTargets = scenes.map((scene) => {');
  const completenessIndex = controller.indexOf('if (sceneTargets.some');
  const importIndex = controller.indexOf("import('./node_modules/gsap/index.js')");
  const activationIndex = controller.indexOf("page.classList.add('has-cinematic-scroll')");

  assert.match(
    controller,
    /const sceneTargets = scenes\.map\(\(scene\) => \{\s*const media = scene\.querySelector\('\.product-feature__media'\);\s*const image = media\?\.querySelector\('img'\);\s*const copy = scene\.querySelector\('\.product-feature__copy'\);\s*const note = scene\.querySelector\('\.product-media-note'\);\s*return \{ scene, media, image, copy, note \};\s*\}\);/
  );
  assert.match(
    controller,
    /if \(sceneTargets\.some\(\(\{ media, image, copy, note \}\) => !media \|\| !image \|\| !copy \|\| !note\)\) return;/
  );
  assert.ok(validationIndex > -1 && validationIndex < importIndex);
  assert.ok(completenessIndex > validationIndex && completenessIndex < importIndex);
  assert.ok(completenessIndex < activationIndex);
  assert.match(
    controller,
    /sceneTargets\.forEach\(\(\{ scene, media, image, copy, note \}, index\) => \{/
  );
});

test('cinematic rendering notes follow the copy visibility window', () => {
  const controllerStart = script.indexOf('const setupCinematicScroll = async () => {');
  const controllerEnd = script.indexOf("const form = document.getElementById('product-waitlist-form');");
  const controller = script.slice(controllerStart, controllerEnd).replace(/\s+/g, '');

  assert.match(controller, /\.fromTo\(note,\{autoAlpha:0\},\{autoAlpha:1,duration:0\.14,ease:'none'\},copyEntryPosition\)/);
  assert.match(controller, /\.to\(note,\{autoAlpha:1,duration:copyHoldDuration,ease:'none'\},copyHoldPosition\)/);
  assert.match(controller, /\.to\(note,\{autoAlpha:0,duration:0\.22,ease:'none'\},0\.78\)/);
});

test('cinematic timelines cover each contained sticky runway', () => {
  const controllerStart = script.indexOf('const setupCinematicScroll = async () => {');
  const controllerEnd = script.indexOf("const form = document.getElementById('product-waitlist-form');");
  const controller = script.slice(controllerStart, controllerEnd);

  assert.match(controller, /start:\s*'top bottom'/);
  assert.match(controller, /end:\s*'bottom top'/);
  assert.doesNotMatch(controller, /end:\s*'bottom bottom'/);
});

test('cinematic scenes are excluded from one-shot reveals and reduced motion', () => {
  assert.match(script, /!item\.closest\('\.product-feature--cinematic'\)/);
  assert.match(script, /if \(reducedMotion \|\| !page \|\| !scenes\.length\) return;/);
  assert.match(script, /classList\.remove\('has-cinematic-scroll'\)/);
  assert.match(script, /Cinematic scroll enhancement unavailable\./);
});

test('cinematic setup reverts partial state when initialization fails', () => {
  const cleanupStart = script.indexOf('const cleanupCinematicScroll = () => {');
  const setupStart = script.indexOf('const setupCinematicScroll = async () => {');
  const setupEnd = script.indexOf('void setupCinematicScroll();');
  assert.notEqual(cleanupStart, -1, 'missing shared cinematic cleanup');
  assert.ok(setupStart > cleanupStart, 'cleanup must be available before setup starts');
  assert.ok(setupEnd > setupStart, 'missing initial cinematic setup call');

  const cleanup = script.slice(cleanupStart, setupStart);
  const setup = script.slice(setupStart, setupEnd);
  const catchBlock = setup.match(/catch \(error\) \{([\s\S]*?)\n\s*\} finally \{/)?.[1] || '';

  assert.match(script, /let cinematicContext = null;/);
  assert.match(cleanup, /cinematicContext\.revert\(\);/);
  assert.match(cleanup, /cinematicContext = null;/);
  assert.match(cleanup, /classList\.remove\('has-cinematic-scroll'\)/);
  assert.match(setup, /cinematicContext = gsap\.context\(\(\) => \{\}, page\);/);
  assert.match(setup, /cinematicContext\.add\(\(\) => \{/);
  assert.match(catchBlock, /cleanupCinematicScroll\(\);/);
  assert.match(catchBlock, /Cinematic scroll enhancement unavailable\./);
});

test('cinematic lifecycle restores bfcache pages without duplicate setup', () => {
  const lifecycleStart = script.indexOf("window.addEventListener('pagehide'");
  const waitlistStart = script.indexOf("const form = document.getElementById('product-waitlist-form');");
  const lifecycleEnd = script.lastIndexOf('void setupCinematicScroll();', waitlistStart);
  assert.notEqual(lifecycleStart, -1, 'missing cinematic pagehide lifecycle');
  assert.ok(lifecycleEnd > lifecycleStart, 'lifecycle handlers should precede initial setup');
  const lifecycle = script.slice(lifecycleStart, lifecycleEnd);

  assert.match(script, /let cinematicSetupPromise = null;/);
  assert.match(script, /let cinematicPageActive = true;/);
  assert.match(script, /if \(cinematicContext\) return;/);
  assert.match(script, /if \(cinematicSetupPromise\) return cinematicSetupPromise;/);
  assert.match(script, /if \(!cinematicPageActive\) return;/);
  assert.match(lifecycle, /window\.addEventListener\('pagehide', \(\) => \{\s*cinematicPageActive = false;\s*cleanupCinematicScroll\(\);\s*\}\);/);
  assert.match(lifecycle, /window\.addEventListener\('pageshow', \(event\) => \{\s*cinematicPageActive = true;\s*if \(event\.persisted\) void setupCinematicScroll\(\);\s*\}\);/);
  assert.equal((script.match(/addEventListener\('pagehide'/g) || []).length, 1);
  assert.equal((script.match(/addEventListener\('pageshow'/g) || []).length, 1);
  assert.doesNotMatch(lifecycle, /once:\s*true/);
});

test('product script preserves reveal and waitlist behavior', () => {
  assert.match(script, /IntersectionObserver/);
  assert.match(script, /prefers-reduced-motion/);
  assert.match(script, /\/api\/waitlist/);
  assert.match(script, /source:\s*['"]Product['"]/);
  assert.match(script, /Please enter a valid email address\./);
  assert.match(script, /We couldn't add you right now\. Please try again\./);
});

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

test('seven feature groups stay readable in semantic order', () => {
  const expected = [
    ['climate', 'Dual-side climate'],
    ['local', 'Local intelligence and privacy'],
    ['quiet', 'Quiet hub operation'],
    ['sound', 'Integrated sound'],
    ['companion', 'Sleep companion and bedside controls'],
    ['hygiene', 'Scheduled hygiene cycle'],
    ['comfort', 'Comfort, wake, care, and system details'],
  ];
  const featureStart = indexOfOrFail(html, 'id="product-features"');
  const featureEnd = indexOfOrFail(html, 'id="product-hub"', featureStart);
  const featureSection = html.slice(featureStart, featureEnd);
  const groups = [...featureSection.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
    .map(([, attributes, content]) => {
      const classes = attributes.match(/\bclass="([^"]+)"/)?.[1].split(/\s+/) || [];
      const id = attributes.match(/\bid="feature-([^"]+)"/)?.[1];
      const dataValue = attributes.match(/\bdata-product-feature="([^"]+)"/)?.[1];
      const heading = content.match(/<h3>([^<]+)<\/h3>/)?.[1];
      return { classes, id, dataValue, heading };
    })
    .filter(({ classes }) => classes.includes('product-feature-evaluator__panel'));

  assert.deepEqual(groups.map(({ id, heading }) => [id, heading]), expected);
  assert.deepEqual(groups.map(({ dataValue }) => dataValue), expected.map(([id]) => id));
  assert.equal((html.match(/data-product-feature=/g) || []).length, 7);
  assert.doesNotMatch(html, /data-cinematic|product-cinematic|product-feature--cinematic/);

  assert.match(html, /<section class="product-feature-evaluator" id="product-features"/);
  assert.match(featureSection, /<header class="product-section-heading product-feature-evaluator__heading" data-reveal>/);
  assert.match(featureSection, /<p class="product-kicker">Complete feature index<\/p>/);
  assert.match(featureSection, /<h2 id="product-features-heading">Every function, explained the same way\.<\/h2>/);
  assert.match(featureSection, /See what each function does, how it works, and what makes it different from a single-purpose sleep product\./);
  const index = featureSection.match(/<nav class="product-feature-index"[\s\S]*?<\/nav>/)?.[0] || '';
  const links = [...index.matchAll(/<a\s+([^>]*)><span>(\d{2})<\/span>([^<]+)<\/a>/g)]
    .map(([, attributes, number, label]) => [attributes.match(/href="([^"]+)"/)?.[1], number, label]);
  assert.deepEqual(links, [
    ['#feature-climate', '01', 'Dual-side climate'],
    ['#feature-local', '02', 'Local intelligence'],
    ['#feature-quiet', '03', 'Quiet hub'],
    ['#feature-sound', '04', 'Integrated sound'],
    ['#feature-companion', '05', 'Sleep companion'],
    ['#feature-hygiene', '06', 'Hygiene cycle'],
    ['#feature-comfort', '07', 'Comfort and care'],
  ]);
  assert.match(index, /href="#feature-climate"\s+aria-current="location"><span>01<\/span>Dual-side climate<\/a>/);
  assert.match(featureSection, /class="product-feature-evaluator__layout"/);
  assert.match(featureSection, /class="product-feature-evaluator__panels"/);
});

test('primary feature panels use one evidence schema', () => {
  const markers = [
    '01 / Climate',
    '02 / Local processing',
    '03 / Quiet operation',
    '04 / Sound',
    '05 / Companion',
    '06 / Hygiene',
    '07 / Daily use',
  ];
  const expected = [
    {
      id: 'climate',
      intro: 'Each sleeper can use a different temperature profile while HoneySleep adjusts both sides independently through the night.',
      evidence: [
        'Keeps each side at its own temperature.',
        'The cover and hub manage two independent circulation zones.',
        'It can respond beyond one fixed bedtime setting without replacing the mattress.',
      ],
      specs: ['59&deg;F&ndash;110&deg;F system range', 'Independent overnight profiles', 'US Queen, King, and California King'],
    },
    {
      id: 'local',
      intro: 'Core sleep processing runs on the bedside hub instead of depending on a remote service.',
      evidence: [
        'Keeps core sleep history and adjustments on device by default.',
        'The hub processes movement and sleep-pattern inputs locally.',
        'Core adjustments continue offline and do not require a monthly plan.',
      ],
      specs: ['On device by default', 'Core adjustments work offline', 'No subscription for core use'],
    },
    {
      id: 'quiet',
      intro: 'The hub combines processing and climate hardware beside the bed while targeting quiet bedroom operation.',
      evidence: [
        'Runs the climate and processing system through the night.',
        'Four fans manage airflow around the processor and climate hardware.',
        'The system is designed for continuous bedroom use rather than daytime computing.',
      ],
      specs: ['30 dB design target at 1 metre', 'Four-fan airflow', 'Bedside enclosure'],
    },
    {
      id: 'sound',
      intro: 'White noise, rain, music, and sleep audio play through the cover.',
      evidence: [
        'Brings sleep sound across the bed without earbuds.',
        'Audio hardware is integrated into the cover and controlled from the companion.',
        'It removes a separate wearable, loose speaker, and charging routine.',
      ],
      specs: ['White noise and soundscapes', 'Music playback', 'No wearable required'],
    },
    {
      id: 'companion',
      intro: 'Review sleep insights and control the night without reaching for a phone.',
      evidence: [
        'Controls temperature, alarms, music, and the night light from the bedside.',
        'The companion connects to the local hub and presents nightly trends and controls.',
        'It keeps core nighttime actions in one dedicated bedside interface.',
      ],
      specs: ['Sleep insights', 'Dual-zone control', 'Alarms, music, and night light'],
    },
    {
      id: 'hygiene',
      intro: 'A scheduled heat cycle supports cover hygiene without chemical sprays or a separate treatment before bed.',
      evidence: [
        'Runs a controlled mite-removal cycle on a schedule.',
        'The system applies a managed heat cycle through the cover.',
        'Hygiene support is built into the product rather than added as a manual chemical treatment.',
      ],
      specs: ['97% mite-removal claim', 'Scheduled heat cycle', 'No chemical spray'],
    },
  ];
  const featureStart = indexOfOrFail(html, 'id="product-features"');
  const featureEnd = indexOfOrFail(html, 'id="product-hub"', featureStart);
  const featureSection = html.slice(featureStart, featureEnd);
  const features = [...featureSection.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)]
    .filter(([, attributes]) => {
      const classes = attributes.match(/\bclass="([^"]+)"/)?.[1].split(/\s+/) || [];
      return classes.includes('product-feature-evaluator__panel');
    })
    .map(([feature]) => feature);

  assert.equal(features.length, 7);
  for (const [position, feature] of features.entries()) {
    assert.match(feature, new RegExp(`<p class="product-feature-evaluator__marker">${markers[position]}<\\/p>`));
    assert.doesNotMatch(feature, /product-feature-evaluator__(?:number|label)/);
  }
  for (const [position, feature] of features.slice(0, 6).entries()) {
    assert.match(feature, /<figure class="product-feature-evaluator__media"[^>]*>/);
    assert.match(feature, /<div class="product-feature-evaluator__content" data-reveal>/);
    assert.match(feature, new RegExp(`<p class="product-feature-evaluator__intro">${expected[position].intro.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}<\\/p>`));
    assert.match(feature, /<dl class="product-feature-evaluator__evidence">/);
    assert.match(feature, /<dt>What it does<\/dt>/);
    assert.match(feature, /<dt>How it works<\/dt>/);
    assert.match(feature, /<dt>Why it differs<\/dt>/);
    assert.match(feature, /class="product-feature-evaluator__specs"/);
    assert.deepEqual([...feature.matchAll(/<dd>([^<]+)<\/dd>/g)].map(([, value]) => value), expected[position].evidence);
    assert.deepEqual([...feature.matchAll(/<li>([^<]+)<\/li>/g)].map(([, value]) => value), expected[position].specs);
  }

  const details = features[6];
  assert.match(details, /class="product-feature-evaluator__panel product-feature-evaluator__panel--details"/);
  assert.match(details, /The smaller functions that determine how HoneySleep feels to own every night\./);
  assert.match(details, /class="product-detail-index"/);
  assert.deepEqual(
    [...details.matchAll(/<dt>([^<]+)<\/dt>\s*<dd>([^<]+)<\/dd>/g)]
      .map(([, term, description]) => [term, description]),
    [
      ['Gentle vibration wake', 'A quiet bedside cue for the start of the morning.'],
      ['Bedside controls', 'Make warmer or cooler adjustments without reaching for a phone.'],
      ['Skin-soft cover', 'A smooth, breathable surface selected for nightly contact.'],
      ['Easy to wash', 'Detach the electronics before machine washing the cover.'],
      ['Water-care alerts', 'Maintenance guidance when the circulation system needs attention.'],
      ['Silver-ion water care', 'Supports a cleaner internal water path between care cycles.'],
      ['Accessory-ready system', 'Reserved support for future pillow and blanket accessories.'],
      ['Built-in soundscapes', 'White noise, rain, and sleep audio arrive through the cover.'],
    ]
  );
});

test('feature media is local and remote placeholder photography is gone', () => {
  const expectedImages = ['prod_dualtemp.png', 'hub-rendering.png', '30dB.png', 'feature-sound.jpg', 'bedside-screen.png', 'mite-free-v2.png', 'product-angle-top.png'];
  const featureStart = indexOfOrFail(html, 'id="product-features"');
  const featureEnd = indexOfOrFail(html, 'id="product-hub"', featureStart);
  const featureSection = html.slice(featureStart, featureEnd);
  assert.deepEqual([...featureSection.matchAll(/<img\s[\s\S]*?src="\.\/images\/([^"]+)"[\s\S]*?\/?>/g)].map(([, image]) => image), expectedImages);
  for (const image of expectedImages) {
    assert.ok(fs.existsSync(path.join(root, 'images', image)), `missing local feature image: ${image}`);
  }
  assert.equal((featureSection.match(/loading="lazy"/g) || []).length, 7);
  assert.equal((featureSection.match(/decoding="async"/g) || []).length, 7);
  assert.doesNotMatch(featureSection, /alt=""|width="0"|height="0"/);
  assert.match(featureSection, /src="\.\/images\/product-angle-top\.png"[\s\S]*?width="1672"[\s\S]*?height="941"[\s\S]*?alt="Top view of the HoneySleep cover, hub, and bedside companion"/);
  assert.doesNotMatch(html, /picsum\.photos/);
  assert.doesNotMatch(html, /under development|PLANNED/i);
});

test('hub comparison reserves two equal evidence slots without invented values', () => {
  const hubStart = indexOfOrFail(html, '<section class="product-hub-compare"');
  const hub = html.slice(hubStart, indexOfOrFail(html, 'id="product-compatibility"', hubStart));
  assert.match(hub, /<section class="product-hub-compare" id="product-hub"/);
  assert.match(hub, /<header class="product-section-heading product-hub-compare__heading" data-reveal>/);
  assert.match(hub, /<p class="product-kicker">Hardware comparison<\/p>/);
  assert.match(hub, /<h2 id="product-hub-heading">See the difference inside the hub\.<\/h2>/);
  assert.match(hub, /The two chip-panel references will use the same scale and crop so the hardware can be compared directly\./);
  assert.match(hub, /<div class="product-hub-compare__images" data-reveal>/);
  assert.equal((hub.match(/data-hub-image-slot=/g) || []).length, 2);
  assert.match(hub, /<figure class="product-hub-compare__slot" data-hub-image-slot="ordinary">\s*<div role="img" aria-label="Reserved image area for an ordinary hub chip panel"><\/div>\s*<figcaption>Ordinary hub chip panel<\/figcaption>/);
  assert.match(hub, /<figure class="product-hub-compare__slot" data-hub-image-slot="honeysleep">\s*<div role="img" aria-label="Reserved image area for the HoneySleep hub chip panel"><\/div>\s*<figcaption>HoneySleep hub chip panel<\/figcaption>/);
  assert.equal((hub.match(/data-hub-comparison-row=/g) || []).length, 4);
  assert.equal((hub.match(/Confirmed hardware detail will accompany the supplied reference images\./g) || []).length, 4);
  assert.deepEqual(
    [...hub.matchAll(/data-hub-comparison-row="([^"]+)"[\s\S]*?<dt>([^<]+)<\/dt>\s*<dd>([^<]+)<\/dd>/g)]
      .map(([, key, label, value]) => [key, label, value]),
    [
      ['processing', 'Processing architecture', 'Confirmed hardware detail will accompany the supplied reference images.'],
      ['thermal', 'Thermal management', 'Confirmed hardware detail will accompany the supplied reference images.'],
      ['connectivity', 'Connectivity', 'Confirmed hardware detail will accompany the supplied reference images.'],
      ['expansion', 'Expansion support', 'Confirmed hardware detail will accompany the supplied reference images.'],
    ]
  );
  assert.doesNotMatch(hub, /faster|more powerful|superior|\b\d+\s*(?:GHz|GB|TOPS)\b/i);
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

test('product evaluator uses stable grids and sticky local navigation', () => {
  assert.match(css, /\.product-local-nav\s*\{[^}]*position:\s*sticky;/s);
  assert.match(css, /\.product-local-nav\s*\{[^}]*top:\s*var\(--product-ribbon-height,\s*66px\);/s);
  assert.match(css, /\.product-evaluator__heading\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1\.15fr\) minmax\(18rem,\s*0\.85fr\);/s);
  assert.match(css, /\.product-evaluator__proof\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\);/s);
});

test('feature index is sticky but releases before the hub section', () => {
  assert.match(css, /\.product-feature-index\s*\{[^}]*position:\s*sticky;/s);
  assert.doesNotMatch(css, /\.product-feature-index\s*\{[^}]*position:\s*fixed;/s);
  assert.match(css, /\.product-feature-evaluator__layout\s*\{[^}]*grid-template-columns:\s*minmax\(11rem,\s*0\.26fr\) minmax\(0,\s*0\.74fr\);/s);
});

test('hub media and form controls have stable responsive dimensions', () => {
  assert.match(css, /\.product-hub-compare__images\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/s);
  assert.match(css, /\.product-hub-compare__slot > div\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*10;/s);
  assert.match(css, /\.product-waitlist fieldset\s*\{[^}]*min-width:\s*0;/s);
  assert.match(css, /@media \(max-width:\s*720px\)[\s\S]*\.product-mobile-cta\s*\{[^}]*display:\s*flex;/s);
});

test('mobile comparison does not require page-level horizontal scrolling', () => {
  assert.match(css, /@media \(max-width:\s*720px\)[\s\S]*\.product-category-table[\s\S]*display:\s*block;/s);
  assert.match(css, /@media \(max-width:\s*720px\)[\s\S]*\.product-category-table tr[\s\S]*grid-template-columns:\s*minmax\(0,\s*1fr\);/s);

  const comparisonStart = indexOfOrFail(html, 'id="product-comparison"');
  const comparisonEnd = indexOfOrFail(html, 'id="product-features"', comparisonStart);
  const comparison = html.slice(comparisonStart, comparisonEnd);
  const categoryLabels = [...comparison.matchAll(/<td\s+data-category="([^"]+)">/g)]
    .map(([, category]) => category);

  assert.equal(categoryLabels.length, 36);
  assert.deepEqual([...new Set(categoryLabels)], [
    'Typical cooling pad',
    'Typical smart mattress',
    'Typical sleep tracker',
    'HoneySleep',
  ]);
});

test('cinematic styling and decorative radial orbs are removed', () => {
  assert.doesNotMatch(css, /product-cinematic|has-cinematic-scroll/);
  assert.doesNotMatch(css, /\.product-page::before\s*\{[^}]*radial-gradient/s);
  assert.doesNotMatch(css, /\.product-explorer__panel > h3\s*\{[^}]*font-size:\s*clamp/s);
  assert.match(css, /\.product-explorer__panel > h3\s*\{[^}]*font-size:\s*2\.35rem;/s);
  assert.match(css, /@media \(max-width:\s*960px\)[\s\S]*\.product-explorer__panel > h3\s*\{[^}]*font-size:\s*1\.55rem;/s);
});

test('explorer keeps compact controls at phone breakpoint and fixed heading sizing', () => {
  const media960Start = indexOfOrFail(css, '@media (max-width: 960px)');
  const media720Start = indexOfOrFail(css, '@media (max-width: 720px)', media960Start);
  const media480Start = indexOfOrFail(css, '@media (max-width: 480px)', media720Start);
  const media420Start = indexOfOrFail(css, '@media (max-width: 420px)', media480Start);
  const media960 = css.slice(media960Start, media720Start);
  const media720 = css.slice(media720Start, media480Start);
  const media480 = css.slice(media480Start, media420Start);

  assert.match(media480, /\.product-explorer__hint\s*\{/);
  assert.match(media480, /\.product-explorer__hotspots button\s*\{/);
  assert.match(media480, /\.product-explorer__overlay\s*\{/);
  assert.match(media480, /\.product-explorer__status/);
  assert.match(media480, /\.product-explorer__views button\s*\{/);
  assert.doesNotMatch(
    media720,
    /\.product-explorer__(?:hint|hotspots button|overlay|status|views)/
  );
  assert.match(media960, /\.product-explorer__panel > h3\s*\{[^}]*font-size:\s*1\.55rem;/s);
});

test('compatibility and setup remove fit objections before the form', () => {
  const compatibilityStart = indexOfOrFail(html, 'id="product-compatibility"');
  const compatibilityEnd = indexOfOrFail(html, 'id="product-specs"', compatibilityStart);
  const compatibility = html.slice(compatibilityStart, compatibilityEnd);

  assert.match(compatibility, /Queen, King, and California King/);
  assert.match(compatibility, /8&ndash;16 inches/);
  assert.match(compatibility, /most adjustable bases/);
  assert.equal((compatibility.match(/class="product-setup__step"/g) || []).length, 3);
  assert.deepEqual(
    [...compatibility.matchAll(/<h3>([^<]+)<\/h3>/g)].map(([, heading]) => heading),
    ['Fit the cover', 'Connect the hub', 'Place the companion']
  );
});

test('specifications and assurances stay visible before the FAQ', () => {
  const specsStart = indexOfOrFail(html, 'id="product-specs"');
  const specsEnd = indexOfOrFail(html, 'id="product-faq"', specsStart);
  const specs = html.slice(specsStart, specsEnd);

  assert.match(specs, /59&deg;F&ndash;110&deg;F system range/);
  assert.match(specs, /mmWave movement and sleep patterns/);
  assert.match(specs, /30 dB design target at 1 metre/);
  assert.match(specs, /On device by default/);
  assert.match(specs, /Core adjustments continue offline/);
  assert.match(specs, /href="\.\/support-returns\.html"/);
  assert.match(specs, /href="\.\/support-warranty\.html"/);
  assert.match(specs, /href="\.\/support-shipping\.html"/);
});

test('FAQ contains purchase-stage questions without compatibility contradictions', () => {
  const faqStart = indexOfOrFail(html, 'id="product-faq"');
  const faqEnd = indexOfOrFail(html, 'id="product-waitlist"', faqStart);
  const faq = html.slice(faqStart, faqEnd);

  assert.match(faq, /Why is there no subscription\?/);
  assert.match(faq, /What happens to my sleep data\?/);
  assert.match(faq, /What happens during an internet or power outage\?/);
  assert.match(faq, /When will pricing and ordering be available\?/);
  assert.match(faq, /Queen, King, and California King/);
});

test('qualified waitlist has two accessible steps and four data fields', () => {
  const formStart = indexOfOrFail(html, '<form class="product-waitlist" id="product-waitlist-form" novalidate>');
  const formEnd = indexOfOrFail(html, '</form>', formStart);
  const form = html.slice(formStart, formEnd);
  const successEnd = indexOfOrFail(html, '</div>', formEnd) + '</div>'.length;
  const success = html.slice(formEnd, successEnd);

  assert.equal((form.match(/data-waitlist-step=/g) || []).length, 2);
  assert.deepEqual(
    [...new Set([...form.matchAll(/\bname="([^"]+)"/g)].map(([, name]) => name))],
    ['mattressSize', 'sleepProblem', 'purchaseTiming', 'email']
  );
  assert.match(form, /value="california-king"/);
  assert.match(form, /data-waitlist-next/);
  assert.match(form, /data-waitlist-back/);
  assert.match(form, /No payment required\. Pricing is shared before ordering\./);
  assert.equal((form.match(/data-field-error=/g) || []).length, 4);
  assert.match(form, /<fieldset\s+data-waitlist-step="1"(?![^>]*\bhidden\b)[^>]*>/);
  assert.match(success, /data-product-waitlist-success\s+hidden\s+tabindex="-1"/);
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

test('product controller has no cinematic runtime dependency', () => {
  assert.doesNotMatch(script, /gsap|ScrollTrigger|data-cinematic|setupCinematicScroll/);
  assert.match(script, /data-product-local-nav/);
  assert.match(script, /data-waitlist-next/);
  assert.match(script, /mattressSize/);
  assert.match(script, /sleepProblem/);
  assert.match(script, /purchaseTiming/);
  assert.equal(packageJson.dependencies?.gsap, undefined);
});

test('product form submits qualification data and has inline recovery states', () => {
  assert.match(script, /source:\s*'Product'/);
  assert.match(script, /mattressSize/);
  assert.match(script, /sleepProblem/);
  assert.match(script, /purchaseTiming/);
  assert.match(script, /data-field-error/);
  assert.match(script, /firstInvalid\.focus\(\)/);
  assert.match(script, /data-product-waitlist-success/);
  assert.doesNotMatch(script, /window\.alert|alert\(/);
});

test('product analytics avoids personal data', () => {
  assert.match(script, /honeysleep:product/);
  assert.match(script, /product_waitlist_submitted/);
  assert.doesNotMatch(script, /trackProductEvent\([^\n]*email/);
  assert.match(explorerScript, /product:explorer-select/);
});

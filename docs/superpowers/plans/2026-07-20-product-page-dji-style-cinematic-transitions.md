# Product Page DJI-Style Cinematic Transitions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace visible feature borders and static cinematic bridge bands with reversible GSAP-driven sticky scene transitions that remain smooth in both scroll directions.

**Architecture:** Preserve the five existing feature articles and their markup. Progressive enhancement adds a `has-cinematic-scroll` class only after local GSAP modules load, CSS turns each cinematic article into a `150dvh` desktop or `135svh` mobile runway with a sticky viewport stage, and one ScrollTrigger timeline per scene controls opacity and transform through fixed entry, hold, and exit phases. Static and reduced-motion paths remain complete without GSAP.

**Tech Stack:** HTML5, CSS3 sticky positioning, JavaScript, GSAP 3.15.0, ScrollTrigger, Node.js built-in test runner, in-app Browser.

---

## Workspace Rules

- Work in the current normal checkout because the approved product redesign is uncommitted.
- Preserve unrelated dirty files.
- Production scope is `package.json`, `package-lock.json`, `product.css`, `product.js`, and `product.test.js`.
- `product.html`, `styles.css`, image assets, and the backup directory remain unchanged.
- Do not stage or commit production files. The user previously required production changes to remain unstaged and uncommitted in this checkout.
- The design and this plan may be committed as documentation checkpoints.

## File Map

- Modify `package.json`: add exact `gsap` dependency version `3.15.0`.
- Modify `package-lock.json`: record the resolved local package integrity and dependency graph.
- Modify `product.css`: remove feature boundary lines and static article bridges; add progressive sticky runway styles and static fallbacks.
- Modify `product.js`: separate editorial reveals from cinematic scenes, dynamically load GSAP, and build reversible timelines.
- Modify `product.test.js`: replace the obsolete bridge contract with dependency, no-border, sticky, timeline, fallback, and scope tests.
- Verify unchanged `product.html`: retain all five article structures and current script/style references.

### Task 1: Add the Local GSAP Dependency Contract

**Files:**
- Modify: `product.test.js:1-14`
- Modify: `package.json`
- Modify: `package-lock.json`
- Test: `product.test.js`

- [ ] **Step 1: Parse package metadata in the product test**

Add immediately after the existing `script` constant:

```js
const packageJson = JSON.parse(read('package.json') || '{}');
```

- [ ] **Step 2: Write the failing exact-dependency test**

Add after `product page loads dedicated product assets`:

```js
test('cinematic scroll uses an exact local GSAP dependency', () => {
  assert.equal(packageJson.dependencies?.gsap, '3.15.0');
  assert.doesNotMatch(html, /cdn(?:js|\.jsdelivr|\.unpkg)|https?:\/\/[^"']*gsap/i);
});
```

- [ ] **Step 3: Run the focused test and confirm RED**

Run:

```powershell
node --test product.test.js
```

Expected: one failure because `packageJson.dependencies.gsap` is currently `undefined`.

- [ ] **Step 4: Install the exact dependency**

Run:

```powershell
npm install --save-exact gsap@3.15.0
```

Expected: `package.json` contains `"gsap": "3.15.0"` and `package-lock.json` updates without unrelated package upgrades.

- [ ] **Step 5: Run the focused test and confirm GREEN**

Run:

```powershell
node --test product.test.js
```

Expected: all product tests pass.

- [ ] **Step 6: Inspect dependency scope**

Run:

```powershell
git diff -- package.json package-lock.json
```

Confirm only the exact GSAP dependency and its lockfile entries changed. Do not stage or commit production files.

### Task 2: Remove Hard Boundaries and Add Progressive Sticky Runways

**Files:**
- Modify: `product.test.js:84-257`
- Modify: `product.css:406-648`
- Modify: `product.css:1306-1360`
- Modify: `product.css:1470-1496`
- Test: `product.test.js`

- [ ] **Step 1: Replace the obsolete static-bridge test with a failing boundary and runway contract**

Delete the complete `cinematic chapters dissolve through smooth section bridges` test. Add this test in the same location:

```js
test('cinematic chapters use borderless progressive sticky runways', () => {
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
  assert.doesNotMatch(cinematic, /--product-cinematic-bridge/);

  assert.doesNotMatch(css, /\.product-feature--cinematic::before\s*\{/);
  assert.doesNotMatch(css, /\.product-feature--cinematic::after\s*\{/);

  const enhancedScene = ruleBody('.product-page.has-cinematic-scroll .product-feature--cinematic');
  assert.match(enhancedScene, /min-height:\s*150dvh;/);
  assert.match(enhancedScene, /overflow:\s*clip;/);

  const enhancedStage = ruleBody('.product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner');
  assert.match(enhancedStage, /position:\s*sticky;/);
  assert.match(enhancedStage, /top:\s*0;/);
  assert.match(enhancedStage, /height:\s*100dvh;/);
  assert.match(enhancedStage, /min-height:\s*100dvh;/);
  assert.match(enhancedStage, /align-self:\s*start;/);
});
```

- [ ] **Step 2: Update the layer test before implementation**

In `cinematic rendering notes stay above dissolve and media overlay layers`, delete the `articleBridges` parsing and assertion. Keep the verified image `-1`, media scrim `0`, copy `2`, and note `2` assertions.

Rename the test to:

```js
test('cinematic rendering notes stay above media overlay layers', () => {
```

- [ ] **Step 3: Update the mobile fallback test before implementation**

In `cinematic chapters keep mobile viewport and reduced-motion fallbacks`:

1. Remove the assertion for `--product-cinematic-bridge`.
2. Parse the enhanced mobile rules and assert the exact runway and sticky stage values:

```js
const enhancedMobileScene = ruleBody(
  mobileCss,
  '.product-page.has-cinematic-scroll .product-feature--cinematic'
);
assert.match(enhancedMobileScene, /min-height:\s*135svh;/);

const enhancedMobileStage = ruleBody(
  mobileCss,
  '.product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner'
);
assert.match(enhancedMobileStage, /height:\s*100svh;/);
assert.match(enhancedMobileStage, /min-height:\s*100svh;/);
```

Inside the existing `@supports (height: 100dvh)` slice, add:

```js
const supportedEnhancedStage = ruleBody(
  supportsCss,
  '.product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner'
);
assert.match(supportedEnhancedStage, /height:\s*100dvh;/);
assert.match(supportedEnhancedStage, /min-height:\s*100dvh;/);
```

- [ ] **Step 4: Run the focused test and confirm RED**

Run:

```powershell
node --test product.test.js
```

Expected failures:

- `.product-feature` still uses a top border.
- Static bridge custom properties and pseudo-elements still exist.
- Enhanced sticky runway rules are absent.

- [ ] **Step 5: Remove section boundary lines and narrow the alternating background selector**

Replace the base feature rules with:

```css
.product-feature {
  padding: clamp(110px, 12vw, 170px) 0;
  border-top: 0;
}

.product-feature:not(.product-feature--cinematic):nth-of-type(even) {
  background: linear-gradient(90deg, rgba(141, 201, 198, 0.018), transparent 48%);
}
```

This removes the horizontal feature separator while preserving the quiet editorial tint only on non-cinematic chapters.

- [ ] **Step 6: Replace the cinematic stage and bridge block**

Delete:

- `--product-cinematic-bridge`.
- `margin-top: -1px`.
- `.product-feature--cinematic::before`.
- `.product-feature--cinematic::after`.
- The shared article bridge pseudo-element rule.

Keep the static cinematic stage visible and add the progressive enhancement rules:

```css
.product-feature--cinematic {
  position: relative;
  min-height: 100dvh;
  padding: 0;
  display: grid;
  overflow: hidden;
  isolation: isolate;
  border-top: 0;
  background: var(--product-bg);
}

.product-page.has-cinematic-scroll .product-feature--cinematic {
  min-height: 150dvh;
  overflow: clip;
}

.product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner {
  position: sticky;
  top: 0;
  height: 100dvh;
  min-height: 100dvh;
  align-self: start;
}
```

Retain the existing full-bleed media, readability scrims, image `z-index: -1`, copy alignment, and rendering-note alignment.

- [ ] **Step 7: Make cinematic reveal styles static by default**

Replace the media-only reveal override with:

```css
.product-page.is-reveal-ready .product-feature--cinematic [data-reveal] {
  opacity: 1;
  transform: none;
  transition: none;
}
```

Remove the obsolete cinematic image settle rules:

```css
.product-page.is-reveal-ready .product-feature--cinematic .product-feature__media[data-reveal]:not(.is-visible) img
.product-feature--cinematic .product-feature__media.is-visible img
.product-page.is-reveal-ready .product-feature--cinematic .product-feature__copy[data-reveal]
```

In `.product-feature--cinematic .product-feature__media img`, retain `position`, `z-index`, and `transform: scale(1)`, but change the transition to:

```css
transition: none;
```

- [ ] **Step 8: Add exact mobile enhanced sizing**

Replace the current mobile cinematic block and its support override with:

```css
.product-feature--cinematic {
  min-height: 100svh;
  padding: 0;
}

.product-page.has-cinematic-scroll .product-feature--cinematic {
  min-height: 135svh;
}

.product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner {
  height: 100svh;
  min-height: 100svh;
}

@supports (height: 100dvh) {
  .product-feature--cinematic {
    min-height: 100dvh;
  }

  .product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner {
    height: 100dvh;
    min-height: 100dvh;
  }
}
```

Keep the verified quiet image rule unchanged:

```css
.product-feature--cinematic .product-feature__media--quiet img {
  object-fit: contain;
  object-position: center 42%;
}
```

- [ ] **Step 9: Add a defensive reduced-motion CSS fallback**

Inside `@media (prefers-reduced-motion: reduce)`, add:

```css
.product-page.has-cinematic-scroll .product-feature--cinematic {
  min-height: 100dvh;
}

.product-page.has-cinematic-scroll .product-feature--cinematic .product-feature__inner {
  position: relative;
  top: auto;
  height: auto;
  min-height: inherit;
}
```

The JavaScript must not add the enhancement class in reduced-motion mode, but this rule prevents an inaccessible runway if the class is restored from browser state or future code.

- [ ] **Step 10: Run the focused test and confirm GREEN**

Run:

```powershell
node --test product.test.js
```

Expected: all product tests pass.

- [ ] **Step 11: Inspect CSS scope**

Run:

```powershell
git diff --check -- product.css product.test.js
```

Confirm the change removes only chapter boundary lines and article bridges, while preserving editorial media borders, copy accent lines, internal table/FAQ dividers, and all existing content layout rules. Do not stage or commit production files.

### Task 3: Add Reversible GSAP Scroll Ownership

**Files:**
- Modify: `product.test.js:300-330`
- Modify: `product.js:37-64`
- Test: `product.test.js`

- [ ] **Step 1: Write the failing cinematic controller contract**

Add before `product script preserves reveal and waitlist behavior`:

```js
test('cinematic scenes use reversible local ScrollTrigger timelines', () => {
  assert.match(script, /import\(['"]\.\/node_modules\/gsap\/index\.js['"]\)/);
  assert.match(script, /import\(['"]\.\/node_modules\/gsap\/ScrollTrigger\.js['"]\)/);
  assert.match(script, /gsap\.registerPlugin\(ScrollTrigger\)/);
  assert.match(script, /classList\.add\('has-cinematic-scroll'\)/);
  assert.match(script, /querySelectorAll\('\.product-feature--cinematic'\)/);
  assert.match(script, /start:\s*'top bottom'/);
  assert.match(script, /end:\s*'bottom top'/);
  assert.match(script, /scrub:\s*0\.65/);
  assert.match(script, /invalidateOnRefresh:\s*true/);
  assert.match(script, /autoAlpha:\s*0/);
  assert.match(script, /scale:\s*1\.025/);
  assert.match(script, /y:\s*24/);
  assert.match(script, /duration:\s*0\.18/);
  assert.match(script, /duration:\s*0\.60/);
  assert.match(script, /duration:\s*0\.22/);
  assert.doesNotMatch(script, /addEventListener\(['"]scroll['"]/);
  assert.doesNotMatch(script, /requestAnimationFrame/);
});

test('cinematic scenes are excluded from one-shot reveals and reduced motion', () => {
  assert.match(script, /!item\.closest\('\.product-feature--cinematic'\)/);
  assert.match(script, /if \(reducedMotion \|\| !page \|\| !scenes\.length\) return;/);
  assert.match(script, /classList\.remove\('has-cinematic-scroll'\)/);
  assert.match(script, /Cinematic scroll enhancement unavailable\./);
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
node --test product.test.js
```

Expected: the new tests fail because `product.js` has no GSAP imports, timeline, or reveal exclusion.

- [ ] **Step 3: Separate editorial and cinematic reveal ownership**

Replace:

```js
const revealItems = [...document.querySelectorAll('[data-reveal]')];
```

with:

```js
const revealItems = [...document.querySelectorAll('[data-reveal]')];
const editorialRevealItems = revealItems.filter(
  (item) => !item.closest('.product-feature--cinematic')
);
```

Keep the reduced-motion branch applying `is-visible` to every item. In the IntersectionObserver branch, change the length check and observed collection from `revealItems` to `editorialRevealItems`:

```js
} else if (page && editorialRevealItems.length) {
  page.classList.add('is-reveal-ready');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, {
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.12
  });

  editorialRevealItems.forEach((item) => revealObserver.observe(item));
}
```

- [ ] **Step 4: Add the progressive GSAP controller**

Insert after the reveal setup and before the waitlist form code:

```js
const setupCinematicScroll = async () => {
  const scenes = page
    ? [...page.querySelectorAll('.product-feature--cinematic')]
    : [];

  if (reducedMotion || !page || !scenes.length) return;

  try {
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('./node_modules/gsap/index.js'),
      import('./node_modules/gsap/ScrollTrigger.js')
    ]);

    gsap.registerPlugin(ScrollTrigger);
    page.classList.add('has-cinematic-scroll');

    const cinematicContext = gsap.context(() => {
      scenes.forEach((scene, index) => {
        const media = scene.querySelector('.product-feature__media');
        const copy = scene.querySelector('.product-feature__copy');
        if (!media || !copy) return;

        const timeline = gsap.timeline({
          scrollTrigger: {
            id: `product-cinematic-${index + 1}`,
            trigger: scene,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65,
            invalidateOnRefresh: true
          }
        });

        timeline
          .fromTo(
            media,
            { autoAlpha: 0, scale: 1.025 },
            { autoAlpha: 1, scale: 1, duration: 0.18, ease: 'none' },
            0
          )
          .fromTo(
            copy,
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.14, ease: 'none' },
            0.04
          )
          .to(copy, { autoAlpha: 1, y: 0, duration: 0.60, ease: 'none' }, 0.18)
          .to(media, { autoAlpha: 1, scale: 1, duration: 0.60, ease: 'none' }, 0.18)
          .to(copy, { autoAlpha: 0, y: -16, duration: 0.22, ease: 'none' }, 0.78)
          .to(media, { autoAlpha: 0, scale: 1.005, duration: 0.22, ease: 'none' }, 0.78);
      });
    }, page);

    ScrollTrigger.refresh();

    window.addEventListener('pagehide', () => {
      cinematicContext.revert();
      page.classList.remove('has-cinematic-scroll');
    }, { once: true });
  } catch (error) {
    page.classList.remove('has-cinematic-scroll');
    console.warn('Cinematic scroll enhancement unavailable.', error);
  }
};

void setupCinematicScroll();
```

- [ ] **Step 5: Run syntax and focused tests and confirm GREEN**

Run:

```powershell
node --check product.js
node --test product.test.js
```

Expected: syntax exits `0` and all product tests pass.

- [ ] **Step 6: Confirm the dependency is served locally**

With the existing local server running, verify these URLs return JavaScript rather than HTML or 404 responses:

```powershell
Invoke-WebRequest 'http://localhost:4173/node_modules/gsap/index.js' -UseBasicParsing | Select-Object StatusCode,Headers
Invoke-WebRequest 'http://localhost:4173/node_modules/gsap/ScrollTrigger.js' -UseBasicParsing | Select-Object StatusCode,Headers
```

Expected: both status codes are `200` and content types are JavaScript-compatible.

- [ ] **Step 7: Inspect JavaScript scope**

Run:

```powershell
git diff --check -- product.js product.test.js
```

Confirm navigation, Escape handling, waitlist validation, API payload, and success/error copy are unchanged. Do not stage or commit production files.

### Task 4: Run Regression and Rendered Scroll QA

**Files:**
- Verify: `package.json`
- Verify: `package-lock.json`
- Verify: `product.css`
- Verify: `product.js`
- Verify: `product.test.js`
- Verify unchanged: `product.html`

- [ ] **Step 1: Run fresh automated verification**

Run:

```powershell
node --check product.js
node --test product.test.js support.test.js landing.test.js
npm test
git diff --check -- package.json package-lock.json product.html product.css product.js product.test.js
```

Expected: syntax exits `0`; all product/support/landing tests pass; all repository npm tests pass; diff check reports no whitespace errors.

- [ ] **Step 2: Verify progressive enhancement at desktop**

Reload `http://localhost:4173/product.html` at the default desktop viewport. Verify:

- `.product-page` receives `has-cinematic-scroll` after local GSAP modules load.
- Each cinematic article resolves to `150dvh`.
- Each cinematic inner stage computes to `position: sticky`, `top: 0`, and `height: 100dvh`.
- Feature chapters compute to `border-top-width: 0px`.
- No `.product-feature--cinematic::before` or `::after` bridge background remains.
- Horizontal overflow is `0`.
- Browser console contains no relevant warnings or errors.

- [ ] **Step 3: Exercise every transition in both directions**

Use controlled browser scrolling and short settled observations at:

- Feature intro to cinematic feature 01.
- Cinematic feature 01 to editorial feature 02.
- Editorial feature 02 to cinematic feature 03.
- Cinematic feature 03 to cinematic feature 04.
- Cinematic feature 04 to editorial feature 05.

At each boundary:

1. Scroll down until entry, hold, and exit states are observed.
2. Reverse through the same progress range.
3. Confirm opacity and transforms reverse without snapping.
4. Capture settled screenshots before, during, and after the feature 03 to 04 handoff.
5. Confirm no horizontal line, wide static black band, blank flash, or blurred copy appears.

- [ ] **Step 4: Verify 500-pixel mobile behavior**

At `500x900`, verify:

- Cinematic articles resolve to `135svh`.
- Sticky stages resolve to the viewport height.
- Copy remains readable for the full hold phase.
- Rendering notes remain clear of the ribbon.
- Mobile navigation opens and Escape closes it.
- Horizontal overflow and console errors remain `0`.

- [ ] **Step 5: Verify 390-pixel mobile behavior**

At `390x844`, verify:

- Cinematic articles resolve to `135svh`.
- Feature 03 shows all four fans at its hold state.
- Feature 03 to 04 reverses smoothly without a line or empty frame.
- Copy does not overlap the rendering note, ribbon, or following chapter.
- Horizontal overflow remains `0`.

- [ ] **Step 6: Verify reduced-motion fallback**

Emulate `prefers-reduced-motion: reduce`, reload the page, and verify:

- `.product-page` does not receive `has-cinematic-scroll`.
- Cinematic articles remain static viewport-height scenes.
- Media and copy render at final opacity and transform.
- No GSAP animation or extra scroll runway remains.

- [ ] **Step 7: Restore the deliverable view**

Reset the viewport override, reload the product page, scroll to the beginning of feature 03, and keep the product tab open. Do not close unrelated user tabs.

### Task 5: Final Review and Backup Verification

**Files:**
- Review: `package.json`
- Review: `package-lock.json`
- Review: `product.css`
- Review: `product.js`
- Review: `product.test.js`
- Verify: `backups/product-page-2026-07-17-before-vetting/`

- [ ] **Step 1: Inspect focused scope**

Run:

```powershell
git status --short
git diff -- package.json package-lock.json product.html product.css product.js product.test.js
```

Confirm `product.html` is unchanged by this transition task and unrelated dirty files are preserved.

- [ ] **Step 2: Review against the approved design**

Review against:

```text
docs/superpowers/specs/2026-07-20-product-page-dji-style-cinematic-transitions-design.md
```

The review must verify:

- Exact GSAP version and local imports.
- Progressive enhancement and import-failure fallback.
- Exact desktop/mobile runway sizes.
- Reversible scrub timing and fixed phase values.
- No chapter borders or static bridge gradients.
- No scroll event listener or custom animation loop.
- Editorial reveals, navigation, waitlist, and content remain intact.
- Reduced-motion and browser evidence satisfy acceptance criteria.

- [ ] **Step 3: Resolve Critical or Important findings through TDD**

For each blocking finding:

1. Add the smallest failing assertion to `product.test.js`.
2. Run `node --test product.test.js` and confirm the expected failure.
3. Apply the smallest production change.
4. Rerun focused and combined tests.
5. Repeat browser QA only for the affected viewport or boundary.

Do not implement unrelated Minor suggestions.

- [ ] **Step 4: Run final fresh verification**

Run:

```powershell
node --check product.js
node --test product.test.js support.test.js landing.test.js
npm test
git diff --check -- package.json package-lock.json product.html product.css product.js product.test.js
Get-FileHash 'backups\product-page-2026-07-17-before-vetting\product.html','backups\product-page-2026-07-17-before-vetting\styles.css' -Algorithm SHA256
```

Expected backup hashes:

```text
5BF83567477F6296EF330D920CDB2DA3FE42957F5F8603311EB689C06F919860  product.html
00BD2F3CF2EF2365A0260D5B02141F3A2238B83D238C8D437EBDE57E2C5C86A3  styles.css
```

- [ ] **Step 5: Preserve the working branch**

Leave production files unstaged and uncommitted on `codex/landing-page-cinematic-redesign`. Report the exact test counts, browser viewports, remaining risks, and local product URL.

# Product Page Segmented Full-Screen Showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build two bounded full-screen product runways so feature 01 stands alone, feature 02 remains normal flow, and features 03–06 transition inside one DJI-style cinematic stage without overlaying adjacent sections.

**Architecture:** Add semantic runway and stage wrappers around the existing feature articles. Progressive CSS enhancement pins a stage only inside its runway beneath the persistent ribbon, while two isolated GSAP controllers animate the solo and multi-scene runways. Static, reduced-motion, and failed-initialization paths keep the original article content readable in document flow.

**Tech Stack:** Semantic HTML, CSS dynamic viewport units and sticky positioning, vanilla JavaScript, GSAP 3.15.0 with ScrollTrigger, Node.js built-in test runner.

---

## File Map

- `product.html`: Preserve all existing feature content and add the two approved runway boundaries.
- `product.css`: Replace fixed article-level enhancement with bounded sticky stages, layered sequence scenes, mobile sizing, and defensive reduced-motion fallback.
- `product.js`: Replace the per-article timeline loop with a solo controller, a shared sequence controller, ribbon measurement, and isolated cleanup.
- `product.test.js`: Define structural, CSS, timeline, failure, lifecycle, and mobile contracts before implementation.
- `landing.test.js`: Update the stale local-processing copy expectation to the user-owned current sentence.
- `docs/superpowers/specs/2026-07-28-product-page-segmented-full-screen-showcase-design.md`: Approved source of requirements; read-only during implementation unless the user changes scope.

Do not revert the existing top-ribbon changes or the user-owned `product.html` local-processing copy.

### Task 1: Lock the Runway Boundaries in Markup

**Files:**
- Modify: `product.test.js:61-150`
- Modify: `product.html:151-270`

- [ ] **Step 1: Add the failing structural regression test**

Add this test after `all six product feature chapters remain`:

```js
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
```

- [ ] **Step 2: Run the structural test and verify failure**

Run:

```powershell
node --test --test-name-pattern="cinematic runways release" product.test.js
```

Expected: FAIL with `missing bounded solo runway`.

- [ ] **Step 3: Add the two runway wrappers without changing article content**

Immediately before the existing feature 01 `<article class="product-feature product-feature--cinematic">`, insert:

```html
        <div
          class="product-cinematic-runway product-cinematic-runway--solo"
          data-cinematic-runway="solo"
        >
          <div class="product-cinematic-stage" data-cinematic-stage>
```

Add `data-cinematic-scene` to the existing feature 01 article opening tag. Immediately after feature 01's closing `</article>`, insert:

```html
          </div>
        </div>
        <!-- /solo-cinematic-runway -->
```

Leave feature 02 immediately after that marker and outside either runway. Immediately before the existing feature 03 article, insert:

```html
        <div
          class="product-cinematic-runway product-cinematic-runway--sequence"
          data-cinematic-runway="sequence"
        >
          <div class="product-cinematic-stage" data-cinematic-stage>
```

Add `data-cinematic-scene` to the existing feature 03, 04, 05, and 06 article opening tags. Immediately after feature 06's closing `</article>`, insert:

```html
          </div>
        </div>
        <!-- /sequence-cinematic-runway -->
```

Do not move feature 02 into either wrapper or add inline styles. Preserve `id="local-processing"`, all copy, image paths, image dimensions, alt text, and feature modifier classes.

- [ ] **Step 4: Run structural and navigation tests**

Run:

```powershell
node --test product.test.js navigation.test.js
```

Expected: the new structural test passes; existing cinematic CSS/JS tests may still fail only after their assertions are deliberately replaced in later tasks.

- [ ] **Step 5: Commit only the structural change**

Review `git diff -- product.html product.test.js`, then stage the runway test and wrapper hunks. Preserve the pre-existing local-processing copy hunk if it is intentionally left outside this commit.

```powershell
git add -p -- product.html product.test.js
git diff --cached --check
git commit -m "feat: structure bounded product runways"
```

### Task 2: Replace Fixed Layers with Bounded Sticky Stages

**Files:**
- Modify: `product.test.js:288-423`
- Modify: `product.css:819-1030`
- Modify: `product.css:1839-1960`
- Modify: `product.css:2128-2155`

- [ ] **Step 1: Replace the fixed-stage CSS assertions with bounded-stage assertions**

Replace the existing fixed-stage test with:

```js
test('enhanced cinematic stages are sticky and bounded by their runways', () => {
  const ruleBody = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
    assert.ok(match, `missing CSS rule for ${selector}`);
    return match[1];
  };

  const solo = ruleBody('.product-cinematic-runway--solo.is-cinematic-ready');
  const sequence = ruleBody('.product-cinematic-runway--sequence.is-cinematic-ready');
  const stage = ruleBody('.product-cinematic-runway.is-cinematic-ready .product-cinematic-stage');
  const scene = ruleBody('.product-cinematic-runway.is-cinematic-ready .product-feature--cinematic');
  const inner = ruleBody('.product-cinematic-runway.is-cinematic-ready .product-feature--cinematic .product-feature__inner');

  assert.match(solo, /min-height:\s*200dvh;/);
  assert.match(sequence, /min-height:\s*480dvh;/);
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
```

Update the mobile/reduced-motion test to assert:

```js
assert.match(ruleBody(mobileCss, '.product-cinematic-runway--solo.is-cinematic-ready'), /min-height:\s*175svh;/);
assert.match(ruleBody(mobileCss, '.product-cinematic-runway--sequence.is-cinematic-ready'), /min-height:\s*420svh;/);

const mobileStage = ruleBody(mobileCss, '.product-cinematic-runway.is-cinematic-ready .product-cinematic-stage');
assert.match(mobileStage, /top:\s*var\(--product-ribbon-height,\s*58px\);/);
assert.match(mobileStage, /height:\s*calc\(100svh - var\(--product-ribbon-height,\s*58px\)\);/);

const reducedRunway = ruleBody(reducedCss, '.product-cinematic-runway.is-cinematic-ready');
const reducedStage = ruleBody(reducedCss, '.product-cinematic-runway.is-cinematic-ready .product-cinematic-stage');
const reducedScene = ruleBody(reducedCss, '.product-cinematic-runway.is-cinematic-ready .product-feature--cinematic');
assert.match(reducedRunway, /min-height:\s*auto;/);
assert.match(reducedStage, /position:\s*relative;/);
assert.match(reducedStage, /height:\s*auto;/);
assert.match(reducedScene, /position:\s*relative;/);
assert.match(reducedScene, /opacity:\s*1\s*!important;/);
```

- [ ] **Step 2: Run the CSS contract tests and verify failure**

Run:

```powershell
node --test --test-name-pattern="sticky and bounded|mobile viewport" product.test.js
```

Expected: FAIL because the current enhanced inner stage is `position: fixed` and runway selectors do not exist.

- [ ] **Step 3: Implement the bounded desktop stage**

Replace the current enhanced `.product-feature--cinematic` and fixed-inner rules with:

```css
.product-cinematic-runway {
  position: relative;
  background: var(--product-bg);
}

.product-cinematic-stage {
  position: relative;
  width: 100%;
}

.product-cinematic-runway--solo.is-cinematic-ready {
  min-height: 200dvh;
}

.product-cinematic-runway--sequence.is-cinematic-ready {
  min-height: 480dvh;
}

.product-cinematic-runway.is-cinematic-ready .product-cinematic-stage {
  position: sticky;
  top: var(--product-ribbon-height, 66px);
  width: 100%;
  height: calc(100dvh - var(--product-ribbon-height, 66px));
  min-height: 0;
  overflow: clip;
  isolation: isolate;
  background: var(--product-bg);
}

.product-cinematic-runway.is-cinematic-ready .product-feature--cinematic {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  pointer-events: none;
}

.product-cinematic-runway.is-cinematic-ready .product-feature--cinematic .product-feature__inner {
  position: relative;
  inset: auto;
  width: 100%;
  height: 100%;
  min-height: 100%;
  pointer-events: none;
}

.product-cinematic-runway.is-cinematic-ready .product-feature__media,
.product-cinematic-runway.is-cinematic-ready .product-feature__media img,
.product-cinematic-runway.is-cinematic-ready .product-feature__copy,
.product-cinematic-runway.is-cinematic-ready .product-media-note {
  will-change: opacity, transform;
}
```

Keep the existing scene media, scrim, copy alignment, companion, quiet-image, and mite-image composition rules. Remove the fixed-position enhanced inner rule and obsolete article-level enhanced height rules.

- [ ] **Step 4: Implement mobile and reduced-motion containment**

Inside `@media (max-width: 720px)`, add:

```css
.product-cinematic-runway--solo.is-cinematic-ready {
  min-height: 175svh;
}

.product-cinematic-runway--sequence.is-cinematic-ready {
  min-height: 420svh;
}

.product-cinematic-runway.is-cinematic-ready .product-cinematic-stage {
  top: var(--product-ribbon-height, 58px);
  height: calc(100svh - var(--product-ribbon-height, 58px));
}

@supports (height: 100dvh) {
  .product-cinematic-runway.is-cinematic-ready .product-cinematic-stage {
    height: calc(100dvh - var(--product-ribbon-height, 58px));
  }
}
```

Inside `@media (prefers-reduced-motion: reduce)`, add the defensive fallback:

```css
.product-cinematic-runway.is-cinematic-ready {
  min-height: auto;
}

.product-cinematic-runway.is-cinematic-ready .product-cinematic-stage {
  position: relative;
  top: auto;
  height: auto;
  overflow: visible;
}

.product-cinematic-runway.is-cinematic-ready .product-feature--cinematic {
  position: relative;
  inset: auto;
  height: auto;
  min-height: 100dvh;
  opacity: 1 !important;
  visibility: visible !important;
}
```

- [ ] **Step 5: Run focused CSS and structure tests**

Run:

```powershell
node --test --test-name-pattern="runways release|sticky and bounded|rendering notes|mobile viewport" product.test.js
```

Expected: PASS.

- [ ] **Step 6: Commit the bounded layout**

```powershell
git add -p -- product.css product.test.js
git diff --cached --check
git commit -m "feat: bound cinematic stages to product runways"
```

### Task 3: Build the Solo and Shared Master Timelines

**Files:**
- Modify: `product.test.js:461-608`
- Modify: `product.js:38-186`

- [ ] **Step 1: Replace per-article timeline tests with controller-boundary tests**

Replace the existing cinematic controller tests with contracts that assert the following concrete controller shape:

```js
test('cinematic controller uses one solo timeline and one shared sequence timeline', () => {
  const controllerStart = script.indexOf('const setupCinematicScroll = async () => {');
  const controllerEnd = script.indexOf("const form = document.getElementById('product-waitlist-form');");
  const controller = script.slice(controllerStart, controllerEnd);

  assert.match(controller, /querySelector\('\[data-cinematic-runway="solo"\]'\)/);
  assert.match(controller, /querySelector\('\[data-cinematic-runway="sequence"\]'\)/);
  assert.match(controller, /const createSoloController =/);
  assert.match(controller, /const createSequenceController =/);
  assert.equal((controller.match(/gsap\.timeline\(/g) || []).length, 2);
  assert.doesNotMatch(controller, /sceneTargets\.forEach[\s\S]*gsap\.timeline\(/);
  assert.match(controller, /scrub:\s*0\.65/);
  assert.match(controller, /start:\s*\(\) => `top top\+=\$\{getRibbonHeight\(\)\}`/);
  assert.match(controller, /end:\s*'bottom bottom'/);
  assert.doesNotMatch(controller, /position:\s*fixed/);
  assert.doesNotMatch(controller, /addEventListener\(['"]scroll['"]/);
  assert.doesNotMatch(controller, /requestAnimationFrame/);
});

test('shared sequence gives 30 dB a complete hold before scene 04', () => {
  assert.match(script, /const sceneStep = 1;/);
  assert.match(script, /const transitionDuration = 0\.22;/);
  assert.match(script, /const heroHoldEnd = 0\.78;/);
  assert.match(script, /const sceneStart = index \* sceneStep;/);
  assert.match(script, /const entryStart = index === 0 \? 0 : sceneStart - transitionDuration;/);
  assert.match(script, /sceneStart \+ heroHoldEnd/);
});

test('cinematic setup validates and activates each runway independently', () => {
  assert.match(script, /const getSceneTargets = \(runway\) =>/);
  assert.match(script, /return targets\.length && targets\.every/);
  assert.match(script, /runway\.classList\.add\('is-cinematic-ready'\)/);
  assert.match(script, /runway\.classList\.remove\('is-cinematic-ready'\)/);
  assert.match(script, /cinematicControllers\.push/);
  assert.match(script, /controller\.context\.revert\(\)/);
});

test('cinematic stage tracks the persistent ribbon height', () => {
  assert.match(script, /const ribbon = document\.querySelector\('\.product-ribbon'\);/);
  assert.match(script, /getBoundingClientRect\(\)\.height/);
  assert.match(script, /--product-ribbon-height/);
  assert.match(script, /new ResizeObserver/);
  assert.match(script, /ribbonObserver\.disconnect\(\)/);
});
```

Retain the existing assertions for local GSAP imports, `gsap.registerPlugin(ScrollTrigger)`, pagehide/pageshow recovery, warning fallback, reduced motion, reveal exclusion, and waitlist behavior. Update cleanup assertions from one `cinematicContext` to the `cinematicControllers` collection.

- [ ] **Step 2: Run the controller tests and verify failure**

Run:

```powershell
node --test --test-name-pattern="one solo timeline|30 dB a complete hold|independently|persistent ribbon height" product.test.js
```

Expected: FAIL because the current controller queries all cinematic articles and creates one timeline per article.

- [ ] **Step 3: Add ribbon measurement and target validation helpers**

Use this controller state before `setupCinematicScroll`:

```js
  const ribbon = document.querySelector('.product-ribbon');
  let cinematicControllers = [];
  let cinematicSetupPromise = null;
  let cinematicPageActive = true;
  let ribbonObserver = null;

  const getRibbonHeight = () => Math.ceil(ribbon?.getBoundingClientRect().height || 0);

  const syncRibbonHeight = () => {
    if (!page) return;
    page.style.setProperty('--product-ribbon-height', `${getRibbonHeight()}px`);
  };

  const getSceneTargets = (runway) => {
    if (!runway) return [];
    const targets = [...runway.querySelectorAll('[data-cinematic-scene]')].map((scene) => {
      const media = scene.querySelector('.product-feature__media');
      const image = media?.querySelector('img');
      const copy = scene.querySelector('.product-feature__copy');
      const note = scene.querySelector('.product-media-note');
      return { scene, media, image, copy, note };
    });
    return targets.length && targets.every(({ media, image, copy, note }) => media && image && copy && note)
      ? targets
      : [];
  };
```

- [ ] **Step 4: Implement isolated cleanup**

Replace the single-context cleanup with:

```js
  const cleanupCinematicScroll = () => {
    cinematicControllers.forEach(({ context, runway }) => {
      context.revert();
      runway.classList.remove('is-cinematic-ready');
    });
    cinematicControllers = [];
    ribbonObserver?.disconnect();
    ribbonObserver = null;
    if (page) {
      page.classList.remove('has-cinematic-scroll');
      page.style.removeProperty('--product-ribbon-height');
    }
  };
```

- [ ] **Step 5: Implement the solo controller**

Inside `setupCinematicScroll`, define:

```js
        const createSoloController = (runway, target) => {
          let timeline;
          const context = gsap.context(() => {
            timeline = gsap.timeline({
              scrollTrigger: {
                id: 'product-cinematic-solo',
                trigger: runway,
                start: () => `top top+=${getRibbonHeight()}`,
                end: 'bottom bottom',
                scrub: 0.65,
                invalidateOnRefresh: true
              }
            });

            timeline
              .fromTo(target.media, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.18, ease: 'none' }, 0)
              .fromTo(target.image, { scale: 1.025 }, { scale: 1, duration: 0.18, ease: 'none' }, 0)
              .fromTo(target.copy, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: 'none' }, 0.12)
              .fromTo(target.note, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: 'none' }, 0.12)
              .to(target.copy, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'none' }, 0.28)
              .to(target.note, { autoAlpha: 1, duration: 0.5, ease: 'none' }, 0.28)
              .to(target.copy, { autoAlpha: 0, y: -16, duration: 0.16, ease: 'none' }, 0.78)
              .to(target.note, { autoAlpha: 0, duration: 0.16, ease: 'none' }, 0.78)
              .to(target.media, { autoAlpha: 0, duration: 0.18, ease: 'none' }, 0.82)
              .to(target.image, { scale: 1.005, duration: 0.18, ease: 'none' }, 0.82);
          }, runway);

          runway.classList.add('is-cinematic-ready');
          return { context, runway, timeline };
        };
```

- [ ] **Step 6: Implement one shared sequence timeline**

Use one timeline for all four targets:

```js
        const createSequenceController = (runway, targets) => {
          let timeline;
          const sceneStep = 1;
          const transitionDuration = 0.22;
          const heroHoldEnd = 0.78;

          const context = gsap.context(() => {
            gsap.set(targets.map(({ scene }) => scene), { autoAlpha: 0 });
            timeline = gsap.timeline({
              scrollTrigger: {
                id: 'product-cinematic-sequence',
                trigger: runway,
                start: () => `top top+=${getRibbonHeight()}`,
                end: 'bottom bottom',
                scrub: 0.65,
                invalidateOnRefresh: true
              }
            });

            targets.forEach((target, index) => {
              const sceneStart = index * sceneStep;
              const entryStart = index === 0 ? 0 : sceneStart - transitionDuration;
              const copyStart = sceneStart + 0.08;
              const exitStart = sceneStart + heroHoldEnd;

              timeline
                .fromTo(target.scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: transitionDuration, ease: 'none' }, entryStart)
                .fromTo(target.image, { scale: 1.025 }, { scale: 1, duration: transitionDuration, ease: 'none' }, entryStart)
                .fromTo(target.copy, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: 'none' }, copyStart)
                .fromTo(target.note, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: 'none' }, copyStart)
                .to(target.copy, { autoAlpha: 1, y: 0, duration: 0.54, ease: 'none' }, sceneStart + 0.24)
                .to(target.note, { autoAlpha: 1, duration: 0.54, ease: 'none' }, sceneStart + 0.24)
                .to(target.copy, { autoAlpha: 0, y: -16, duration: transitionDuration, ease: 'none' }, exitStart)
                .to(target.note, { autoAlpha: 0, duration: transitionDuration, ease: 'none' }, exitStart)
                .to(target.scene, { autoAlpha: 0, duration: transitionDuration, ease: 'none' }, exitStart)
                .to(target.image, { scale: 1.005, duration: transitionDuration, ease: 'none' }, exitStart);
            });
          }, runway);

          runway.classList.add('is-cinematic-ready');
          return { context, runway, timeline };
        };
```

This makes scene 03’s transition window `0–1`, with its complete hero held before scene 04 begins entering at `0.78`.

- [ ] **Step 7: Wire independent setup, observation, and refresh**

After GSAP registration:

```js
        const soloRunway = page.querySelector('[data-cinematic-runway="solo"]');
        const sequenceRunway = page.querySelector('[data-cinematic-runway="sequence"]');
        const soloTargets = getSceneTargets(soloRunway);
        const sequenceTargets = getSceneTargets(sequenceRunway);

        syncRibbonHeight();
        if ('ResizeObserver' in window && ribbon) {
          ribbonObserver = new ResizeObserver(() => {
            syncRibbonHeight();
            ScrollTrigger.refresh();
          });
          ribbonObserver.observe(ribbon);
        }

        if (soloRunway && soloTargets.length === 1) {
          cinematicControllers.push(createSoloController(soloRunway, soloTargets[0]));
        }
        if (sequenceRunway && sequenceTargets.length === 4) {
          cinematicControllers.push(createSequenceController(sequenceRunway, sequenceTargets));
        }

        if (cinematicControllers.length) page.classList.add('has-cinematic-scroll');
        ScrollTrigger.refresh();
```

Keep the existing dynamic imports, catch warning, `finally`, pagehide/pageshow lifecycle, and duplicate-setup promise guard. Change the duplicate-controller guard to `if (cinematicControllers.length) return;`.

- [ ] **Step 8: Run cinematic controller tests**

Run:

```powershell
node --test --test-name-pattern="cinematic controller|30 dB|independently|persistent ribbon|reduced motion|initialization fails|bfcache" product.test.js
```

Expected: PASS.

- [ ] **Step 9: Commit the coordinated animation controller**

```powershell
git add -p -- product.js product.test.js
git diff --cached --check
git commit -m "feat: coordinate product cinematic timelines"
```

### Task 4: Align the User-Owned Copy Contract and Run the Full Suite

**Files:**
- Modify: `landing.test.js:145-151`

- [ ] **Step 1: Update the stale copy assertion**

Replace the old sentence assertion with the current user-owned copy contract:

```js
assert.match(
  localProcessingFeature.source,
  /Powered by an on-device processor, our hub handles all sleep data locally\. Enjoy total data privacy, reliable offline functionality, and full core features without a monthly fee\./
);
```

- [ ] **Step 2: Run the previously failing landing test**

Run:

```powershell
node --test --test-name-pattern="landing proof section uses honest launch states" landing.test.js
```

Expected: PASS.

- [ ] **Step 3: Run focused product and navigation tests**

Run:

```powershell
node --test product.test.js navigation.test.js landing.test.js
```

Expected: all tests pass.

- [ ] **Step 4: Run the complete Node test suite**

Run:

```powershell
npm test
```

Expected: all tests pass with zero failures.

- [ ] **Step 5: Commit the regression alignment if it is not already included**

```powershell
git add -- landing.test.js
git diff --cached --check
git commit -m "test: align local processing copy contract"
```

### Task 5: Verify the Cinematic Boundaries in a Real Browser

**Files:**
- Modify only if verification exposes a defect: `product.css`, `product.js`, `product.test.js`
- Create verification captures under the existing ignored/output workflow only when useful.

- [ ] **Step 1: Start the local site**

Run:

```powershell
npm start
```

Expected: the Express server reports the local site URL and remains running.

- [ ] **Step 2: Verify desktop at 1280 × 720**

Open `http://admin:honey2025@localhost:3000/product.html` and verify:

- the ribbon stays visible;
- feature 01 fills the usable viewport, holds, and releases;
- feature 02 scrolls normally with no fixed image or copy over it;
- feature 03 enters as a complete 30 dB hero and remains readable;
- features 03–06 crossfade in the same stage with no white gap or black spacer band;
- reverse scrolling restores prior scenes;
- the stage releases before “Thoughtful details.”

- [ ] **Step 3: Verify mobile at 390 × 844**

Verify:

- the ribbon remains 58px and visible;
- the stage uses the remaining dynamic viewport height;
- all four fans remain visible in the 30 dB image;
- copy does not collide with the ribbon or key image subject;
- touch scrolling has no trap or forced snap;
- the sequence releases before normal content.

- [ ] **Step 4: Verify reduced motion**

Emulate `prefers-reduced-motion: reduce` and confirm every feature appears in normal readable flow with no pinned scrub animation.

- [ ] **Step 5: Check runtime quality**

Confirm:

- no browser console warnings or errors;
- no horizontal overflow;
- navigation opens, closes, and responds to Escape;
- scrolling down and up does not leave stale opacity or transforms after a runway exits.

- [ ] **Step 6: Fix only evidence-backed defects test-first**

For each defect, add a focused failing assertion to `product.test.js`, run it to verify failure, make the smallest CSS or JavaScript correction, then rerun `node --test product.test.js navigation.test.js landing.test.js` and `npm test`.

- [ ] **Step 7: Final diff and status review**

Run:

```powershell
git diff --check
git status --short
git diff -- product.html product.css product.js product.test.js landing.test.js
```

Expected: no whitespace errors; only the intended runway, controller, layout, and regression changes are present alongside preserved pre-existing ribbon and copy edits.

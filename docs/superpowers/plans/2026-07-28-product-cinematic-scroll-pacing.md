# Product Cinematic Scroll Pacing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let feature 01 scroll naturally without a sticky hold and reduce the sticky travel for features 03–06 by about 30%.

**Architecture:** Keep the existing solo runway markup as a normal full-screen structural wrapper, but remove all solo GSAP enhancement and enhanced runway sizing. Preserve the shared sequence controller and active-stage boundary gate, changing only its desktop and mobile runway heights so the master timeline maps to a shorter scroll distance.

**Tech Stack:** Static HTML/CSS, vanilla JavaScript, GSAP 3 ScrollTrigger, Node.js test runner, in-app Browser QA.

---

## File Map

- `product.test.js`: source-contract regressions for natural solo scrolling, one remaining sequence controller, and shorter desktop/mobile runway heights.
- `product.js`: remove the solo controller and initialize only the shared sequence timeline.
- `product.css`: remove enhanced solo runway sizing and shorten the sequence runway at desktop and mobile breakpoints.

### Task 1: Define the new pacing contract with failing tests

**Files:**
- Modify: `product.test.js:309-325`
- Modify: `product.test.js:392-411`
- Modify: `product.test.js:490-558`

- [ ] **Step 1: Update the desktop runway assertions**

Replace the solo and sequence height expectations in `enhanced cinematic stages are sticky and bounded by their runways` with:

```js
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
assert.match(scene, /position:\s*absolute;/);
assert.match(scene, /inset:\s*0;/);
assert.match(scene, /height:\s*100%;/);
assert.match(inner, /height:\s*100%;/);
```

- [ ] **Step 2: Update the mobile runway assertions**

Replace the mobile solo and sequence expectations with:

```js
const sequenceRunway = ruleBody(mobileCss, '.product-cinematic-runway--sequence.is-cinematic-ready');
assert.doesNotMatch(mobileCss, /\.product-cinematic-runway--solo\.is-cinematic-ready\s*\{/);
assert.match(sequenceRunway, /min-height:\s*325svh;/);
```

Keep the existing mobile sticky-stage and `100dvh` support assertions unchanged.

- [ ] **Step 3: Update the controller assertions to require sequence-only enhancement**

Rename the test to `cinematic controller enhances only the shared sequence runway` and use:

```js
assert.doesNotMatch(controller, /querySelector\('\[data-cinematic-runway="solo"\]'\)/);
assert.match(controller, /querySelector\('\[data-cinematic-runway="sequence"\]'\)/);
assert.doesNotMatch(controller, /const createSoloController =/);
assert.match(controller, /const createSequenceController =/);
assert.equal((controller.match(/gsap\.timeline\(/g) || []).length, 1);
assert.equal((controller.match(/scrub:\s*0\.65/g) || []).length, 1);
assert.equal((controller.match(/start:\s*\(\) => `top top\+=\$\{getRibbonHeight\(\)\}`/g) || []).length, 1);
assert.equal((controller.match(/end:\s*'bottom bottom'/g) || []).length, 1);
assert.doesNotMatch(controller, /product-cinematic-solo/);
```

- [ ] **Step 4: Update setup and visibility-trigger counts**

In `cinematic setup validates and activates each runway independently`, replace the solo assertions with:

```js
assert.doesNotMatch(script, /cinematicControllers\.push\(createSoloController/);
assert.match(script, /cinematicControllers\.push\(createSequenceController/);
```

In `cinematic stages clear whenever their runways are inactive`, change the visibility-trigger call count to:

```js
assert.equal((controller.match(/createRunwayVisibilityTrigger\(runway\);/g) || []).length, 1);
```

- [ ] **Step 5: Add an explicit natural-solo regression**

Add:

```js
test('first cinematic feature remains a natural full-screen section', () => {
  assert.match(html, /data-cinematic-runway="solo"[\s\S]*?data-cinematic-scene/);
  assert.match(css, /\.product-feature--cinematic\s*\{[^}]*min-height:\s*100dvh;/s);
  assert.doesNotMatch(css, /\.product-cinematic-runway--solo\.is-cinematic-ready\s*\{/);
  assert.doesNotMatch(script, /product-cinematic-solo/);
  assert.doesNotMatch(script, /createSoloController/);
});
```

- [ ] **Step 6: Run the product tests and verify RED**

Run:

```powershell
node --test product.test.js
```

Expected: failures report the existing `200dvh`/`175svh` solo sizing, `480dvh`/`420svh` sequence sizing, and the existing solo GSAP controller.

### Task 2: Remove the solo lock and shorten the shared runway

**Files:**
- Modify: `product.js:122-236`
- Modify: `product.css:851-857`
- Modify: `product.css:1885-1891`
- Test: `product.test.js`

- [ ] **Step 1: Remove solo enhancement from the controller setup**

In `setupCinematicScroll`, keep only the sequence runway lookup and targets:

```js
const sequenceRunway = page.querySelector('[data-cinematic-runway="sequence"]');
const sequenceTargets = getSceneTargets(sequenceRunway);
```

Delete `soloRunway`, `soloTargets`, the complete `createSoloController` function, and the complete `if (soloRunway && soloTargets.length === 1)` initialization block.

- [ ] **Step 2: Preserve the sequence controller unchanged**

Keep the sequence visibility gate and controller structure:

```js
const createRunwayVisibilityTrigger = (runway) => ScrollTrigger.create({
  trigger: runway,
  start: 'top bottom',
  end: 'bottom top',
  onEnter: () => setRunwayActive(runway, true),
  onEnterBack: () => setRunwayActive(runway, true),
  onLeave: () => setRunwayActive(runway, false),
  onLeaveBack: () => setRunwayActive(runway, false)
});
```

Do not change `sceneStep`, `transitionDuration`, `heroHoldEnd`, copy timing, crossfades, or `scrub: 0.65`.

- [ ] **Step 3: Remove enhanced solo runway sizing and shorten desktop sequence travel**

Delete:

```css
.product-cinematic-runway--solo.is-cinematic-ready {
  min-height: 200dvh;
}
```

Change the desktop sequence rule to:

```css
.product-cinematic-runway--sequence.is-cinematic-ready {
  min-height: 365dvh;
}
```

- [ ] **Step 4: Remove enhanced mobile solo sizing and shorten mobile sequence travel**

Inside `@media (max-width: 720px)`, delete:

```css
.product-cinematic-runway--solo.is-cinematic-ready {
  min-height: 175svh;
}
```

Change the mobile sequence rule to:

```css
.product-cinematic-runway--sequence.is-cinematic-ready {
  min-height: 325svh;
}
```

- [ ] **Step 5: Run the product tests and verify GREEN**

Run:

```powershell
node --test product.test.js
```

Expected: 30 or more product tests pass with zero failures.

- [ ] **Step 6: Run the complete regression suite**

Run:

```powershell
npm test
```

Expected: all project tests pass with zero failures.

- [ ] **Step 7: Commit the implementation**

```powershell
git add -- product.js product.css product.test.js
git commit -m "fix: reduce product cinematic scroll holds"
```

### Task 3: Verify rendered pacing and section boundaries

**Files:**
- Verify: `product.html`
- Verify: `product.css`
- Verify: `product.js`
- Save evidence outside the repository under the current Codex visualization directory.

- [ ] **Step 1: Reload the existing local product preview**

Use the in-app Browser at:

```text
http://localhost:3010/product.html
```

Use the existing authenticated local session. Confirm the page title is `Product | HoneySleep`, the DOM snapshot contains meaningful product content, and no framework error overlay is present.

- [ ] **Step 2: Verify feature 01 is natural flow on desktop**

At `1280 × 720`, sample the solo runway and stage before, during, and after feature 01. Confirm:

```text
solo runway class does not contain is-cinematic-ready
solo stage computed position is relative
feature 01 moves upward with document scrolling
local-processing begins directly after the solo runway
```

Capture one viewport screenshot showing feature 01 naturally leaving as feature 02 enters.

- [ ] **Step 3: Measure shorter desktop sequence travel**

Read the sequence runway geometry and confirm:

```text
computed sequence runway height = 365 × viewport height / 100
at 720px viewport height, expected height is approximately 2628px
sticky travel = runway height - sticky stage height
```

Scroll through scenes 03–06 in both directions and confirm each scene advances sooner, crossfades without a blank frame, and releases before `.product-details` owns the viewport.

- [ ] **Step 4: Verify mobile pacing and overflow**

At `390 × 844`, confirm:

```text
solo stage computed position is relative
sequence runway computed height uses 325svh
documentElement.scrollWidth <= window.innerWidth
normal-flow sections remain above cinematic stages in hit testing
```

Capture one mobile viewport screenshot at the feature 01 → feature 02 boundary.

- [ ] **Step 5: Verify reduced motion**

With `prefers-reduced-motion: reduce`, confirm both runways use normal document flow, every cinematic scene is readable, and no sticky stage remains.

- [ ] **Step 6: Verify console and repository cleanliness**

Confirm Browser logs contain zero relevant errors or warnings, then run:

```powershell
git diff --check
git status --short
```

Expected: `git diff --check` is silent and the branch has no uncommitted source changes or repository-local QA artifacts.


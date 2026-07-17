# Product Page Cinematic Dissolve Transitions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace hard feature-section cuts with static top and bottom tonal dissolve bridges while preserving the completed cinematic layout, normal scrolling, and verified responsive behavior.

**Architecture:** Add article-level pseudo-elements to the existing `.product-feature--cinematic` component. The media stays at layer 0, bridge gradients sit at layer 1, and copy/notes remain at layer 2. A single custom property controls bridge depth on desktop and mobile; no HTML or JavaScript changes are required.

**Tech Stack:** CSS3, Node.js built-in test runner, in-app or runtime-selected Browser.

---

## File map

- Modify `product.css`: define bridge depth, remove the hard border, add top/bottom gradient layers, and redefine bridge depth at 720 pixels.
- Modify `product.test.js`: add bounded assertions for bridge structure, exact gradients, responsive sizing, and preserved 800ms motion.
- Do not modify `product.html`, `product.js`, `styles.css`, image assets, feature copy, or backup files.

### Task 1: Add desktop dissolve bridges

**Files:**
- Modify: `product.test.js` after `cinematic chapters use a full-bleed viewport poster system`
- Modify: `product.css:499-520`
- Test: `product.test.js`

- [ ] **Step 1: Write the failing desktop bridge contract test**

Add:

```js
test('cinematic chapters dissolve through smooth section bridges', () => {
  const ruleBody = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
    assert.ok(match, `missing CSS rule for ${selector}`);
    return match[1];
  };

  const stage = ruleBody('.product-feature--cinematic');
  assert.match(stage, /--product-cinematic-bridge:\s*clamp\(110px, 15vh, 170px\);/);
  assert.match(stage, /border-top:\s*0;/);
  assert.match(stage, /margin-top:\s*-1px;/);

  const sharedMatch = css.match(/\.product-feature--cinematic::before,\s*\.product-feature--cinematic::after\s*\{([^}]*)\}/);
  assert.ok(sharedMatch, 'missing shared cinematic bridge rule');
  assert.match(sharedMatch[1], /position:\s*absolute;/);
  assert.match(sharedMatch[1], /inset-inline:\s*0;/);
  assert.match(sharedMatch[1], /height:\s*var\(--product-cinematic-bridge\);/);
  assert.match(sharedMatch[1], /z-index:\s*1;/);
  assert.match(sharedMatch[1], /pointer-events:\s*none;/);

  const topBridge = ruleBody('.product-feature--cinematic::before');
  assert.match(topBridge, /top:\s*0;/);
  assert.match(topBridge, /linear-gradient\(\s*to bottom,\s*var\(--product-bg\) 0%,\s*rgba\(7, 9, 9, 0\.94\) 18%,\s*rgba\(7, 9, 9, 0\.56\) 52%,\s*transparent 100%\s*\)/);

  const bottomBridge = ruleBody('.product-feature--cinematic::after');
  assert.match(bottomBridge, /bottom:\s*0;/);
  assert.match(bottomBridge, /linear-gradient\(\s*to top,\s*var\(--product-bg\) 0%,\s*rgba\(7, 9, 9, 0\.94\) 18%,\s*rgba\(7, 9, 9, 0\.56\) 52%,\s*transparent 100%\s*\)/);

  const copyReveal = ruleBody('.product-page.is-reveal-ready .product-feature--cinematic .product-feature__copy[data-reveal]');
  assert.match(copyReveal, /transition:\s*opacity 800ms var\(--ease-out\), transform 800ms var\(--ease-out\);/);
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
node --test product.test.js
```

Expected: the new test fails because `--product-cinematic-bridge`, border removal, and article pseudo-element bridge rules are absent.

- [ ] **Step 3: Extend the cinematic stage rule**

Update `.product-feature--cinematic` to include the new custom property, seam removal, and inherited-border override:

```css
.product-feature--cinematic {
  --product-cinematic-bridge: clamp(110px, 15vh, 170px);
  position: relative;
  min-height: 100dvh;
  margin-top: -1px;
  padding: 0;
  display: grid;
  overflow: hidden;
  isolation: isolate;
  border-top: 0;
  background: #050707;
}
```

- [ ] **Step 4: Add the article-level bridge layers**

Insert immediately after the cinematic stage rule and before `.product-feature--cinematic .product-feature__inner`:

```css
.product-feature--cinematic::before,
.product-feature--cinematic::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  height: var(--product-cinematic-bridge);
  z-index: 1;
  pointer-events: none;
}

.product-feature--cinematic::before {
  top: 0;
  background: linear-gradient(
    to bottom,
    var(--product-bg) 0%,
    rgba(7, 9, 9, 0.94) 18%,
    rgba(7, 9, 9, 0.56) 52%,
    transparent 100%
  );
}

.product-feature--cinematic::after {
  bottom: 0;
  background: linear-gradient(
    to top,
    var(--product-bg) 0%,
    rgba(7, 9, 9, 0.94) 18%,
    rgba(7, 9, 9, 0.56) 52%,
    transparent 100%
  );
}
```

- [ ] **Step 5: Run the focused test and confirm GREEN**

Run:

```powershell
node --test product.test.js
```

Expected: all product tests pass.

- [ ] **Step 6: Commit the desktop bridge**

```powershell
git add -- product.css product.test.js
git commit -m "feat: smooth cinematic section transitions"
```

### Task 2: Add responsive bridge sizing

**Files:**
- Modify: `product.test.js` in `cinematic chapters keep mobile viewport and reduced-motion fallbacks`
- Modify: `product.css` inside `@media (max-width: 720px)`
- Test: `product.test.js`

- [ ] **Step 1: Add the failing mobile bridge assertion**

In the existing responsive cinematic test, after obtaining the bounded `.product-feature--cinematic` rule body from `mobileCss`, add:

```js
assert.match(
  mobileStage,
  /--product-cinematic-bridge:\s*clamp\(84px, 12svh, 120px\);/
);
```

If the test currently stores this rule body under another clear variable name, reuse that variable rather than parsing the rule a second time.

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
node --test product.test.js
```

Expected: the responsive cinematic test fails because the mobile bridge variable override is absent.

- [ ] **Step 3: Redefine the bridge depth at 720 pixels**

Update the existing mobile cinematic rule to:

```css
.product-feature--cinematic {
  --product-cinematic-bridge: clamp(84px, 12svh, 120px);
  min-height: 100svh;
  padding: 0;
}
```

Do not duplicate the pseudo-element gradients; they must inherit the new custom-property value.

- [ ] **Step 4: Run the focused test and confirm GREEN**

Run:

```powershell
node --test product.test.js
```

Expected: all product tests pass.

- [ ] **Step 5: Commit responsive bridge sizing**

```powershell
git add -- product.css product.test.js
git commit -m "feat: tune cinematic dissolves for mobile"
```

### Task 3: Run regression and visual verification

**Files:**
- Verify: `product.css`
- Verify: `product.test.js`
- Verify unchanged: `product.html`, `product.js`, `styles.css`

- [ ] **Step 1: Run fresh automated verification**

Run:

```powershell
node --check product.js
node --test product.test.js support.test.js landing.test.js
npm test
git diff --check -- product.html product.css product.js product.test.js
```

Expected: syntax exits `0`; all product/support/landing tests pass; all repository npm tests pass; diff check reports no whitespace errors.

- [ ] **Step 2: Verify computed bridge structure at desktop**

Reload `http://localhost:4173/product.html`. Use one bounded browser evaluation:

```js
(() => {
  const scene = document.querySelector('.product-feature--cinematic');
  const style = getComputedStyle(scene);
  const before = getComputedStyle(scene, '::before');
  const after = getComputedStyle(scene, '::after');
  const copy = getComputedStyle(scene.querySelector('.product-feature__copy'));
  return {
    bridge: style.getPropertyValue('--product-cinematic-bridge').trim(),
    borderTopWidth: style.borderTopWidth,
    marginTop: style.marginTop,
    beforeHeight: before.height,
    beforeTop: before.top,
    beforeZ: before.zIndex,
    beforePointerEvents: before.pointerEvents,
    beforeBackground: before.backgroundImage,
    afterHeight: after.height,
    afterBottom: after.bottom,
    afterZ: after.zIndex,
    afterBackground: after.backgroundImage,
    copyZ: copy.zIndex,
    copyTransition: copy.transitionDuration,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  };
})()
```

Expected: bridge property resolves to the desktop clamp expression; border width `0px`; margin `-1px`; both bridge heights resolve within 110–170 pixels; bridge z-index `1`; copy z-index `2`; pointer events `none`; top and bottom gradients point in opposite directions; copy transition contains `0.8s`; overflow `0`.

- [ ] **Step 3: Visually inspect the three boundary types**

Using harmless locator auto-scroll rather than synthetic scroll gestures, capture settled screenshots at:

- Feature intro → cinematic feature 01.
- Editorial feature 02 → cinematic feature 03.
- Cinematic feature 03 → cinematic feature 04.
- Cinematic feature 04 → editorial feature 05.

Confirm there is no hard one-pixel border, abrupt image cut, blank gap, blurred typography, or bridge overlay above copy/notes.

- [ ] **Step 4: Verify 500-pixel and 390-pixel layouts**

At `500×900` and `390×844`, confirm:

- Bridge height resolves within the 84–120 pixel mobile range.
- Scene heights remain at least the viewport height.
- Copy and notes remain above the bridge layers and readable.
- The 30 dB fan rendering remains fully understandable at 390 pixels.
- Mobile navigation opens and closes on Escape.
- Horizontal overflow and console warnings/errors remain `0`.

- [ ] **Step 5: Restore the deliverable view**

Reset the viewport override, navigate to the product page, auto-scroll to feature 01, and keep the product tab open. Do not close unrelated tabs.

### Task 4: Final review and verification

**Files:**
- Review: `product.css`
- Review: `product.test.js`
- Verify: `backups/product-page-2026-07-17-before-vetting/`

- [ ] **Step 1: Inspect the focused diff**

Run:

```powershell
git diff -- product.css product.test.js
git status --short
```

Confirm the new transition work changes only bridge styles and bounded tests. Preserve unrelated dirty files.

- [ ] **Step 2: Request final independent review**

Review against:

```text
docs/superpowers/specs/2026-07-17-product-page-cinematic-dissolve-transitions-design.md
```

The reviewer must verify exact gradient directions/stops, layer order, responsive custom-property override, 800ms timing preservation, no HTML/JS scope expansion, and browser evidence.

- [ ] **Step 3: Resolve Critical or Important findings through TDD**

For every finding:

1. Add a bounded failing assertion to `product.test.js`.
2. Run `node --test product.test.js` and confirm the expected failure.
3. Apply the smallest change in `product.css`.
4. Run focused and combined tests again.

Do not implement unrelated Minor suggestions.

- [ ] **Step 4: Run final fresh verification**

```powershell
node --check product.js
node --test product.test.js support.test.js landing.test.js
npm test
git diff --check -- product.html product.css product.js product.test.js
Get-FileHash 'backups\product-page-2026-07-17-before-vetting\product.html','backups\product-page-2026-07-17-before-vetting\styles.css' -Algorithm SHA256
```

Expected: all commands exit `0`; all tests pass; backup hashes remain `5BF83567477F6296EF330D920CDB2DA3FE42957F5F8603311EB689C06F919860` and `00BD2F3CF2EF2365A0260D5B02141F3A2238B83D238C8D437EBDE57E2C5C86A3`.

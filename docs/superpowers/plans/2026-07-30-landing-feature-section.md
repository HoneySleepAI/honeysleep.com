# Landing Feature Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved icon-free interactive landing feature section with temperature control first, a persistent complete sleep system, and four subordinate capabilities.

**Architecture:** Keep the existing static HTML/CSS site and progressively enhance the stat panel with the existing `landing-product-console.js` module. The HTML provides a complete default temperature state; JavaScript only coordinates accessible tab, panel, and image selection. Existing shared localization remains the single translation layer.

**Tech Stack:** Semantic HTML, responsive CSS, vanilla JavaScript, Node.js built-in test runner.

---

### Task 1: Lock The Section Contract With Tests

**Files:**
- Modify: `landing.test.js`
- Create: `landing-product-console.test.js`

- [ ] **Step 1: Replace the static-card assertions with the approved structure assertions**

Assert that the product section has `data-product-console`, exactly three ordered stat tabs, three panels and media layers, a persistent system panel, exactly four support items, the gentle wake copy, no feature icon elements, and the deferred controller script.

- [ ] **Step 2: Add behavior tests for keyboard and selection helpers**

```js
test('tab navigation wraps and supports Home and End', () => {
  assert.equal(getNextTabIndex('ArrowRight', 2, 3), 0);
  assert.equal(getNextTabIndex('ArrowLeft', 0, 3), 2);
  assert.equal(getNextTabIndex('Home', 2, 3), 0);
  assert.equal(getNextTabIndex('End', 0, 3), 2);
});
```

Use a small fake DOM fixture to verify `createProductConsole()` updates `aria-selected`, `tabIndex`, `hidden`, and active image classes.

- [ ] **Step 3: Run the focused tests and confirm the new contract fails**

Run: `node --test landing.test.js landing-product-console.test.js`

Expected: failures for the missing interactive markup and script.

### Task 2: Implement Semantic Interactive Markup And Copy

**Files:**
- Modify: `index.html`
- Modify: `localization.js`

- [ ] **Step 1: Replace the two static pillars with the approved stage**

Add an interactive left panel containing the ordered tabs, three image layers using `feature-temp.jpg`, `feature-sound.jpg`, and `feature-mite.jpg`, and three matching tab panels. Add a persistent right system panel naming Bed, Pillow, Quilt, Eye mask, and Bedside screen.

- [ ] **Step 2: Add the four icon-free supporting capabilities**

Use a semantic description list with only headings and descriptions for Sound in the cover, Bedside screen, Local AI processing, and Gentle wake vibration.

- [ ] **Step 3: Load the progressive enhancement controller**

Add `<script src="./landing-product-console.js" defer></script>` once before the shared landing controller.

- [ ] **Step 4: Add Chinese translations for every new string**

Extend `localization.js` with exact source-string mappings for the stat labels, state headlines and descriptions, complete-system copy, support copy, and ARIA labels.

### Task 3: Implement The Approved Visual System

**Files:**
- Modify: `landing.css`

- [ ] **Step 1: Replace the old pillar and support styles**

Build the asymmetric stage with a charcoal performance panel, warm ivory system panel, 6px corners, 1px dividers, and no decorative icons or numbered circles.

- [ ] **Step 2: Style the tab and media states**

Keep three stable stat tracks, use ice blue only for the active temperature cue, crossfade active media without layout shift, and preserve visible keyboard focus.

- [ ] **Step 3: Add responsive behavior**

Stack the system panel below the performance panel at tablet widths. Make only the tablist horizontally scrollable on narrow screens and collapse supporting features to one column only when needed.

- [ ] **Step 4: Respect motion preferences**

Disable tab/media transitions in the existing `prefers-reduced-motion` block.

### Task 4: Enable Behavior And Verify

**Files:**
- Modify: `landing-product-console.js`
- Test: `landing.test.js`
- Test: `landing-product-console.test.js`

- [ ] **Step 1: Reuse the existing accessible controller**

Retain the `getNextTabIndex()` and `createProductConsole()` API, initialize all `[data-product-console]` roots, and keep the existing broken-image fallback to the first visual.

- [ ] **Step 2: Run focused tests**

Run: `node --test landing.test.js landing-product-console.test.js localization.test.js`

Expected: all focused tests pass.

- [ ] **Step 3: Run the complete suite**

Run: `npm test`

Expected: exit code 0 with zero failures.

- [ ] **Step 4: Verify in a browser**

At desktop width, confirm the temperature tab is initially selected, each tab changes only the left panel, the system panel remains visible, and focus is visible. At 390px width, confirm the panels stack, the support copy fits, and `document.documentElement.scrollWidth === window.innerWidth`.


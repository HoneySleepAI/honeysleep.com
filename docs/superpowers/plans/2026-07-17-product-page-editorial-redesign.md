# Product Page Editorial Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `product.html` as an aligned, conversion-oriented editorial product story while preserving all five feature chapters and making temporary renderings easy to replace.

**Architecture:** Keep the existing vanilla HTML/CSS/JavaScript stack. Move product-only presentation into `product.css` and product-only behavior into `product.js`, leaving the shared `styles.css` untouched. Use static Node tests to enforce page structure and browser QA for visual and interaction behavior.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript, Node.js built-in test runner, in-app Browser.

---

### Task 1: Product structure contract

**Files:**
- Create: `product.test.js`
- Test: `product.test.js`

- [ ] **Step 1: Write failing structural tests**

Test that the page links `product.css` and `product.js`, contains one product hero, one three-part system section, exactly five `.product-feature` articles, a three-step setup timeline, a local `#product-waitlist` CTA, an accessible mobile menu, and no `.cine-track` or dead `href="#"` links. Test that conflicting legacy phrases are absent.

- [ ] **Step 2: Verify the tests fail**

Run: `node --test product.test.js`

Expected: failures for the missing dedicated assets and new structural selectors.

### Task 2: Semantic product page

**Files:**
- Modify: `product.html`
- Test: `product.test.js`

- [ ] **Step 1: Replace the legacy page body**

Create semantic `header`, `main`, `section`, `article`, `figure`, `details`, `form`, and `footer` elements matching the approved design. Retain all five features and current placeholder image URLs. Add `loading="lazy"` and `decoding="async"` below the hero.

- [ ] **Step 2: Correct product copy**

Use Queen/King and 8–16 inch compatibility, local-by-default processing language, hub-based processing, movement/sleep-pattern sensing language, and a qualified cover-hygiene heat-cycle description.

- [ ] **Step 3: Run the structural tests**

Run: `node --test product.test.js`

Expected: HTML structure tests pass; JavaScript behavior tests may remain pending until Task 4.

### Task 3: Product visual system

**Files:**
- Create: `product.css`
- Test: `product.test.js`

- [ ] **Step 1: Add the shared product shell**

Define `--product-shell`, use it for the ribbon and every product section, cap desktop width, and switch to one mobile gutter below 960px.

- [ ] **Step 2: Implement section layouts**

Build the asymmetric hero, open three-part system stage, alternating feature chapters, setup timeline, specification index, comparison rows, FAQ layout, assurance band, integrated CTA, and simplified footer.

- [ ] **Step 3: Implement responsive and reduced-motion states**

At 720px, show the menu button, stack content, keep the render below the ribbon, remove horizontal overflow, and disable reveal transforms for reduced motion.

- [ ] **Step 4: Run the structural tests**

Run: `node --test product.test.js`

Expected: CSS contract tests pass.

### Task 4: Product interactions

**Files:**
- Create: `product.js`
- Test: `product.test.js`

- [ ] **Step 1: Add mobile navigation behavior**

Toggle `aria-expanded` and `.is-open`; close the menu on Escape, link activation, and resize above 720px.

- [ ] **Step 2: Add reveal behavior**

Use `IntersectionObserver` for `[data-reveal]`, with an immediate-visible path when reduced motion is requested or the observer is unavailable.

- [ ] **Step 3: Preserve waitlist behavior**

Validate email, submit `{ email, source: "Product" }` to `/api/waitlist`, expose sending, success, and retry states, and avoid `window.alert()`.

- [ ] **Step 4: Run product tests**

Run: `node --test product.test.js`

Expected: all product tests pass.

### Task 5: Regression and visual QA

**Files:**
- Verify: `product.html`
- Verify: `product.css`
- Verify: `product.js`
- Verify: `styles.css`

- [ ] **Step 1: Run all repository tests**

Run: `node --test product.test.js support.test.js landing.test.js`

Expected: zero failures.

- [ ] **Step 2: Validate desktop rendering**

Open `http://localhost:4173/product.html` at the default desktop viewport. Verify page identity, hero CTA visibility, shell alignment, five feature chapters, FAQ interaction, waitlist validation, and clean console output.

- [ ] **Step 3: Validate mobile rendering**

Test 500px and 390px widths. Verify the menu opens/closes, no horizontal clipping exists, the hero starts below the ribbon, media frames crop safely, and the page remains readable.

- [ ] **Step 4: Verify restore point**

Confirm the SHA-256 hashes of the backup copies still match the original pre-redesign checkpoint and review `git diff -- product.html product.css product.js product.test.js`.


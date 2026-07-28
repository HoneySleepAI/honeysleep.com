# Landing page interactive product console design

## Goal

Replace the current `Engineered for the whole night.` and `Quiet intelligence, built in.` sections with one shorter, more distinctive product experience.

The redesign must align each claim with a relevant image, reduce repeated feature lists, and make HoneySleep feel like a premium sleep product rather than a generic technology website.

## Current problem

The landing page currently uses two long variations of the same split layout:

- `.landing-proof` layers two tall images beside four text rows.
- `.engineering` places an image mosaic beside five more text rows.
- The image and copy heights do not align consistently.
- The repeated left-image/right-copy pattern makes the page feel longer than its content justifies.
- Several ideas appear twice, especially temperature adaptation and local processing.

## Approved direction

Merge both sections into one interactive product console. A large cinematic image is the visual anchor, and a compact set of feature controls changes the active image and explanation.

This is intentionally not a conventional bento grid. The product imagery becomes the interface, which gives the section a structure specific to HoneySleep.

The approved brand expression is warm at first glance and precise on interaction:

- Warm bedroom photography carries desire and comfort.
- Deep charcoal framing carries the premium product feel.
- Blue and amber are reserved for temperature state and active-control feedback.
- Technical detail appears only when a visitor chooses to inspect it.

## Page position and flow

The revised landing-page sequence is:

1. Landing hero
2. Interactive product console
3. `A better night, in rhythm.`
4. Audience section
5. Remaining evidence and conversion sections

Move `id="product"` from `.night-story` to the new product console so the existing `See How It Works` hero link lands on the new product explanation. Do not leave duplicate `product` IDs.

## Approved content

### Section header

- Eyebrow: `Quiet intelligence, built in.`
- Heading: `Engineered for the whole night.`
- Introduction: `Two temperature zones adjust independently as the night changes. Sound, bedside controls, and local processing stay close and out of the way.`

### Interactive stories

#### 01 Your side. Their side.

Copy:

> Cool on the left. Warm on the right. Each side adjusts on its own as the night changes.

Primary image: `images/feature-temp.jpg`

#### 02 No midnight corrections.

Copy:

> Body temperature shifts while you sleep. HoneySleep makes small changes before you need to.

Primary image: `images/product-front.jpg`

#### 03 Sound, minus the earbuds.

Copy:

> Play white noise or calming audio through the cover. Nothing in your ears. Nothing else to charge.

Primary image: `images/feature-sound.jpg`

#### 04 Less phone by the bed.

Copy:

> Set the night, dim the light, and see your morning summary on the bedside companion.

Primary image: `images/feature-companion.jpg`

#### 05 Your sleep stays in the room.

Copy:

> Core processing runs on the local hub, not on a remote server.

Primary image: `images/feature-privacy.jpg`

### Proof rail

Show four concise supporting claims below the interactive stage:

1. `Quiet by design` — `Built for bedroom use.`
2. `No monthly plan` — `Core features stay useful.`
3. `Your mattress stays` — `A smart cover, not a replacement bed.`
4. `Easy-care cover` — `Detachable, washable, with a heat-assisted refresh cycle.`

Do not publish `30 dB at one metre` in this landing-page rail until the acoustic specification is reconciled. `product.html` currently presents the value as final, while `knowledge.json` says the final verified specification is still pending. Once verified, the first proof item may use `30 dB at one metre` instead of `Quiet by design`.

## Copy standards

The approved copy follows these constraints:

- Use concrete bedroom language instead of abstractions such as `five systems working together in the background`.
- Connect each feature to something a sleeper notices or avoids.
- Keep each explanation to one or two short sentences.
- Vary sentence rhythm rather than giving every feature the same polished feature-benefit pattern.
- Avoid generic terms such as `seamless`, `innovative`, `elevated`, and `next-generation`.
- Do not add an extra campaign slogan above or below the approved heading.

## Desktop visual design

- Keep the section within the existing landing shell.
- Use a restrained two-part header: headline on the left and introduction aligned toward the lower right.
- Place the interactive stage below the header.
- Allocate approximately 70 percent of the stage width to imagery and 30 percent to controls and active copy.
- Use a fixed wide image frame with a consistent aspect ratio across every state.
- Keep the control column inside the same dark frame as the image so it reads as one product composition.
- Place the four proof items in a thin full-width rail below the stage.
- Use dividers and spacing rather than separate floating cards.
- Reduce the combined vertical footprint of the two existing sections by roughly half. At a 1440-pixel desktop viewport, the full console section should target approximately 900 to 1,100 pixels including outer spacing.

## Visual treatment

- Use deep charcoal and near-black surfaces already present in `landing.css`.
- Keep photography warm and tactile; do not recolor all imagery into the same blue technology palette.
- Use blue and amber only for active temperature cues, the selected control indicator, and restrained ambient light.
- Use one thin blue-to-amber line for the selected feature.
- Keep borders faint and corners consistent with the existing landing-page radius.
- Avoid glassmorphism, heavy glow, floating pills everywhere, large dashboard metrics, and decorative bento-card clutter.

## Interaction behavior

### Default state

- The first story, `Your side. Their side.`, is selected on load.
- Its image and copy are visible without requiring interaction.
- The selected control exposes `aria-selected="true"`.

### Switching stories

- Clicking, tapping, or keyboard-selecting a control updates the active image and description.
- The image crossfades over approximately 400 to 500 milliseconds.
- The incoming image may use a restrained two-to-three-percent scale settle.
- Copy fades over a shorter interval so the interface feels responsive.
- The stage height never changes between selections.
- There is no autoplay.
- There is no scroll hijacking or long sticky-scroll sequence.

### Keyboard behavior

- Controls use the tab pattern with a semantic `tablist`, `tab`, and `tabpanel` relationship.
- Left and right arrow keys move through the controls on desktop.
- Home and End move to the first and last controls.
- Focus remains clearly visible.

### Reduced motion

When `prefers-reduced-motion: reduce` is active:

- Image and copy changes are immediate.
- Scale effects are disabled.
- No information depends on animation.

## Mobile and tablet behavior

- Stack the header into one column.
- Keep the active image full width.
- Place feature controls immediately below the image as a horizontally scrollable selector.
- Keep the active description below the selector.
- Preserve a stable image aspect ratio and avoid a tall portrait crop.
- Render the proof rail as a compact two-by-two grid with dividers.
- Maintain at least 44-pixel interactive targets.
- Do not create a nested vertical scrolling region.

## Progressive enhancement and failure behavior

- Base HTML must contain all five feature headings and descriptions.
- Before JavaScript enhancement, render the default image and the feature copy as a readable compact list.
- The script adds an enhanced-state class only after it has successfully initialized the controls.
- If JavaScript fails, no copy disappears and the section remains understandable.
- If a secondary image fails to load, retain the most recent valid image or fall back to the default temperature image. Do not show a broken-image icon.
- Feature copy must still update when a secondary image fails.

## Component boundaries

### HTML

In `index.html`:

- Remove the existing `.landing-proof` section.
- Remove the existing `.engineering` section.
- Insert one `.product-console` section before `.night-story`.
- Move `id="product"` to `.product-console`.
- Include semantic controls, panels, images, proof items, and complete no-JavaScript content.

### CSS

In `landing.css`:

- Remove styles used only by `.landing-proof` and `.engineering` after confirming they have no other consumers.
- Add the product-console desktop, tablet, mobile, focus, fallback, and reduced-motion states.
- Reuse existing shell, typography, color, radius, and easing variables where appropriate.

### JavaScript

Create `landing-product-console.js`:

- Initialize only when a product-console root exists.
- Manage selected control and panel state.
- Support click, keyboard navigation, lazy image activation, and image-error fallback.
- Keep the module independent of navigation, waitlist submission, chat, and scroll-reveal behavior.
- Use plain JavaScript and no new dependency.

Load the module with `defer` from `index.html`.

### Tests

Update `landing.test.js` and add focused JavaScript tests if needed. Do not weaken existing unrelated landing-page assertions.

## Testing

### Automated structure tests

- Assert that `.landing-proof` and `.engineering` are removed.
- Assert that exactly one `.product-console` exists.
- Assert that the section owns `id="product"` and that `.night-story` does not.
- Assert that five controls and five corresponding panels exist.
- Assert that every control has a valid `aria-controls` target.
- Assert that the proof rail contains four items.
- Assert that all five approved images are referenced.

### JavaScript behavior tests

- The first story is selected by default.
- Clicking a control updates selected state and the visible panel.
- Arrow, Home, and End keys update focus and selection correctly.
- A missing secondary image falls back without hiding the selected copy.
- Initialization is safe when the section is absent.

### Visual verification

- Capture desktop at 1440 pixels wide.
- Capture tablet near the existing desktop-to-stack breakpoint.
- Capture mobile near 390 pixels wide.
- Capture the first, middle, and final feature states.
- Verify image crops, copy alignment, stable section height, proof-rail dividers, and spacing into `.night-story`.
- Confirm the new combined section is materially shorter than the two sections it replaces.

### Accessibility verification

- Verify heading order and meaningful image alternative text.
- Verify tab relationships and keyboard navigation.
- Verify visible focus indicators.
- Verify readable content with JavaScript disabled.
- Verify reduced-motion behavior.

## Success criteria

- The two repetitive split sections become one coherent product story.
- Every primary claim has a corresponding image.
- A visitor can understand the five core benefits without reading nine separate rows.
- Secondary proof remains visible without turning the section into a card grid.
- The section feels warm and premium before interaction and precise during interaction.
- The page becomes substantially shorter without hiding essential information.
- The experience remains usable with keyboard navigation, reduced motion, failed images, or failed JavaScript.
- No unverified acoustic claim is introduced on the landing page.

## Out of scope

- Redesigning the landing hero, night-story, audience, evidence, or footer sections.
- Changing the product page.
- Creating new photography or 3D assets.
- Adding a carousel, animation library, WebGL scene, or scroll-driven framework.
- Changing the waitlist flow or primary landing-page CTA.

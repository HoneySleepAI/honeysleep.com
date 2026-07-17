# Product page cinematic feature showcases

## Objective

Introduce cinematic scale into the redesigned product page without returning to the previous pinned multi-viewport sequence. Three visually expressive features become full-bleed, viewport-height poster scenes; the two explanation-heavy features remain editorial chapters.

The result must preserve all five features, the shared product shell, accessible motion fallbacks, and the current replaceable-rendering workflow.

## Selected direction

Use normal-scrolling full-bleed poster scenes. Each cinematic chapter occupies one viewport and releases naturally into the next section. No sticky track, long pinning, frame sequence, or scroll-progress JavaScript will be added.

The cinematic chapters are:

1. `01 / 05` — **Two sides. Two climates.**
2. `03 / 05` — **Below 30 dB. Designed for the bedroom.**
3. `04 / 05` — **Sound lives in the cover.**

The editorial chapters remain:

1. `02 / 05` — **Processing stays in the room.**
2. `05 / 05` — **A scheduled hygiene cycle.**

These selections reserve cinematic treatment for the most immediate sensory benefits: temperature, quiet, and sound. Local processing and hygiene remain easier to understand in the current image-and-copy format.

## Structural approach

Keep the existing semantic `article`, `figure`, `img`, `figcaption`, and copy elements. Add modifier classes instead of introducing a second feature component or replacing the current markup.

- Add `product-feature--cinematic` to features 01, 03, and 04.
- Add `product-feature--cinematic-right` to feature 03 so its copy anchors to the right side of the shared shell.
- Feature 01 copy anchors bottom-left.
- Feature 03 copy anchors bottom-right.
- Feature 04 copy anchors bottom-left.
- Features 02 and 05 retain the existing editorial grid and reverse behavior where applicable.

The cinematic modifier changes the existing feature inner container into a viewport stage. The media becomes a full-stage background while the copy remains positioned on the same `--product-shell` used by navigation, hero, specifications, CTA, and footer.

## Visual treatment

Each cinematic chapter uses:

- `min-height: 100dvh` on desktop and modern mobile browsers.
- Edge-to-edge imagery with `object-fit: cover`.
- An off-black atmospheric scrim that is strongest behind the copy and along the lower edge.
- A subtle vignette so placeholder renderings with inconsistent lighting still feel integrated.
- Warm-white display typography and the existing muted-teal accent.
- A headline capped at `12ch` and body copy capped at `55ch`.
- Generous lower padding so copy feels optically anchored rather than centered.

The existing visible replacement-frame note remains during the placeholder-rendering phase. It sits upper-right for left-anchored scenes and upper-left for the right-anchored scene so it does not compete with the headline or feature proof.

## Motion

Reuse the existing `IntersectionObserver` reveal system. No new animation library or scroll listener is needed.

When a cinematic scene enters:

- The image settles from `scale(1.035)` to `scale(1)`.
- The copy moves upward by 24 pixels while fading in.
- The transition lasts 800 milliseconds with the existing easing curve.
- Each scene animates once and remains settled.

This motion is intentionally scene-entry motion, not parallax or scroll-progress animation. Under `prefers-reduced-motion: reduce`, imagery and copy render immediately with no scale, translation, or smooth scrolling.

## Rendering replacement contract

Current imagery remains temporary. The cinematic system must not depend on the placeholder subject being centered or on any specific color palette.

- Keep explicit image width and height attributes.
- Keep meaningful product-context alternative text.
- Use feature-specific modifier selectors for `object-position` rather than inline styles.
- Keep the scrim and vignette independent from the bitmap.
- Preserve the existing image URLs until final renderings are available.
- Allow a future rendering swap to require only the image source, intrinsic dimensions, alt text, and—when necessary—one CSS `object-position` adjustment.

## Responsive behavior

At 720 pixels and below:

- Each cinematic feature remains a full-screen background scene.
- The stage uses `min-height: 100svh` as a fallback and `min-height: 100dvh` inside an `@supports` enhancement.
- Copy remains inside the same mobile gutter as the ribbon and other product content.
- Both left- and right-anchored desktop copy blocks become full-width, left-aligned mobile copy blocks near the lower edge.
- The scrim becomes stronger behind the entire lower half to protect readability over unknown renderings.
- Headlines use the existing mobile display scale and must not clip at 390 pixels.
- The rendering note stays above the copy and inside the safe gutter.

The cinematic scenes must not introduce horizontal overflow or obscure the contained mobile navigation.

## Accessibility and semantics

- Preserve the current heading order and article semantics.
- Preserve image alternative text and visible captions.
- Do not render marketing copy as image text.
- Do not add autoplay media, sound, or keyboard-dependent interactions.
- Ensure foreground text maintains sufficient contrast through the scrim regardless of placeholder image brightness.
- Keep reduced-motion behavior static and immediate.

## Scope boundaries

This change affects only the five-feature chapter section in `product.html`, the related product-specific styles in `product.css`, and product structure tests in `product.test.js`.

It does not change:

- The product hero, system overview, setup, proof, FAQ, assurance, CTA, or footer.
- Product copy beyond small line-break or placement adjustments needed for the cinematic layout.
- Waitlist behavior or mobile navigation behavior.
- Shared `styles.css`.
- The number or order of product features.
- The current backup checkpoint.

## Testing and acceptance criteria

Automated tests must verify:

- Exactly five feature chapters remain.
- Exactly three feature chapters use `product-feature--cinematic`.
- Features 01, 03, and 04 are the cinematic chapters.
- Feature 03 uses the right-anchored cinematic modifier.
- Cinematic CSS uses a viewport-height stage and full-bleed media.
- Reduced-motion rules remove cinematic transforms and transitions.
- No legacy `cine-track`, sticky frame stack, or dead link returns.

Browser verification must cover the default desktop viewport, 500 pixels, and 390 pixels. It must confirm:

- Each selected chapter reads as one full-screen scene.
- Copy edges align with the shared shell.
- Image crops remain usable with the current temporary renderings.
- Headlines, proof labels, and replacement notes remain readable.
- All five feature chapters are present in the correct order.
- No horizontal overflow or console errors appear.
- Reduced-motion users receive static content.

# Product page cinematic dissolve transitions

## Objective

Smooth the visual handoff between editorial feature chapters and the new full-screen cinematic chapters. The transition must remove the current hard section boundary without introducing sticky scrolling, parallax, negative-margin layout overlap, or new JavaScript.

## Selected direction

Use an inset soft-dissolve bridge at the top and bottom of every cinematic chapter.

- The top bridge continues the product page’s off-black surface before gradually revealing the full-bleed rendering.
- The bottom bridge gradually returns the rendering to the same off-black surface before the next chapter begins.
- Consecutive cinematic chapters pass through the same neutral surface, avoiding a hard image-to-image cut.
- A one-pixel visual overlap removes antialiasing seams without changing document flow.

The page continues to use normal scrolling. Section heights, chapter order, copy position, and image replacement contracts stay unchanged.

## Layering model

Use `::before` and `::after` on `.product-feature--cinematic` as the transition bridges.

- The cinematic media remains at `z-index: 0`.
- The top and bottom bridge layers use `z-index: 1`.
- Copy and visible rendering notes remain at `z-index: 2`.
- Bridge layers use `pointer-events: none`.
- The cinematic article retains `isolation: isolate` and `overflow: hidden`, so transition layers cannot affect neighboring interactions or create overflow.

The existing media vignette and directional copy scrim remain in place. The new bridge layers handle only section boundaries and do not replace the readability scrims.

## Visual treatment

Add a cinematic bridge custom property:

```css
--product-cinematic-bridge: clamp(110px, 15vh, 170px);
```

Desktop top bridge:

- Starts fully off-black at the first pixel of the cinematic chapter.
- Holds that tone briefly to visually continue the previous section.
- Fades to transparent across the configured bridge depth.
- Uses `linear-gradient(to bottom, var(--product-bg) 0%, rgba(7, 9, 9, 0.94) 18%, rgba(7, 9, 9, 0.56) 52%, transparent 100%)`.

Desktop bottom bridge:

- Mirrors the top bridge.
- Fades from transparent to fully off-black at the final pixel of the scene.
- Uses `linear-gradient(to top, var(--product-bg) 0%, rgba(7, 9, 9, 0.94) 18%, rgba(7, 9, 9, 0.56) 52%, transparent 100%)`.

Both bridge layers use `position: absolute`, `inset-inline: 0`, and `height: var(--product-cinematic-bridge)`. Cinematic chapters remove the inherited `border-top` and use `margin-top: -1px` to prevent a visible seam.

The bridge is a tonal dissolve, not a blurred overlay. It must not soften typography, reduce image sharpness, or create a glass effect.

## Motion timing

The dissolve bridge itself remains static within each scene. Smoothness comes from the scroll revealing the gradient while the existing scene-entry motion settles.

- Cinematic image settling remains 800 milliseconds.
- Cinematic copy opacity and translation remain 800 milliseconds.
- Both use `var(--ease-out)`.
- No bridge opacity animation, scroll listener, or scroll-progress calculation is added.

This keeps transitions predictable and avoids frame-rate dependence on long pages.

## Responsive behavior

At 720 pixels and below, redefine the bridge depth:

```css
--product-cinematic-bridge: clamp(84px, 12svh, 120px);
```

- The bridge stays inside the full-screen scene.
- Copy remains above the bottom bridge layer and inside the mobile shell.
- Rendering notes remain above the top bridge layer and below the fixed ribbon clearance.
- The existing mobile lower-half readability scrim remains stronger than the bridge.
- The bridge must not change the verified scene height, shell alignment, menu behavior, or zero-overflow contract at 500 and 390 pixels.

## Reduced motion

Reduced-motion mode keeps the static top and bottom gradients because they are visual surfaces, not animation. Existing reduced-motion rules continue to remove image scale, copy translation, and transition duration.

No separate motion override is required for the bridge because the bridge itself has no transition or animation declarations.

## Scope boundaries

This change modifies only:

- `product.css` — cinematic boundary layers, bridge sizing, border removal, and seam prevention.
- `product.test.js` — bounded assertions for the dissolve bridge contract.

It does not modify:

- `product.html` or feature selection.
- `product.js` or reveal logic.
- `styles.css`.
- Cinematic image sources, crop rules, copy, notes, or alt text.
- Hero, system, setup, proof, FAQ, assurance, CTA, or footer sections.
- The backup checkpoint.

## Testing and acceptance criteria

Automated tests must verify:

- `.product-feature--cinematic` removes `border-top` and uses `margin-top: -1px`.
- Desktop cinematic scenes define `--product-cinematic-bridge: clamp(110px, 15vh, 170px)`.
- Cinematic `::before` and `::after` layers are positioned at the top and bottom, use the bridge depth, sit at `z-index: 1`, and ignore pointer events.
- The top bridge fades from `var(--product-bg)` to transparent.
- The bottom bridge fades from transparent to `var(--product-bg)`.
- The 720-pixel media query redefines the bridge to `clamp(84px, 12svh, 120px)`.
- Existing cinematic image and copy timing remains 800 milliseconds.
- No sticky cinematic section, scroll listener, legacy cinematic track, or new JavaScript is introduced.

Browser verification must confirm:

- Editorial-to-cinematic boundaries no longer show a hard line or sudden image cut.
- Cinematic-to-editorial and cinematic-to-cinematic boundaries dissolve through the same off-black tone.
- Copy and rendering notes stay above bridge layers.
- Desktop, 500-pixel, and 390-pixel layouts retain prior height, alignment, crop, navigation, console, and overflow results.
- Reduced-motion users retain static readable scenes.

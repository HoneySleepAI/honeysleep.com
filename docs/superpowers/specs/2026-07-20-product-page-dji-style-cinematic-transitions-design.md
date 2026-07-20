# Product Page DJI-Style Cinematic Transitions

## Objective

Replace the current static edge gradients and visible feature separators with reversible, scroll-progress-driven cinematic transitions inspired by DJI product storytelling.

The result must feel smooth when scrolling both down and up. Cinematic images and copy should enter, hold, and leave within one continuous dark stage without exposing a border line or a wide black transition band.

## Reference Findings

The supplied DJI Mavic 4 Pro regional URL redirects to a regional 404 in the current environment. The official DJI Mavic 3 Pro page uses the same product-story system and provides an accessible reference for the transition mechanics.

The observed DJI pattern is:

- A full-viewport sticky stage remains fixed while its parent supplies scroll distance.
- Media frames occupy the same viewport-sized layer instead of being separated by bordered sections.
- Frame and copy opacity are controlled by scroll progress, so reversing scroll reverses the transition.
- The stage background remains continuous black.
- No static boundary gradient or horizontal section border is used between cinematic moments.

HoneySleep will adopt the transition principles, not DJI's exact timing, canvas sequence, navigation, or visual assets.

## Selected Direction

Use GSAP ScrollTrigger for reversible scroll-progress animation and CSS sticky positioning for each cinematic scene.

- Every cinematic article becomes a scroll runway.
- Its existing `.product-feature__inner` becomes a sticky `100dvh` stage.
- Media, rendering note, and copy remain layered inside that stage.
- A scrubbed GSAP timeline fades and subtly settles the media and copy during entry and exit.
- The middle of the runway holds the complete scene without motion.
- The current article-level top and bottom dissolve pseudo-elements are removed.
- The inherited feature `border-top` is removed from all five feature chapters.
- Editorial chapters remain normal scrolling sections and preserve their existing layouts.

## Progressive Enhancement

The page must remain complete if GSAP does not load.

- Normal CSS renders each cinematic article as a static `100dvh` scene.
- Sticky runway sizing and scroll-controlled initial states activate only after JavaScript adds a `has-cinematic-scroll` class to `.product-page`.
- If the GSAP import fails, the class is not added and the static layout remains visible.
- No content may begin hidden solely because JavaScript is expected to run.

## Dependency Strategy

Add `gsap` version `3.15.0` as an exact npm dependency without a caret or tilde.

`product.js` will dynamically import GSAP and ScrollTrigger from the locally installed package. The existing Express static server already serves the project directory, so the browser can load the local module without a third-party CDN.

No remote animation script, scroll listener, or custom requestAnimationFrame loop will be introduced.

## Layout Contract

### Desktop

- Enhanced cinematic article height: `150dvh`.
- Sticky stage: `position: sticky`, `top: 0`, `min-height: 100dvh`, and `height: 100dvh`.
- Stage media remains full bleed.
- Copy and rendering notes retain the approved shell alignment and z-index order.
- No negative overlap between separate articles is required.

### Mobile

- Enhanced cinematic article height: `135svh` to avoid excessive scroll dwell.
- Sticky stage uses `100svh`, with the existing `100dvh` support override where appropriate.
- The 30 dB rendering retains `object-fit: contain` and `object-position: center 42%` so all four fans remain understandable.
- Copy remains inside the mobile shell and must not collide with the ribbon or the next scene.

### Static and Reduced Motion

- Static scenes remain `100dvh` on desktop and `100svh` on mobile.
- Reduced-motion mode disables the enhanced runway and ScrollTrigger setup.
- Images and copy render immediately at final opacity and transform.

## Scroll Timeline Contract

Each cinematic article receives one GSAP timeline tied to its own ScrollTrigger.

- The timeline is scrubbed so its state follows scroll position in both directions.
- Entry phase: media opacity and scale settle into place; copy opacity and vertical offset settle slightly later.
- Hold phase: media and copy remain fully visible and stationary.
- Exit phase: copy fades first, followed by media fading toward the shared page background.
- The transition uses opacity and transform only.
- The timeline must not animate layout properties, border colors, gradient stops, width, or height.

Initial timing targets:

- ScrollTrigger scrub smoothing: `0.65` seconds.
- Entry: first 18 percent of scene progress.
- Hold: 18 to 78 percent.
- Exit: final 22 percent.
- Media scale range: `1.025` to `1`.
- Copy translation: 24 pixels.

If browser QA reveals a functional defect such as clipped content or an inaccessible scroll trap, any timing change requires a new failing regression test before adjustment. Aesthetic retuning alone does not change these approved values.

## Interaction With Existing Reveals

GSAP owns cinematic media and copy when enhanced scroll is active.

- Cinematic descendants are excluded from the one-shot IntersectionObserver reveal flow.
- Editorial sections keep the existing reveal behavior.
- Reduced-motion and static fallback paths mark cinematic content visible immediately.
- Navigation, waitlist behavior, and other page scripts remain unchanged.

## Layering

The existing corrected layer order remains:

- Image: `z-index: -1` inside the isolated article stage.
- Media readability scrims: `z-index: 0`.
- Copy and rendering notes: `z-index: 2`.
- Product ribbon remains above page content.

The removed article-level gradient bridges no longer occupy layer 1. No replacement border or overlay line is added.

## Scope

Expected implementation files:

- `package.json` and lockfile: add pinned GSAP dependency.
- `product.css`: remove feature borders and bridge gradients; add progressive sticky runway styles.
- `product.js`: load and configure GSAP ScrollTrigger; preserve existing navigation, reveal, and waitlist logic.
- `product.test.js`: replace static bridge assertions with bounded sticky, dependency, timing, fallback, and no-border contracts.

`product.html` remains unchanged. Existing cinematic classes provide every required hook. Feature order, copy, image sources, alt text, IDs, and the five-chapter structure remain unchanged.

The saved product-page backup must remain untouched.

## Testing

Automated tests must verify:

- All five feature chapters remain present and in the same order.
- `.product-feature` no longer produces a top border.
- Static article-level cinematic bridge pseudo-elements and bridge custom properties are removed.
- Enhanced sticky/runway styles are gated by `has-cinematic-scroll`.
- Desktop and mobile runway heights are bounded and the sticky stage is `100dvh` or `100svh` as specified.
- GSAP and ScrollTrigger are locally imported and registered.
- Every cinematic article receives a scrubbed reversible timeline.
- Timeline values animate opacity and transform only.
- Cinematic nodes do not also run through the one-shot reveal observer.
- Reduced-motion mode skips enhanced scroll behavior.
- There is no `window.addEventListener('scroll', ...)` or custom scroll-progress loop.

Browser QA must verify:

- Scrolling down and up through every cinematic entry and exit is visually reversible.
- Feature 03 to feature 04 has no horizontal line, static dark band, flash, or sudden image cut.
- Cinematic to editorial boundaries reveal the shared background without a border.
- Copy remains readable throughout its visible phase.
- Desktop, 500-pixel, and 390-pixel layouts have no horizontal overflow.
- The 30 dB scene still shows all four fans at 390 pixels.
- Mobile navigation opens and closes with Escape.
- Reduced-motion scenes are static and readable.
- Browser console warnings and errors remain empty.

## Acceptance Criteria

The change is complete when the product page behaves like a continuous cinematic stage rather than a stack of bordered posters, and the transition remains smooth and predictable in either scroll direction without changing the five-feature narrative or existing content alignment.

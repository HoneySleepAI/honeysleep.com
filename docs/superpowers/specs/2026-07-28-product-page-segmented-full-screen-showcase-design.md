# Product Page Segmented Full-Screen Cinematic Showcase

## Objective

Redesign the product feature sequence so it behaves like a DJI-style full-screen product story rather than a stack of independently animated articles.

The showcase must give each cinematic scene a clear entry, a readable hero hold, and a smooth reversible transition. It must also release completely around normal-flow sections so fixed or pinned media never overlays editorial content.

## Approved Direction

Use segmented cinematic runways.

- Feature 01 becomes a self-contained full-screen cinematic runway.
- Feature 02, “Processing stays in the room,” remains a normal-flow editorial section outside every runway.
- Features 03–06 share one pinned full-screen stage and one coordinated master timeline.
- The second runway releases before the “Thoughtful details” section enters.
- The product navigation and top ribbon remain visible throughout.
- Mobile keeps the cinematic interaction with shorter scroll distances and lighter motion.

This structure preserves the editorial break while giving the contiguous 03–06 sequence the continuity of one cinematic story.

## Core Boundary Rule

No cinematic layer may be globally fixed to the page.

Each stage is owned by a bounded runway. Pinning starts only when that runway reaches the usable viewport beneath the persistent header stack and ends before the following normal-flow section enters that space. Once a runway ends, its stage no longer participates in viewport layering.

The normal feature 02 and all content after feature 06 must remain outside the cinematic wrappers. This structural separation is the primary protection against overlays.

## Page Structure

The existing feature copy, headings, images, alt text, notes, and reading order remain the source of truth.

The feature sequence will be organized as:

1. Product-features introduction in normal flow.
2. Runway A containing feature 01.
3. Feature 02 in normal flow.
4. Runway B containing features 03, 04, 05, and 06.
5. Product details and the remaining page in normal flow.

Runway B contains one viewport-sized stage with four scene layers. The runway supplies scroll distance while the stage remains pinned. Scene layers occupy the same visual coordinate space instead of appearing as vertically separated panels.

The semantic articles remain in DOM order. Cinematic absolute positioning activates only after enhancement succeeds, so static and non-JavaScript rendering remains complete and readable.

## Viewport and Header Contract

The navigation and product ribbon remain visible as requested.

The cinematic stage begins beneath the complete persistent header stack and occupies the remaining viewport height. Its layout uses a measured header offset exposed to CSS and refreshed when the viewport or header geometry changes.

- Desktop stage height: usable `100dvh` minus the persistent header stack.
- Mobile stage height: usable dynamic viewport height minus the persistent header stack.
- Stage content remains inside the existing product shell safe area.
- Media may be full bleed within the stage, but copy and rendering notes must not collide with the header, browser chrome, or viewport edges.

## Runway A: Feature 01

Feature 01 receives a dedicated full-screen presentation using the same visual language as Runway B.

Its scroll sequence is:

1. Enter and settle into the full-screen composition.
2. Hold the complete image and copy as a clear hero moment.
3. Fade and release before feature 02 enters the cinematic viewport area.

Runway A does not remain pinned across feature 02 and does not share a timeline with Runway B.

## Runway B: Features 03–06

Feature 03, “30 dB. Designed for the bedroom,” is the opening frame of the main showcase. It must reach a complete, stable hero state and remain readable before any transition toward feature 04 begins.

Features 03–06 are controlled by one master GSAP timeline tied to one ScrollTrigger instance for the runway. The timeline owns:

- active scene state;
- media crossfades and restrained scale movement;
- copy entry, hold, and exit;
- rendering-note visibility;
- forward and reverse scroll behavior;
- final release into the product-details section.

Separate article-level ScrollTriggers must not compete inside Runway B.

## Scene Timing and Motion Language

Each scene receives approximately one viewport of scroll distance on desktop. Exact distances may be tuned during browser verification without changing the three-phase contract.

Each scene has three phases:

1. **Entry:** Incoming media fades forward with a restrained scale settle. Copy follows with a short masked vertical reveal.
2. **Hero hold:** Media and copy remain substantially still and fully readable.
3. **Transition:** Copy exits first. Outgoing media subtly darkens and recedes while the incoming scene crossfades into the same stage.

The transition must use opacity and transform rather than animated layout properties. It must not expose a white gap, horizontal separator, empty black band, or abrupt cut between scenes.

Scrolling upward reverses the timeline and restores the preceding scene predictably. The interaction uses scrubbed progress without hard scroll snapping.

Motion remains restrained: small scale changes, short copy travel, and long readable holds. The result should feel cinematic rather than busy.

## Scene Composition

Each scene preserves its approved media, text, alignment intent, and rendering note.

- Media fills the stage with scene-specific `object-fit` and focal-position rules.
- Readability scrims are scene-local and transition with their scene.
- Copy alternates between the established left and right compositions where applicable.
- The 30 dB image must remain understandable and keep all four fans visible on narrow screens.
- The stage uses a continuous dark visual field so crossfades feel like one sequence.

No scene may remain visibly layered over the normal feature 02 or the product-details section.

## Mobile Behavior

Mobile retains the pinned cinematic showcase.

- Runway scroll distances are shorter than desktop.
- Scale movement and copy travel are reduced.
- Copy uses the compact mobile composition and remains readable without covering the key image subject.
- The header and ribbon remain visible.
- Dynamic viewport units and refreshed measurements prevent browser-chrome changes from clipping the stage.
- The sequence remains reversible and must not create a scroll trap.

If a narrow or short viewport cannot safely display a scene’s media and copy simultaneously, readability takes priority: motion is reduced and the composition may use a stronger scrim or more conservative media crop.

## Progressive Enhancement and Failure Handling

The default document remains normal flow and readable.

- Cinematic layering and runway sizing activate only after GSAP and ScrollTrigger load, required scene elements are present, and controller setup succeeds.
- Missing scene media, copy, or rendering notes abort enhancement for the affected runway rather than hiding content.
- If GSAP import or initialization fails, the page removes the enhancement class and keeps static feature articles visible.
- Reduced-motion users receive static readable feature panels without pinned scrub animation.
- Page lifecycle cleanup removes all runway timelines, ScrollTriggers, temporary inline animation state, and enhancement classes.
- Re-entry from the back-forward cache may safely initialize the controllers again.

Runway A and Runway B have isolated controllers and cleanup. A failure in one runway must not leave the other runway’s content hidden.

## Controller Boundaries

The cinematic implementation will be divided into focused units:

- A scene-query helper validates and returns a runway’s media, image, copy, and note elements.
- A header-measurement helper updates the shared stage-offset value.
- A single-scene controller owns Runway A.
- A multi-scene master controller owns Runway B.
- A cleanup coordinator handles page lifecycle and failed initialization.

The existing reveal observer continues to own normal editorial sections. Cinematic descendants are excluded from one-shot reveal behavior while enhanced animation is active.

## Accessibility

- DOM and reading order follow feature order 01 through 06.
- All headings, paragraphs, image alternatives, and rendering notes remain available without animation.
- Animation does not trap keyboard focus or intercept wheel/touch input.
- The experience does not require precise scroll snapping.
- Reduced-motion mode removes scrubbed motion and exposes content immediately.
- Decorative scrims and transition layers remain hidden from assistive technology.

## Automated Testing

Tests must verify:

- Feature order and user-owned copy remain unchanged.
- Feature 02 is outside both cinematic runways.
- Features 03–06 belong to one shared runway and preserve their order.
- Product details remain outside the second runway.
- Enhanced stage positioning is scoped to runway wrappers and never globally fixed.
- The stage accounts for the persistent header offset.
- Runway B creates one coordinated ScrollTrigger timeline rather than one timeline per scene.
- Feature 03 includes a stable hero-hold interval before feature 04 begins.
- Timeline animation is limited to opacity and transforms.
- Reverse scrolling is supported by scrubbed timeline progress.
- Failed setup and reduced-motion paths keep every feature visible.
- Cleanup reverts both runway controllers and removes the enhancement state.
- Mobile rules retain the bounded full-screen stage with shorter runway distances.

Existing navigation, waitlist, explorer, and unrelated landing-page tests must continue to pass. The known test expectation that conflicts with the newer user-owned local-processing copy must be updated to the current copy rather than reverting `product.html`.

## Browser Verification

Verify at desktop and mobile sizes:

- Scene 01 enters, holds, exits, and fully releases before feature 02.
- Feature 02 scrolls normally with no cinematic media or copy over it.
- Scene 03 opens Runway B as a complete full-screen “30 dB” hero.
- Scenes 03–06 crossfade within one stable stage with clear holds.
- Reverse scrolling restores each preceding state smoothly.
- Runway B releases before “Thoughtful details” enters.
- Navigation and ribbon remain visible and consistent with other pages.
- No white flash, black spacer band, separator line, horizontal overflow, clipped copy, or scroll trap appears.
- The 30 dB scene keeps all four fans legible at a 390-pixel viewport width.
- Reduced-motion rendering is static and complete.
- Browser console warnings and errors remain empty.

## Scope

Expected implementation files:

- `product.html`: group the existing articles into the two approved runway structures without changing user-owned copy.
- `product.css`: replace the current article-local enhanced layout with bounded runway and shared-stage styles.
- `product.js`: replace independent per-article timelines with isolated Runway A and master Runway B controllers.
- `product.test.js`: update structural, timing, fallback, cleanup, and boundary regression coverage.
- `landing.test.js`: align the outdated copy expectation with the current user-owned product copy if that remains the only unrelated full-suite failure.

The already completed shared ribbon sizing and border-blur changes remain in scope for verification but do not need redesign.

## Non-Goals

- Replacing product imagery or rewriting product copy.
- Hiding the navigation or ribbon during the showcase.
- Turning feature 02 into a cinematic scene.
- Applying full-screen pinning to the product-details, setup, proof, waitlist, or footer sections.
- Reproducing DJI assets, source code, or exact timing.
- Introducing canvas frame sequences, WebGL, scroll snapping, or a custom request-animation-frame scroll engine.

## Acceptance Criteria

The work is complete when the product page delivers two bounded full-screen cinematic runways, with features 03–06 behaving as one continuous showcase, while every normal-flow section remains completely free of cinematic overlays.

The “30 dB” scene must remain present as a clear full-screen hero when scrolling begins, transitions must reverse smoothly, the persistent header must remain visible, and both JavaScript failure and reduced-motion paths must preserve readable content.

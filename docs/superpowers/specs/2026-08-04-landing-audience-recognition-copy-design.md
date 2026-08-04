# Landing audience recognition section

## Goal

Make the five-user section immediately relevant to low-intent landing-page visitors. The visitor should understand the audience fit and desired outcome in one passive scan, without clicking tabs, hovering panels, or opening hidden copy.

## Approved direction

Use a zero-click recognition wall. Keep the existing dark, cinematic HoneySleep visual language, but replace the interactive accordion with five simultaneously visible image scenes. Each scene contains only a short audience context label and an outcome-led headline. A shared product promise follows the wall instead of repeating a solution explanation inside every scene.

## Content

Section heading:

> Every sleeper is different. Your bed should know that.

Supporting line:

> HoneySleep adapts to different bodies, different temperatures, and different reasons for needing a better night.

Scene copy:

| Context | Headline | Supporting line |
| --- | --- | --- |
| Two sleepers | Comfort, on both sides. | Independent temperature zones let each person sleep at the temperature that feels right. |
| Hot sleepers | Cool through the night. | HoneySleep responds as your body warms, helping you stay comfortable without adjusting the thermostat. |
| Demanding days | Wake ready for what comes next. | A steady sleep environment protects the uninterrupted rest that clear, focused mornings depend on. |
| Menopause | Comfort through changing nights. | Responsive cooling helps maintain a comfortable sleep environment as your temperature changes. |
| Athletic recovery | Recovery that continues overnight. | A consistent sleep climate supports the deep rest your body depends on after training. |

Closing line:

> Different needs. One cover that adapts.

## Layout

### Desktop

- Preserve the section anchor and semantic section structure.
- Keep the heading left aligned above the wall.
- Show all five scenes at once in an image-led horizontal recognition wall.
- Use one shared accent color for context labels.
- Keep copy readable at rest. No hover-only or click-only content.
- Use one shared closing promise below the wall.

### Mobile

- Stack all five scenes vertically in the same order.
- Keep every scene readable without horizontal scrolling or carousel controls.
- Use shorter image heights while preserving the text overlay and contrast gradient.
- Place the shared closing promise after the fifth scene.

## Interaction and accessibility

- Remove audience accordion buttons and `aria-expanded` state from this section.
- Scenes remain semantic articles with descriptive image alt text.
- Do not make the scene images clickable unless a real destination is added later.
- Preserve visible focus behavior for any future section-level CTA.
- Respect reduced-motion preferences for any entrance reveal inherited from the landing page.

## Claims and guardrails

- Keep the language outcome-led and composed rather than symptom-heavy or embarrassing.
- Do not introduce clinical claims about menopause, recovery, or sleep stages without supporting evidence.
- Avoid unsupported guarantees such as preventing hot flashes or finding a user's fastest route to deep sleep.
- Keep one idea per scene: audience fit first, product response second.

## Verification

- Update the landing markup and CSS without changing the `#whoitsfor` anchor.
- Update landing tests to assert five static scenes, approved copy, no accordion controls, and no horizontal-scroll requirement.
- Run the full Node test suite.
- Render desktop and mobile screenshots and verify that all five scenes, the heading, and the closing promise are readable at rest.

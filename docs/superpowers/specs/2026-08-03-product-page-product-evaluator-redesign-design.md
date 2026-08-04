# Product page product-evaluator redesign

## Objective

Redesign the HoneySleep product page for visitors who already know the product and are actively evaluating whether to buy it. Replace the current sensory, cinematic sequence with a detailed product evaluator that answers four purchase questions in order:

1. What does HoneySleep replace?
2. Why is it more complete than typical sleep-product categories?
3. How does each function work, and what evidence supports it?
4. Will it fit my bed, and what happens if I join the private preview?

The primary conversion remains the private-preview waitlist because public pricing and ordering are not yet available.

## Approved direction

- Remove the standalone product hero.
- Reuse the existing interactive product-system explorer as the first product experience.
- Lead with the positioning: "One system instead of four separate sleep products."
- Compare HoneySleep with product categories, not named competitors.
- Preserve the complete intended feature set without per-feature development-status labels.
- Reserve equal image slots for an ordinary hub chip panel and the HoneySleep hub chip panel. The images and hardware-specific annotations will be supplied later.
- Replace the email-only product waitlist with a short two-step form that captures email, mattress size, primary sleep problem, and purchase timing.
- Keep the current dark HoneySleep visual language, but reduce cinematic motion, oversized sensory copy, and long scroll holds.

## Conversion model

The page is an evaluator, not an awareness page. Every section must either establish product scope, prove a difference, remove a purchase objection, or move the visitor toward the waitlist.

The main CTA is "Check compatibility and join." It should scroll to the qualified waitlist form. A secondary "See the comparison" link moves to the category matrix. The CTA remains available through a compact sticky section navigation on desktop and a persistent bottom action on mobile.

The waitlist promise is specific: product availability, pricing, and early launch access. It must also state that no payment is required and that pricing will be shared before ordering.

## Page architecture

The final page order is:

1. Shared top ribbon and global navigation.
2. Product evaluator introduction and the existing interactive system explorer.
3. Product proof strip and compatibility CTA.
4. Category comparison matrix.
5. Complete feature evaluation sequence.
6. Ordinary hub versus HoneySleep hub hardware comparison.
7. Compatibility and three-step setup.
8. Technical specifications and ownership assurances.
9. Purchase-focused FAQ.
10. Two-step qualified waitlist.
11. Shared footer.

The page must not add a second promotional hero near the waitlist or repeat the same feature claims in multiple card grids.

## First viewport and existing explorer

The existing `.product-system` component remains the interaction source of truth. Preserve:

- `data-product-explorer` and its current JavaScript controller;
- the current perspective product rendering;
- the five current hotspots for the sleep companion, hub, bedside control, dual-side temperature, and integrated sound;
- the overlay title, description, fact list, status announcement, keyboard behavior, and failure fallback;
- existing image alternatives and focus behavior.

Move this component to the first page section. Do not build a second hotspot controller or replace `product-explorer.js` with a new interaction model.

The first section adds conversion context around the preserved explorer:

- Kicker: "The complete sleep system"
- H1: "One system instead of four separate sleep products."
- Definition: adaptive dual-side climate, local processing, integrated sound, and bedside control for the existing bed.
- Proof strip: two independent zones, local processing by default, integrated sound, and quiet bedroom operation.
- Compatibility note: private preview, US Queen, King, and California King, and 8-16 inch mattress depth.
- Primary action: "Check compatibility and join"
- Secondary action: "See the comparison"

The explorer must remain the dominant visual element. Supporting copy must not cover its hotspots or reduce the existing viewport below a usable interaction area.

## Sticky section navigation

Below the shared global navigation, add a compact product-local navigation with these destinations:

- Overview
- Compare
- Features
- Hub
- Specs
- FAQ
- Join waitlist

The current section is highlighted as the visitor scrolls. Every item is a normal anchor link so navigation remains usable without JavaScript. The mobile version may collapse the anchors but must keep the primary waitlist action visible in a stable bottom bar. The bar must not cover form controls, FAQ content, browser chrome, or the floating support control.

## Category comparison

Place the comparison immediately after the interactive evaluator, before long feature detail. Compare four columns:

- Typical cooling pad
- Typical smart mattress
- Typical sleep tracker
- HoneySleep

Rows cover:

- dual-side climate;
- automatic overnight adjustment;
- sleep insights;
- local core processing;
- offline core operation;
- integrated sleep sound;
- bedside controls;
- scheduled hygiene cycle;
- required subscription for core use.

Use qualified terms such as "varies," "some models," and "not typical" for categories. Do not imply that every product in a category has the same configuration. Highlight the HoneySleep column through background and type contrast, not exaggerated icons or unsupported superlatives.

The final category wording must be checked against current product-category evidence before public launch. Do not name competitors or publish time-sensitive competitor prices.

On narrow screens, transform each row into a readable capability block with HoneySleep shown first. Do not require horizontal scrolling to understand the result.

## Complete feature evaluation

Replace the cinematic runways and full-screen scene holds with a vertically readable feature evaluator. A sticky desktop index links to seven feature groups:

1. Dual-side climate
2. Local intelligence and privacy
3. Quiet hub operation
4. Integrated sound
5. Sleep companion and bedside controls
6. Scheduled hygiene cycle
7. Comfort, wake, care, and system details

Every primary feature uses the same evidence schema:

- **What it does:** the customer-visible function.
- **How it works:** the physical component or processing path that provides it.
- **Why it differs:** the limitation of a typical single-purpose category that HoneySleep addresses.
- **Key details:** verified specifications, compatibility, or operating facts.
- **Media:** the current approved rendering or a stable replacement slot with product-specific alternative text.

The index highlights the current feature as the visitor scrolls, but all feature content remains in document order and readable without interaction. On mobile, use a compact horizontally scrollable index or a menu that jumps to the same anchors. Do not hide the majority of the product story behind a single active tab.

The current primary feature media should be reused where it exists. Temporary remote placeholder photography must not remain in the final public page.

## Hub hardware comparison

After the complete feature sequence, add a dedicated hardware comparison section titled "See the difference inside the hub."

The section contains two equal image frames with matching aspect ratios and crops:

- Ordinary hub chip panel
- HoneySleep hub chip panel

During implementation, reserve stable image containers and annotation layers. Until the supplied assets arrive, preview builds may show clearly labeled neutral placeholders. Public launch must not show an empty frame or fabricated board rendering.

Below the images, reserve comparison rows for:

- processing architecture;
- thermal management;
- connectivity;
- expansion or accessory support.

Hardware-specific values, callouts, and superiority claims remain unset until the user provides the images and confirmed supporting details. The layout must not infer chip specifications from the imagery alone.

## Compatibility and setup

Answer fit questions before the final form:

- Sizes: US Queen, US King, and California King.
- Mattress depth: 8-16 inches.
- Base support: most adjustable bases.

Use a three-step setup sequence:

1. Fit the cover.
2. Connect the hub.
3. Place the companion.

Keep setup copy practical. Explain the action and required components without lifestyle language or unverified setup-time promises.

## Specifications and ownership assurances

Use open label-value rows for technical specifications, including:

- size and mattress-depth compatibility;
- temperature system range;
- mmWave movement and sleep-pattern sensing;
- quiet-operation target and measurement distance;
- local data processing by default;
- offline core adjustments;
- integrated sound;
- detachable electronics and machine-washable cover.

Exact acoustic wording must remain consistent with the latest verified product status. If 30 dB is still a target rather than a final production measurement, label it as a design target across the page rather than presenting it as a certified production result.

Place four ownership assurances beside the specifications:

- no subscription for core use;
- 30-night trial;
- two-year warranty;
- free US shipping.

Each assurance links to the existing detailed policy page.

## FAQ

Retain native `details` and `summary` controls. Prioritize purchase-stage questions:

- Why is there no subscription?
- What happens to my sleep data?
- Does it fit my mattress and adjustable base?
- How do I wash the cover?
- What happens during an internet or power outage?
- What is included in the system?
- When will pricing and ordering be available?

Remove duplicated answers when the same fact already appears in the compatibility block. The FAQ may add nuance, but it must not contradict the specification index.

## Qualified waitlist

Replace the product-page email-only form with a two-step progressive form.

Step 1, "Your sleep setup":

- mattress size: Queen, King, California King, or not sure;
- primary sleep problem: sleep temperature, different partner preferences, sleep tracking, too many bedroom devices, or other.

Step 2, "Your timing":

- purchase timing: within three months, three to six months, six to twelve months, or researching;
- email address.

The form must show progress, preserve answers when moving backward, validate each step inline, and keep keyboard focus on the first invalid field. Do not use browser alerts.

Submission extends the current `/api/waitlist` payload with:

```json
{
  "email": "visitor@example.com",
  "source": "Product",
  "mattressSize": "king",
  "sleepProblem": "partner-temperature",
  "purchaseTiming": "within-3-months"
}
```

The server validates the allowed values, writes the additional fields to the configured Feishu table, and preserves the current email validation and failure handling. If the additional Feishu columns are unavailable, the API must return a clear failure rather than silently discarding intent data.

The success state replaces the form in place and says that HoneySleep will email availability and pricing. It must not imply that the visitor reserved inventory or completed a purchase.

## Visual direction

- Preserve the current off-black, warm-white, and muted teal system.
- Keep Outfit and DM Sans unless the broader site typography changes separately.
- Use open sections, rules, tables, and label-value rows instead of repeated bordered cards.
- Keep display type for the page introduction only. Feature and specification headings use tighter, smaller scales suitable for evaluation.
- Use product renderings to show the actual system. Remove unrelated remote placeholder photography.
- Keep one dominant accent and one consistent cool-neutral gray family.
- Use stable image aspect ratios and responsive grid constraints so later rendering swaps do not shift the page.

## Motion and accessibility

Remove the current GSAP cinematic runway behavior and multi-viewport scroll holds from the product page. Retain restrained reveal motion only for normal-flow content, using opacity and transform. All content appears immediately under reduced motion or JavaScript failure.

Requirements:

- preserve semantic heading and feature order;
- provide a skip link to the main content;
- retain visible focus states;
- keep explorer hotspots keyboard accessible;
- use native tables or semantically equivalent comparison markup;
- expose inline form errors with `aria-describedby` and an appropriate live region;
- prevent sticky navigation and the mobile CTA from covering focused controls;
- keep meaningful alternative text on product imagery;
- avoid horizontal page overflow at 390 pixels.

## Component boundaries

- `product.html`: reorder the page, remove the standalone hero and cinematic runway wrappers, add the comparison, feature evaluator, hub slots, decision sections, and qualified waitlist markup.
- `product.css`: replace cinematic stage/runway styles with evaluator, comparison, sticky index, hub comparison, decision-support, and responsive form styles.
- `product-explorer.js`: preserve existing behavior. Change only selectors or lifecycle wiring if the component move requires it.
- `product.js`: remove cinematic GSAP/ScrollTrigger setup, add product-local navigation tracking, preserve normal reveal behavior, and implement the two-step waitlist controller.
- `server.js`: validate and store the qualified waitlist fields.
- `localization.js`: add and verify English and Chinese strings for all new product-page copy and form states.
- `product.test.js`: replace cinematic-runway assertions with evaluator, comparison, feature, form, fallback, and accessibility assertions.
- `localization.test.js` and server-related tests: cover new localized selectors, validation, and waitlist payload behavior.

Do not refactor the shared navigation, footer, support chat, or unrelated pages as part of this redesign.

## Failure handling

- Explorer failure keeps the system image, feature labels, and product definition readable.
- Section-navigation failure leaves standard anchor links usable.
- Reveal-motion failure leaves every section visible.
- Waitlist validation failures remain inline and preserve entered values.
- Network or Feishu failures keep the form visible and present a retryable error message.
- Missing hub images show labeled preview placeholders only in preview builds; public builds omit or block the incomplete comparison section.

## Analytics

Track the events needed to judge whether the redesign advances high-intent visitors:

- explorer hotspot selected;
- category comparison reached;
- feature anchor selected;
- hub comparison reached;
- compatibility CTA selected;
- waitlist step 1 completed;
- waitlist validation failed by field;
- waitlist submitted successfully;
- policy assurance selected.

Do not include email addresses or free-form responses in analytics events.

## Automated testing

Tests must verify:

- the standalone hero and cinematic runways are absent;
- the existing explorer appears before the category comparison and keeps all five hotspots;
- no duplicate explorer controller is introduced;
- the category comparison uses the four approved category columns and qualified terminology;
- all seven feature groups appear in semantic order and remain readable without JavaScript;
- hub image slots have equal media contracts and no fabricated hardware values;
- compatibility copy is consistent across overview, specifications, FAQ, and form choices;
- the setup sequence contains exactly three ordered steps;
- assurances link to the existing shipping, returns, and warranty pages;
- the two-step form validates, preserves state, supports backward navigation, and submits the approved payload;
- server validation rejects invalid enum values and preserves the existing email validation;
- the success and error states are accessible;
- reduced-motion and JavaScript-failure paths expose all product content;
- the page has no dead links or remote placeholder photography;
- English and Chinese layouts remain complete at desktop and 390-pixel mobile widths.

## Browser verification

Verify at desktop and mobile sizes:

- the interactive explorer is visible in the first product viewport and all hotspots remain usable;
- the global navigation, product-local navigation, and mobile CTA do not overlap;
- the category comparison is understandable without horizontal page scrolling;
- the sticky feature index highlights the correct section and releases before the hub comparison;
- all media crops preserve the product subject;
- the two hub slots remain equal at every supported viewport;
- specifications, FAQ answers, and form options do not contradict each other;
- the two-step form works with mouse, keyboard, and touch;
- form errors, retry, success, and back navigation preserve expected state;
- there are no console errors, clipped headings, hidden content, blank sections, or scroll traps.

## Non-goals

- Naming or benchmarking individual competitors.
- Publishing pricing before it is approved.
- Building checkout, preorder, or deposit collection.
- Replacing the existing product explorer interaction.
- Inventing hub specifications before the supplied comparison assets and hardware facts arrive.
- Redesigning shared site navigation, footer, support pages, blogs, or chat.
- Adding testimonials, lifestyle storytelling, or another cinematic scroll experience.

## Acceptance criteria

The redesign is complete when the product page opens with the existing interactive explorer, establishes HoneySleep as one integrated sleep system, proves category-level differences before the detailed feature sequence, documents every intended function in a consistent evidence format, reserves a defensible hub-hardware comparison, removes practical purchase objections, and submits a validated four-field private-preview waitlist without cinematic scroll dependencies.

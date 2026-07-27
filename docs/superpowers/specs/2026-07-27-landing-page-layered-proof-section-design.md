# Landing page layered proof section design

## Goal

Replace the current `Proof should be clear` section with a trust section that answers the visitor's practical objection: `Why should I believe HoneySleep?`

The section must combine emotional relevance, outside authority, and inspectable evidence. It sits after the audience section and before the final waitlist call to action, so its job is to reduce skepticism at the final conversion decision.

## Current problem

The existing section reads as a future transparency promise rather than present proof:

- It says testing and sources `will` be published.
- It repeats product principles already covered elsewhere on the page.
- Its product image does not substantiate the accompanying claims.
- It provides no recognizable human experience, expert interpretation, or visible evidence trail.

## Approved direction

Use a layered proof hierarchy under the headline:

> Proof, from the bedroom to the lab.

Supporting copy:

> See what changed for real sleepers, hear why temperature matters, and inspect the testing and sources behind every product claim.

The section contains three layers in this order:

1. A dominant sleeper story video or poster card.
2. A secondary credentialed expert video or poster card.
3. A three-part evidence ledger for testing, privacy, and source-linked claims.

This hierarchy deliberately moves from emotional recognition to expert explanation to detailed verification.

## Section structure

### Introductory header

- Eyebrow: `Real sleepers · Independent experts · Open methods`
- Heading: `Proof, from the bedroom to the lab.`
- Body: `See what changed for real sleepers, hear why temperature matters, and inspect the testing and sources behind every product claim.`

The heading occupies the larger left column. Supporting text aligns to the lower right edge on desktop and stacks below the heading on mobile.

### Sleeper story media

The larger media card represents first-person proof.

- Label: `Verified sleeper story`
- Working title: `Two temperatures. One uninterrupted night.`
- Media type: video poster initially, playable video when an approved asset exists
- Content requirement: real identity, consent, and a quote that reflects the speaker's actual experience

Until a verified story exists, the production page must display a clearly non-testimonial placeholder such as `Beta sleeper stories coming soon`. It must not use a fictional name, invented quote, fabricated outcome, or actor presented as a customer.

### Expert media

The smaller media card explains the underlying mechanism.

- Label: `Sleep science explained`
- Working title: `Why temperature shapes sleep`
- Media type: video poster initially, playable video when an approved asset exists
- Content requirement: the person's real name, accurate credentials, consent, and no implication of endorsement beyond what was explicitly agreed

Until a credentialed contributor exists, this card should link to an editorial sleep-science article and use product or scientific imagery. It must not invent an expert, institution, credential, or endorsement.

### Evidence ledger

The lower row contains three equal proof entries. These are editorial rows rather than floating cards.

#### 01 Prototype testing

- Description: `Methods, sample details, results, and limitations in one readable report.`
- CTA: `See how we test`
- Destination: a real methodology or testing page when available
- Launch fallback: a disabled or `Testing report in preparation` state without a fake result

#### 02 Private by architecture

- Description: `A plain-language map of what is processed locally and what leaves the room.`
- CTA: `View the data map`
- Destination: a privacy or product architecture explanation
- Launch fallback: an anchored explanation of verified local processing behavior

#### 03 Source-linked claims

- Description: `Product statements connected to primary research and verified test evidence.`
- CTA: `Explore the evidence`
- Destination: the sleep-science hub or a dedicated evidence index
- Launch fallback: the existing sleep-science blog, provided the linked articles contain real citations

## Visual design

- Preserve the landing page's dark, cinematic palette and warm amber accent.
- Use an asymmetric media grid, with the sleeper story approximately two thirds of the available media width.
- Keep media corners restrained and consistent with the existing landing page radius scale.
- Use subtle blue and amber ambient light, with a dark lower gradient to protect text readability.
- Place circular play controls in the upper right of media cards only when an actual video interaction exists.
- Separate evidence entries with thin vertical rules on desktop and horizontal rules on mobile.
- Avoid generic testimonial carousels, star-rating widgets, floating quote cards, and invented metrics.

## Interaction behavior

- A playable card uses a semantic button with a descriptive accessible label.
- If no video exists, the card behaves as a normal link and does not display a play icon.
- Evidence CTAs link to real destinations. No `href="#"` placeholders are permitted.
- Hover states use a small media scale or surface-light shift without changing layout.
- Keyboard focus must remain visible.
- Motion respects `prefers-reduced-motion`.

## Responsive behavior

### Desktop

- Two-column introductory header.
- Asymmetric two-column media grid.
- Three-column evidence ledger.

### Tablet and mobile

- Header stacks into one column.
- Sleeper and expert media cards stack vertically.
- Evidence entries stack with horizontal dividers.
- Minimum media height is reduced while keeping titles readable over the poster image.
- All interactive targets remain at least 44 pixels high.

## Content integrity rules

The mockup may use clearly labelled illustrative placements. The production landing page may not present illustrative content as real proof.

Before publishing any user, expert, study, metric, or institutional reference, verify:

- identity and spelling
- role and credentials
- explicit consent and permitted usage
- exact wording of quotes
- methodology and sample context
- statistical and product-claim accuracy
- destination link availability

## Implementation boundaries

- Modify only the existing evidence section in `index.html` and its associated styles in `landing.css`.
- Extend `landing.test.js` to cover structure, link validity, unsupported-claim safeguards, and responsive selectors.
- Reuse the existing typography, color variables, scroll reveal behavior, and shell width.
- Do not introduce a new JavaScript or media library.
- Do not change the surrounding audience section or footer call to action.

## Testing

### Automated

- Assert that the new proof section contains two media areas and three evidence entries.
- Assert that no placeholder link uses `href="#"`.
- Retain checks that reject known fabricated testimonial names and unsupported statistics.
- Assert that the stylesheet includes desktop and mobile layouts for the new component names.

### Visual

- Capture desktop at 1440 pixels wide.
- Capture mobile at approximately 390 pixels wide.
- Verify heading hierarchy, poster text contrast, card stacking, divider behavior, and spacing into the footer.
- Verify the section remains coherent when media cards are non-playable launch placeholders.

### Accessibility

- Verify semantic heading order.
- Verify meaningful image alternative text.
- Verify keyboard focus on every link or button.
- Verify reduced-motion behavior.

## Success criteria

- A visitor can identify user proof, expert explanation, and inspectable evidence in one scan.
- The section adds a distinct trust argument rather than repeating the feature list.
- The design works before videos are available and upgrades cleanly when verified media arrives.
- No fictional endorsement, testimonial, credential, statistic, or test result appears as genuine proof.
- The final waitlist call to action follows naturally after the visitor's trust objections are addressed.

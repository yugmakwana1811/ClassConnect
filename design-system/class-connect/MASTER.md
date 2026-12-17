# Class Connect Design System

> A welcoming digital classroom with the warmth of a well-kept school notebook, the clarity of a good teacher, and the character of a small independent publication.

## Design direction

**Personality:** playful, warm, quietly confident, curious, and human.

**Visual idea:** a classroom journal, not a corporate dashboard. Use warm paper tones, forest green, clay, muted gold, real classroom photography, editorial serif headlines, and layouts with a little asymmetry.

**Core principle:** make the actual work and people the focus. Avoid decorative UI that could be swapped into any AI product.

## Colour

- Ink: `#2E392F`
- Secondary text: `#4E5C4E`
- Canvas: `#FBF7EE`
- Surface: `#FFFDF8`
- Border: `#E5DECE`
- Forest: `#345540`
- Sage: `#EAF1E6`
- Clay: `#BD725A`
- Butter: `#F8F0DC`
- Soft blue: `#E5EDF0`

Use a warm neutral base and a small, repeatable palette. Avoid purple-pink-blue gradient combinations as the default visual language. Colour should help people understand the page, not decorate every surface.

## Typography

Use the system sans-serif stack for interface controls and readable body copy. Use Georgia or the existing editorial serif stack for distinctive headings. Prefer sentence case, natural language, and a clear contrast between headline and supporting text. Avoid excessive letter spacing and all-caps labels.

## Layout

- Design each page around its primary task, not a row of generic metric cards.
- Use asymmetry, editorial section breaks, photography, and varied content widths to create rhythm.
- Teacher and student workspaces should have different information hierarchies.
- Use whitespace deliberately; do not wrap every piece of information in a card.
- Build mobile layouts intentionally at 375px and wider.

## Components

- Surfaces: warm white, fine borders, modest radii, subtle shadows only where useful.
- Buttons: forest green for primary actions; clay or gold for occasional emphasis.
- Navigation: deep forest rail, cream active state, readable labels.
- Empty states: speak plainly and give the next useful action.
- AI affordances: use sparingly and only where AI is actually involved. Do not use sparkle motifs as a general brand symbol.

## Photography and illustration

Use authentic classroom and work imagery that explains the product. Avoid fake dashboard mockups, invented performance numbers, ornamental 3D blobs, and floating metric chips. Illustrations should have a hand-made editorial feel rather than a generic AI gradient aesthetic.

## Motion

Use subtle transitions for actions and navigation. Motion should never be required to understand a screen or delay access to content. Respect `prefers-reduced-motion`.

## Accessibility and responsive checks

- Maintain at least 4.5:1 contrast for normal text.
- Provide visible keyboard focus and clear interactive states.
- Keep touch targets usable on mobile.
- Verify layouts at 375px, 768px, 1024px, and 1440px.
- Prevent horizontal overflow and content hidden behind fixed navigation.

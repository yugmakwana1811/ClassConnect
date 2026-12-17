# Class Connect Design System

> A practical visual system for a trusted classroom product. The interface should feel designed by a thoughtful product team: clear, calm, specific, and useful before it feels decorative.

## Design direction

**Personality:** editorial, considered, approachable, academically credible.

**Core principle:** make real classroom work the visual focus. Use hierarchy, alignment, whitespace, and clear language instead of ornamental effects.

## Colour

- Ink: `#202D3D`
- Secondary text: `#465567`
- Muted text: `#687687`
- Canvas: `#F6F7F5`
- Surface: `#FFFFFF`
- Border: `#E0E5E1`
- Brand navy: `#263B4A`
- Teal accent: `#34766F`
- Soft teal: `#EAF2EF`
- Error: use the existing semantic destructive tokens.

Use colour to communicate hierarchy and state. Keep most screens neutral; reserve teal for active states, primary actions, and meaningful progress. Avoid rainbow accents and gradients as decoration.

## Typography

Use the system sans-serif stack already loaded by the application. Prefer readable sentence case, moderate weights, and restrained letter spacing. Use serif display type only where it improves editorial hierarchy on the public landing page. Avoid oversized all-caps labels and excessive font-weight contrast.

## Layout and spacing

- Align content to a consistent page grid.
- Use an 8px spacing rhythm where practical.
- Keep dashboard content comfortably readable at common laptop widths.
- Prefer one clear primary action per section.
- Use whitespace and section headings to group information rather than wrapping every item in a card.
- Tables and dense operational information should remain compact and scannable.

## Components

- Cards: white, subtle 1px border, 10px radius, no permanent heavy shadow.
- Buttons: 8px radius, clear labels, restrained hover states, visible focus.
- Inputs: 8px radius, clear labels and validation states.
- Navigation: stable, quiet, and explicit; active state must be obvious without bright gradients.
- Status: use text plus a restrained semantic colour; never rely on colour alone.

## Motion

Motion is functional, not theatrical. Use short transitions for hover, focus, and disclosure. Avoid parallax, floating decorative objects, animated text gradients, excessive stagger, and motion that delays access to content. Respect `prefers-reduced-motion`.

## Avoid

- Glassmorphism and blurred panels as a default surface.
- Decorative gradient backgrounds and neon accent combinations.
- Oversized ghost typography, floating metric chips, and unnecessary orbs.
- Repeated cards inside cards.
- Generic marketing claims and filler copy.
- Emoji used as interface icons.
- Hover effects that move surrounding content.
- Animations that obscure or delay important information.

## Accessibility and responsive checks

- Maintain at least 4.5:1 contrast for normal text.
- Provide visible keyboard focus.
- Keep touch targets usable on mobile.
- Verify layouts at 375px, 768px, 1024px, and 1440px.
- Prevent horizontal overflow and content being hidden behind fixed navigation.

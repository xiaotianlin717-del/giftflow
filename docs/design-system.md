# GiftFlow visual system (V3 alpha)

## Brand direction

GiftFlow uses editorial typography, warm paper tones, restrained ornament, and theme-specific card artwork. The product shell remains quiet so the receiver's personalized message stays prominent. The receiver page uses an original envelope composition and CSS-drawn motifs; it does not bundle third-party illustration assets.

## Product tokens

The receiver experience defines the following CSS custom properties in `components/receiver-experience.css`:

| Token | Value | Use |
| --- | --- | --- |
| `--gf-bg` | `#f8f7f4` | Main canvas |
| `--gf-surface` | `#ffffff` | Raised controls |
| `--gf-surface-subtle` | `#f1efea` | Secondary surfaces |
| `--gf-text` | `#242320` | Primary text |
| `--gf-text-secondary` | `#77736d` | Secondary text |
| `--gf-border` | `#e7e3dc` | Dividers and outlines |
| `--gf-accent` | `#b88070` | Brand accent |
| `--gf-rose` | `#e9b8c4` | Rose theme direction |
| `--gf-champagne` | `#d4ba91` | Champagne theme direction |
| `--gf-lavender` | `#d9d0ed` | Lavender theme direction |
| `--gf-sage` | `#bfcfc2` | Sage theme direction |
| `--gf-night` | `#172033` | Night theme direction |

These are a first V3 alpha token layer, not a fully refactored site-wide component library. Existing editor and landing-page styles still use legacy declarations and should be migrated in a separate visual-system phase.

## Type and layout

- Product UI uses system sans-serif fallbacks; card titles use available system serif fonts.
- Chinese display type does not download large unlicensed font files.
- The receiver page constrains the card to the viewport width, switches to a compact layout below 600 px, and exposes visible focus states.
- `prefers-reduced-motion: reduce` disables non-essential continuous animations.

## Theme rendering

Card themes own their own gradient, text color, accent, decoration, and fixed receiver interaction mapping. Editor chrome does not determine card colors. Theme artwork uses CSS shapes and decorative glyphs; user-provided photos remain separate content.

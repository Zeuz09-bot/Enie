---
name: ENIÉ
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#d1c5b2'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#9a8f7e'
  outline-variant: '#4e4637'
  surface-tint: '#ebc166'
  primary: '#ebc166'
  on-primary: '#402d00'
  primary-container: '#c9a24b'
  on-primary-container: '#4f3900'
  inverse-primary: '#795902'
  secondary: '#e5beac'
  on-secondary: '#432b1e'
  secondary-container: '#5c4133'
  on-secondary-container: '#d3ad9c'
  tertiary: '#b1c5ff'
  on-tertiary: '#132e64'
  tertiary-container: '#8fa6e4'
  on-tertiary-container: '#213a71'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdf9e'
  primary-fixed-dim: '#ebc166'
  on-primary-fixed: '#261a00'
  on-primary-fixed-variant: '#5b4300'
  secondary-fixed: '#ffdbcb'
  secondary-fixed-dim: '#e5beac'
  on-secondary-fixed: '#2b160b'
  on-secondary-fixed-variant: '#5c4133'
  tertiary-fixed: '#dae2ff'
  tertiary-fixed-dim: '#b1c5ff'
  on-tertiary-fixed: '#001946'
  on-tertiary-fixed-variant: '#2d457c'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  display-lg:
    fontFamily: Barlow Condensed
    fontSize: 56px
    fontWeight: '700'
    lineHeight: 60px
    letterSpacing: 0.04em
  display-lg-mobile:
    fontFamily: Barlow Condensed
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: 0.04em
  headline-lg:
    fontFamily: Barlow Condensed
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: 0.03em
  headline-lg-mobile:
    fontFamily: Barlow Condensed
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: 0.03em
  headline-md:
    fontFamily: Barlow Condensed
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: 0.03em
  headline-sm:
    fontFamily: Barlow Condensed
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 26px
    letterSpacing: 0.02em
  title-md:
    fontFamily: Poppins
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
    letterSpacing: 0.01em
  body-lg:
    fontFamily: Poppins
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Poppins
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Poppins
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Poppins
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.06em
  label-sm:
    fontFamily: Poppins
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.08em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 3rem
  margin-mobile: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

ENIÉ is a quiet luxury Nigerian menswear e-commerce brand built around the ethos: Elegant. Minimal. Luxury. The target audience consists of discerning, style-conscious men who value tailored craftsmanship, cultural heritage, and understated sophistication over loud branding.

The UI must evoke a calm, composed, and editorial atmosphere. It draws from **Minimalism** and **High-Contrast / Bold** editorial sensibilities: generous whitespace, a disciplined dark-mode palette, crisp typographic hierarchy, and restrained metallic accents. Every interaction should feel unhurried and intentional, allowing the garments and photography to command attention.

## Colors

This design system operates in **dark mode** by default, using a warm, obsidian-inspired palette that frames menswear photography with gallery-like precision.

- **Background (`#0A0A0A`)**: Near-black canvas used for primary page backgrounds and full-bleed sections.
- **Surface (`#141414`)**: Deep charcoal reserved for product cards, modals, drawers, and elevated containers.
- **Primary Accent (`#C9A24B`)**: Muted gold used exclusively for primary CTAs, active states, and key brand highlights.
- **Secondary Accent (`#3B2418`)**: Warm brown used for subtle editorial tags, secondary badges, and tonal accents.
- **Primary Text (`#F4EFE6`)**: Warm cream for headlines, product titles, and primary body copy.
- **Secondary Text (`#9E988E`)**: Muted warm gray for metadata, captions, prices, and secondary labels.
- **Borders (`#262626`)**: Subtle 1px structural dividers and card outlines that define boundaries without visual noise.

## Typography

The typographic system pairs architectural, uppercase display headlines with clean, geometric UI copy.

- **Headlines & Product Titles (`Barlow Condensed`)**: Always set in **bold (700)** and **uppercase** with subtle positive tracking (`0.02em` to `0.04em`). This creates a tall, tailored silhouette that echoes structured menswear.
- **UI, Body & Buttons (`Poppins`)**: Used for all navigation, descriptions, pricing, and interactive controls. Generous line heights ensure effortless legibility against dark surfaces.
- **Responsive Scaling**: Display and large headline tokens (`display-lg`, `headline-lg`) scale down on mobile viewports (`display-lg-mobile`, `headline-lg-mobile`) to preserve breathing room and prevent awkward line wrapping on narrow screens.

## Layout & Spacing

This design system uses a **12-column fluid grid** with generous outer margins and disciplined vertical rhythm to reinforce a quiet luxury aesthetic.

- **Desktop (`>= 1024px`)**: 12 columns, `24px` (`1.5rem`) gutters, and `48px` (`3rem`) outer margins. Product grids typically span 3 or 4 columns per card, while editorial lookbooks use asymmetric 6-column or 8-column splits.
- **Tablet (`768px - 1023px`)**: 8 columns with `24px` gutters and `32px` margins. Product grids reflow to 2 or 3 columns.
- **Mobile (`< 768px`)**: 4 columns with `16px` (`1rem`) gutters and `20px` (`1.25rem`) margins. Product grids display 1 or 2 columns with stacked editorial blocks.

Whitespace is treated as a primary structural element. Sections should be separated by at least `space-xl` (`2.5rem`) or greater to maintain an unhurried, gallery-like cadence.

## Elevation & Depth

Hierarchy is communicated through **tonal layers** and **low-contrast outlines** rather than heavy drop shadows.

- **Tonal Layering**: Depth is established by stepping from the near-black canvas (`#0A0A0A`) to deep charcoal surfaces (`#141414`) for cards, drawers, and overlays.
- **Subtle Outlines**: A crisp `1px` border in `#262626` defines container edges cleanly without harsh contrast.
- **No Heavy Shadows**: Drop shadows are omitted on resting elements to keep the dark-mode interface flat, refined, and architectural. Floating overlays (such as cart drawers or modals) may use a subtle dark backdrop scrim (`rgba(10, 10, 10, 0.75)`) with a `1px` `#262626` border.

## Shapes

The shape language balances architectural structure with refined softness.

- **Cards & Containers**: Use `12px` to `16px` (`0.75rem` to `1rem`) border radius for product cards, editorial tiles, and modal surfaces.
- **Buttons & Chips**: Primary and secondary action buttons, size selectors, and filter chips use **pill-shaped** (`9999px`) corners to create a tactile, approachable contrast against the tall, condensed typography.
- **Inputs**: Form fields and search bars use a subtle `8px` (`0.5rem`) radius to remain grounded and functional.

## Components

- **Buttons**:
  - *Primary CTA*: Pill-shaped (`9999px`), solid gold (`#C9A24B`) background, near-black (`#0A0A0A`) uppercase `Poppins` label (`label-lg`), generous horizontal padding (`space-lg`).
  - *Secondary CTA*: Pill-shaped, transparent background with a `1px` `#262626` border and cream (`#F4EFE6`) text. Hover transitions border to `#C9A24B`.
- **Product Cards**:
  - Deep charcoal (`#141414`) surface with `12px` to `16px` rounded corners and a `1px` `#262626` border.
  - Full-bleed garment photography at the top, followed by `space-md` padding, uppercase `Barlow Condensed` product title (`#F4EFE6`), and `Poppins` price (`#9E988E`).
- **Chips & Size Selectors**:
  - Pill-shaped, `1px` `#262626` border, `#141414` background. Active state uses a `#C9A24B` border and `#F4EFE6` text.
- **Input Fields**:
  - `#141414` background, `1px` `#262626` border, `8px` radius, `#F4EFE6` input text, and `#9E988E` placeholder text. Focus state highlights the border in `#C9A24B`.
- **Lists & Navigation**:
  - Clean horizontal or vertical lists separated by `1px` `#262626` hairlines, with `space-md` vertical padding.
- **Checkboxes & Radio Buttons**:
  - `1px` `#262626` border on `#141414` fill. Checked state fills with `#C9A24B` and a `#0A0A0A` indicator.
- **Lookbook & Cart Drawers**:
  - Slide-over panels on `#141414` with a `1px` `#262626` left border, generous `space-lg` internal padding, and sticky `#C9A24B` checkout CTAs.
# Design Brief: Euler's Method Solver

## Purpose & Context
Academic calculator for solving first-order differential equations using Euler's Method. Engineering student audience. Offline-first, no external dependencies.

## Tone & Differentiation
Academic precision meets clean tech. Refined minimalism without decoration. Sharp, geometric, data-focused. Input and output integrated in a single coherent horizontal layout for efficient workflow.

## Color Palette (OKLCH)

| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| Primary | 0.48 0.19 264 | 0.65 0.15 264 | Blue-indigo for headings, CTAs, highlights |
| Accent | 0.65 0.22 40 | 0.72 0.18 40 | Warm amber for final result rows, secondary emphasis |
| Background | 0.99 0 0 | 0.13 0.01 0 | Clean white (light) / deep slate (dark) |
| Foreground | 0.15 0.01 0 | 0.92 0.01 0 | Near-black text on light; near-white on dark |
| Card | 0.98 0.01 0 | 0.17 0.01 0 | Form panels, result containers |
| Muted | 0.92 0 0 | 0.25 0.01 0 | Secondary UI, disabled states |
| Destructive | 0.55 0.22 25 | 0.65 0.19 22 | Reset button, error messages |

## Typography
- **Display**: DM Sans (600–700 weight) for section titles, headings
- **Body**: General Sans (400–500 weight) for form labels, table content, explanatory text
- **Mono**: JetBrains Mono (400 weight) for mathematical notation, function input placeholder

## Structural Zones
1. **Header**: Subtle card background (0.98 0.01 0 light), centered title + subtitle, light border-bottom
2. **Left Panel** (Form): card surface with form-section spacing, primary blue heading, input fields with minimal radius
3. **Right Panel** (Results): Two sections — results table above, chart below. High-density information layout
4. **Footer**: Minimal border-top, centered credits/metadata

## Spacing & Rhythm
- Gap: 1.5rem between major sections (left/right panels)
- Internal spacing: 1rem within cards, 0.75rem between form fields
- Radius: 0.375rem (minimal rounding for academic precision); 0 on input borders for technical feel
- Line height: 1.5 for body text, 1.2 for headings

## Component Patterns
- **Buttons**: Solid primary (blue), outlined secondary (reset), full-width or inline per context
- **Input Fields**: Minimal radius, thin borders, focus ring at primary color
- **Table**: Striped rows (muted/10 alternating), final row highlighted with accent background
- **Chart**: Line plot with primary blue curve, gridlines in border color, legend at base

## Motion
Single transition rule: `transition-smooth` (all 0.3s cubic-bezier) for hover states, focus rings, and state changes. No animations—static, professional appearance.

## Constraints
- No gradients, no shadows beyond minimal 1px depth cues
- High information density; visual hierarchy via weight and color, not scale
- Accessibility: AA+ contrast in light and dark modes
- Responsive: stacked layout on mobile (form above table), side-by-side on tablet+

## Signature Detail
Academic blue-indigo primary paired with warm amber accent creates a professional, studious aesthetic that stands apart from generic tech blue. Metric typography (DM Sans) reinforces precision.

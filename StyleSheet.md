
# Retro Walkman Design System

This document outlines the design system for the Retro Walkman Music Player application. It covers color palettes, typography, UI elements, spacing, and iconography to ensure a consistent and cohesive user experience.

## Color Palette

The application uses a theming system with CSS custom properties. The theme can be switched by changing the `data-theme` attribute on the `<body>` element.

### Themes

- `tpsl2-blue` (Default)
- `neon`
- `mono`

### Color Variables

| Variable | Description | `tpsl2-blue` | `neon` | `mono` |
| --- | --- | --- | --- | --- |
| `--wm-primary` | Primary container color | `#5c73a9` | `#1a1a2e` | `#95989e` |
| `--wm-secondary` | Secondary background color | `#1a1d22` | `#0f0f1a` | `#444a58` |
| `--wm-accent` | Accent color for highlights | `#f39c12` | `#e01a8a` | `#9ea7bd` |
| `--wm-metal` | Metallic elements color | `#b5b9c1` | `#16213e` | `#f9fafb` |
| `--wm-metal-dark` | Darker metallic elements | `#8c9199` | `#0f3460` | `#e5e7eb` |
| `--wm-text-light` | Light text color | `#f2f4f8` | `#eaf0f1` | `#9ea1aa` |
| `--wm-text-dark` | Dark text color | `#1a1d22` | `#eaf0f1` | `#444a58` |
| `--led-on` | LED "on" state color | `#32cd32` | `#00f5d4` | `#32cd32` |
| `--led-glow` | LED glow effect | `0 0 2px #32cd32` | `0 0 5px #00f5d4, 0 0 10px #00f5d4` | `0 0 2px #32cd32` |
| `--led-off` | LED "off" state color | `rgba(0, 0, 0, 0.7)` | `rgba(0, 245, 212, 0.1)` | `rgba(0, 0, 0, 0.1)` |
| `--header-bg` | Header background | `#1f2937` | `#0f0f1a` | `#111827` |
| `--header-btn-bg` | Header button background | `rgba(17, 24, 39, 0.5)` | `#16213e` | `#4b5563` |
| `--header-btn-text`| Header button text | `#d1d5db` | `#eaf0f1` | `#f9fafb` |
| `--header-btn-hover-bg` | Header button hover bg | `#374151` | `#0f3460` | `#374151` |

## Typography

The application uses a combination of system fonts and custom fonts.

### Font Families

| Name | CSS Class | Font Stack | Usage |
| --- | --- | --- | --- |
| Sans Serif | `font-sans` | `ui-sans-serif`, `system-ui` | Main UI text |
| Digital | `digital-font` | "Digital-7", `monospace` | Time displays, track numbers |
| Handwriting 1 | `just-me-again-down-here` | "JustMeAgainDownHere", `monospace` | Decorative text, labels |
| Handwriting 2 | `jason-hand-writing-6p` | "JasonHandwriting6p", `monospace` | Decorative text, labels |

### Font Hierarchy

The type scale is managed by [Tailwind CSS](https://tailwindcss.com/docs/font-size) utility classes.

| Element | Tailwind Class | Notes |
| --- | --- | --- |
| Heading 1 | `text-4xl font-bold` | Page titles |
| Heading 2 | `text-2xl font-bold` | Section titles |
| Body | `text-base` | Default text |
| Caption | `text-sm` | Helper text, labels |

## UI Elements

UI elements are styled using Tailwind CSS utility classes.

### Buttons

Buttons have a base style and can be modified for different states.

| State | Tailwind Classes |
| --- | --- |
| Default | `bg-var(--wm-metal) text-var(--wm-text-dark) font-bold py-2 px-4 rounded` |
| Hover | `hover:bg-var(--wm-metal-dark)` |
| Active/Pressed | `active:shadow-button-press` |
| Disabled | `disabled:opacity-50 disabled:cursor-not-allowed` |

**Example:**
```html
<button class="bg-[var(--wm-metal)] text-[var(--wm-text-dark)] font-bold py-2 px-4 rounded hover:bg-[var(--wm-metal-dark)] active:shadow-button-press">
  Click Me
</button>
```

### Links

Links are styled with the accent color.

| State | Tailwind Classes |
| --- | --- |
| Default | `text-[var(--wm-accent)]` |
| Hover | `hover:underline` |

### Forms

Form elements like inputs and selects should have a consistent style.

| Element | Tailwind Classes |
| --- | --- |
| Input | `bg-gray-700 border border-gray-600 rounded px-3 py-2 w-full` |
| Focus | `focus:outline-none focus:ring-2 focus:ring-[var(--wm-accent)]` |

## Spacing and Layout

Spacing and layout are handled by [Tailwind CSS](https://tailwindcss.com/docs/spacing). The base unit is `0.25rem`.

- **Margins & Padding:** Use `m-{size}` and `p-{size}` utilities.
- **Grids:** Use `grid`, `grid-cols-{n}`, and `gap-{size}` for grid layouts.
- **Flexbox:** Use `flex`, `justify-*`, `items-*`, etc. for flexible layouts.

## Iconography

The project uses [@heroicons/react](https://heroicons.com/) for iconography.

### Guidelines

- **Size:** Icons should be sized consistently using Tailwind's `w-{size}` and `h-{size}` utilities (e.g., `w-6 h-6`).
- **Color:** Use `text-{color}` utilities to color icons (e.g., `text-[var(--wm-text-light)]`).
- **Stroke/Fill:** Use the appropriate `Solid` or `Outline` version of the icon as needed.

---
*This design system is a living document and should be updated as the application evolves.*

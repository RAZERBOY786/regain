---
name: "FocusShield — Olive & Sage"
description: "A calm, low-eye-strain mobile focus and distraction-blocking design system built on warm stone-ivory surfaces, muted olive-sage primary actions, and soft earth-stone accents."
---

## Overview

FocusShield is an Android focus and distraction-blocking app designed for extended sessions with minimal eye strain and fatigue. The visual direction uses a **calm, low-fatigue command center**: warm stone-ivory tonal surfaces (`#FAFAF4`), soft sage hairlines, high-contrast charcoal-moss typography, and deliberate color coding where **Muted Olive** (`#334F2B`) signals active focus sessions and primary controls, and **Warm Stone** (`#6B5C42`) signals active shields, streaks, and earned rewards.

## Colors

The palette pairs a warm, low-glare stone-ivory ground (`#FAFAF4`) with **Muted Olive** (`#334F2B` / `#4A6741`) for primary focus actions and **Warm Earth Stone** (`#6B5C42` / `#F5E0BE`) for active shields and reward highlights.

- **Primary (`#334F2B`):** Primary focus CTAs, active session timers, and selected navigation states.
- **Secondary (`#6B5C42`):** Active shield badges, streak momentum, and earned scroll-time highlights.
- **Error (`#BA1A1A`):** Missing system permissions (Accessibility / Notification Access) and destructive warnings.
- **Surface tiers:** Pure white (`#FFFFFF`) elevated cards sit over `#FAFAF4` ground and `#F4F4EE` / `#EEEEE8` tonal containers, separated by `1px` `outline-variant` (`#C3C8BD`) hairlines.

```yaml
colors:
  primary: "#334F2B"
  on-primary: "#FFFFFF"
  primary-container: "#4A6741"
  on-primary-container: "#FFFFFF"
  primary-soft: "#CAECBC"
  on-primary-soft: "#1C3716"
  secondary: "#6B5C42"
  on-secondary: "#FFFFFF"
  secondary-container: "#F5E0BE"
  on-secondary-container: "#3B2F18"
  tertiary: "#663A4E"
  on-tertiary: "#FFFFFF"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#93000A"
  background: "#FAFAF4"
  on-background: "#1A1C19"
  surface: "#FAFAF4"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F4F4EE"
  surface-container: "#EEEEE8"
  surface-container-high: "#E9E8E3"
  on-surface: "#1A1C19"
  on-surface-variant: "#434840"
  outline: "#73796F"
  outline-variant: "#C3C8BD"
```

## Typography

**Bricolage Grotesque** brings character and authority to screen titles and session headers. **DM Sans** handles all UI labels, toggles, and descriptions with clean legibility on mobile. **Red Hat Mono** renders tabular countdowns, session durations, and streak numbers.

```yaml
typography:
  display-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "DM Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-lg:
    fontFamily: "Red Hat Mono"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.25px
```

## Layout & Spacing

Mobile-first single-column layout built for `390px` viewports on a strict `4px` / `8px` spacing grid. Outer page padding is `16px`, section gaps are `20px`, and internal card padding is `16px`. A fixed floating bottom navigation bar sits above the bottom safe area with matching bottom clearance on the main scroll container.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 28px
  nav-clearance: 96px
```

## Elevation & Depth

Hierarchy is communicated through **tonal surface steps** and **1px hairline borders** (`outline-variant`) rather than heavy drop shadows. Primary cards sit on `surface-container-lowest` (`#FFFFFF`) over `surface` (`#FFF8F7`); nested controls and stat wells sit on `surface-container-low` (`#FFF0F1`). Only the floating bottom navigation bar uses a subtle soft shadow to separate from scrolling content.

## Shapes

Soft Pill & Bento geometry: primary cards use `16px` (`rounded-lg`), inner interactive tiles and buttons use `12px` (`rounded-md`), and status badges, filter chips, toggle tracks, and the floating bottom navigation pill use `9999px` (`rounded-full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Toggle switches and segmented tab transitions snap in `150ms`, while card press feedback uses a subtle scale/opacity shift in `100ms`. Nothing loops or pulses purely for decoration.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  press-feedback:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

- **Tone:** Direct, calm, and encouraging — never preachy or alarmist.
- **Capitalisation:** Sentence case for subtitles, status descriptions, and toggle explanations; Title Case for screen titles, tab labels, and primary action buttons.
- **Action Labels:** Verb-first outcomes (`Start Focus`, `Choose Apps`, `Enable Access`, `View Heatmap`).
- **Numbers:** Always use `tabular-nums` for timers (`25:00`), durations (`2h 15m`), and session counts.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`

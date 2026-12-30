---
name: "FocusShield — Obsidian Glass Design System"
description: "Deep obsidian dark-mode UI system with glassmorphic surfaces, Electric Violet focus accents, Neon Mint streak indicators, and Soft Crimson interception alerts."
---

## Overview

FocusShield is a student-focused productivity and anti-distraction mobile application designed as an upgraded alternative to Regain. It blocks short-form video feeds (Instagram Reels and YouTube Shorts) while preserving direct messages and educational channels. The visual language pairs a deep obsidian canvas with translucent glassmorphic cards, crisp geometric typography, and high-contrast semantic accents that communicate focus state, earned reward time, and urge interception at a glance.

## Colors

The palette anchors on a deep obsidian ground (`#0B0B0F`) with elevated glassmorphic card surfaces (`#16161F`) and subtle hairline borders (`#2A2A38`). Electric Violet (`#7C3AED`) drives primary focus actions and progress rings, Neon Mint (`#10B981`) signals active protection, streaks, and earned scroll currency, and Soft Crimson (`#F43F5E`) is reserved strictly for blocked states, strict-mode warnings, and streak-breaking actions.

- **Primary (Electric Violet):** Focus sessions, active timers, primary CTAs, and weekly focus bars.
- **Secondary (Neon Mint):** Accessibility shield status, focus streaks, DM-Only mode highlights, and earned screen-time currency.
- **Error (Soft Crimson):** Blocked Reels/Shorts alerts, strict mode lock warnings, and emergency unlock actions.
- **Surfaces & Slate:** Deep obsidian background with layered translucent containers and muted slate (`#94A3B8`) secondary labels.

```yaml
colors:
  electric-violet: "#7C3AED"
  neon-mint: "#10B981"
  soft-crimson: "#F43F5E"
  muted-slate: "#94A3B8"
  dark:
    primary: "#7C3AED"
    on-primary: "#FFFFFF"
    primary-container: "#25005A"
    on-primary-container: "#D2BBFF"
    secondary: "#10B981"
    on-secondary: "#002113"
    secondary-container: "#003824"
    on-secondary-container: "#6FFBBE"
    error: "#F43F5E"
    on-error: "#0B0B0F"
    error-container: "#40000D"
    on-error-container: "#FFB2B7"
    surface: "#0B0B0F"
    surface-container-low: "#12121A"
    surface-container: "#16161F"
    surface-container-high: "#1E1E2A"
    surface-container-highest: "#2A2A38"
    on-surface: "#F8FAFC"
    on-surface-variant: "#94A3B8"
    outline: "#47464B"
    outline-variant: "#2A2A38"
```

## Typography

**Plus Jakarta Sans** serves as the headline and display typeface for geometric clarity and strong numeric presence, paired with **Instrument Sans** for clean, legible body copy and UI labels, and **Red Hat Mono** for tabular countdowns and numeric readouts. All timers and metrics use `tabular-nums` to prevent layout jitter.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 44px
    fontWeight: 800
    lineHeight: 48px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.75px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-lg:
    fontFamily: "Red Hat Mono"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Designed for a `390x844` mobile viewport on a strict `4px` / `8px` spacing grid. Page margins are `20px`, card internal padding is `16px` to `20px`, and vertical section gaps are `16px` to `20px`. Fixed bottom navigation bars reserve `84px` of bottom scroll clearance on destination screens.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 28px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy relies on **glassmorphic tonal layering** rather than heavy drop shadows. Elevated cards sit on `#16161F` (`bg-dark-surface-container/90`) with `backdrop-blur-md` and a crisp `1px` border in `#2A2A38` (`border-dark-outline-variant`). Active focus elements and status indicators use subtle ambient radial glows in Electric Violet or Neon Mint without harsh box shadows.

## Shapes

Cards and hero containers use smooth `20px` corners (`rounded-lg`), while buttons, inputs, and trigger chips use `14px` corners (`rounded-md`). Status pills, toggles, and navigation indicators use `full` pill rounding (`9999px`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 14px
  md: 14px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and tactile. Toggles, chips, and button presses respond within `120ms` using `ease-out` on `transform`, `opacity`, and color properties. Ambient timer glows and modal overlays transition smoothly over `250ms`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is direct, motivating, and student-friendly—never preachy or robotic. Sentence case is used across headings, cards, and buttons. Terminology stays consistent: **Focus Session**, **Strict Mode**, **DM-Only Mode**, **Earned Time**, and **Urges**. Action buttons use clear verb-first labels such as `Start Focus Session`, `Return to Focus`, and `Emergency Unlock`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

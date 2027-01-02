# FocusShield (Regain)

FocusShield is an Expo / React Native focus app designed to reduce distractions and protect deep-work sessions. It combines a focus timer, distraction blockers, urge tracking, and a custom Android native blocking engine (Accessibility-based) for app/content/notification control.

> Package: `com.sadadffwe.regain`  
> Expo SDK: `~58` (React Native `0.88.2`, React `19.3.0`, Expo Router `~58`)

## Overview

FocusShield helps users stay focused by:
- Starting focus sessions (Countdown / Stopwatch / Pomodoro)
- Blocking distracting apps/content during focus (and optionally all day)
- Logging urges/interceptions and showing insights/heatmaps
- Applying strict protection controls to reduce bypassing

The app is built with Expo Router and includes a local Expo module (`modules/blocker-engine`) for Android-native blocking behavior.

## Key Features

### Focus & Sessions
- **Focus Timer** with `Countdown`, `Stopwatch`, and `Pomodoro` modes
- Session presets (e.g. 15/25/45/60/90/120 min) and custom duration
- Session naming (Deep Study, Work, etc.)
- Session completion summary and earned-time/reward concepts

### Distraction Blocking (Rules / Home)
- **Instagram controls** (e.g. Reels blocking / DM-only mode)
- **YouTube controls**
  - Block Shorts
  - **YouTube Study Mode (videos + Shorts)**: blocks non-study content (songs/gameplay/entertainment/etc.) and allows only content matching user-defined study keywords/channels
- **Keyword/domain blocking** controls (rule-based)
- **Custom app/game blocking** via App Picker
  - Block in focus only
  - Block all day (24/7)
- **Notification blocker** (selected apps, focus/all-day modes)
- **Strict Lock / protection settings** to make rules harder to bypass

### Insights & Behavior Tracking
- Weekly insights (time saved, urges blocked, focus score)
- Daily focus chart
- Distraction trigger breakdown
- **Urge Trigger Heatmap** (time/day grid)
- Interception screen for urge logging and return-to-focus flow

### UI / UX
- Mobile-first Expo Router navigation (tabs + modal/detail screens)
- Warm clay-inspired theme
- Reusable UI effects/components (liquid glass, progressive blur, momentum/animation helpers)
- Custom tab bar and focus island overlay

## App Screens (Main)

- **Home**: shield status, focus engine, blockers/protection overview, quick actions
- **Rules**: shield controls, per-app/content rules, YouTube Study Mode, keyword/domain controls
- **Insights**: weekly stats, charts, triggers, heatmap entry
- **Profile**: account/profile summary, quick links to features
- **Focus Timer**: configure/start focus sessions
- **App Picker**: choose apps/games to block (focus/all-day)
- **Notification Picker**: choose apps whose notifications are blocked
- **Heatmap**: urge trigger heatmap
- **Interception**: smart urge logging when a distraction is blocked

## Tech Stack

- **Framework:** Expo (`~58.1.5`)
- **UI:** React Native (`0.88.2`), React (`19.3.0`)
- **Navigation:** Expo Router (`~58.1.2`)
- **Language:** TypeScript
- **Storage/State:** React state + AsyncStorage (app state persistence)
- **Animation/Gestures:** React Native Reanimated / Gesture Handler / Worklets
- **Native Android module:** custom Expo module (`modules/blocker-engine`) in Kotlin
- **Testing:** Node built-in test runner (`node --experimental-strip-types --test`)

## Project Structure

```text
.
├── src/
│   ├── app/                    # Expo Router routes (screens/layouts)
│   │   ├── (tabs)/             # Tab screens (Home, Rules, Insights, Profile)
│   │   ├── focus-timer.tsx
│   │   ├── app-picker.tsx
│   │   ├── notif-picker.tsx
│   │   ├── interception.tsx
│   │   └── ...
│   ├── components/             # UI components (including BlockerSync, UI primitives/effects)
│   ├── modules/                # JS wrappers for local native modules
│   ├── store/                  # App state + tests
│   ├── theme/                  # Theme/colors/tokens
│   └── utils/                  # Utility functions + tests
├── modules/
│   └── blocker-engine/         # Expo native module (Android Kotlin blocker engine)
├── android/                    # Native Android project (prebuild/CNG output present)
├── assets/                     # Icons/images/splash assets
├── app.json                    # Expo config
├── package.json
└── TEST_REPORT.md              # Device test report (ADB/manual automation)
```

## Prerequisites

- **Node.js** (LTS recommended)
- **npm** (or compatible package manager)
- **Android Studio / Android SDK** (for Android native build/run)
- **ADB** (for physical device testing)
- A physical Android device (recommended for blocker/accessibility features)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the Expo dev server:

```bash
npx expo start
```

3. (Recommended for native features) Run a development/native build on Android:

```bash
npx expo run:android
```

> This project includes native Android code (`android/` and a custom Expo module). Expo Go is not sufficient for full blocker functionality.

## Scripts

```bash
npm run start        # expo start
npm run android      # expo run:android
npm run ios          # expo run:ios
npm run web          # expo start --web
npm run lint         # expo lint
npm run typecheck    # tsc --noEmit
npm run test         # node --experimental-strip-types --test ...
```

## Android Native Blocker (Important)

The Android blocker engine is implemented in:
- `modules/blocker-engine/src/BlockerEngine.ts` (JS API/types)
- `modules/blocker-engine/android/.../BlockerEngineModule.kt` (Expo module bridge)
- `modules/blocker-engine/android/.../BlockerAccessibilityService.kt` (blocking logic)
- `src/components/BlockerSync.tsx` (syncs app state to native engine)

### What it does
- Syncs focus/blocking rules from React Native state to native SharedPreferences
- Blocks selected apps/content during focus or always (depending on rules)
- Supports YouTube blocking logic (including Study Mode allowlist by visible study keywords)
- Supports notification blocking and protection-related checks (device-dependent)

### Permissions / Device Setup (Android)
For full functionality, the user may need to grant (manually on device):
- **Accessibility Service** permission (for content/app interception/blocking)
- **Notification access** (for notification blocking)
- Other system permissions/prompts depending on feature (OEM/device specific)

> Exact permission prompts/availability vary by Android version and OEM.

## YouTube Study Mode (Current Behavior)

When **Study Mode** is enabled in Rules:
- YouTube videos and Shorts are blocked unless on-screen content matches an allowed study keyword/channel term.
- This is intended to block non-study content (songs, gameplay, entertainment, etc.) while allowing study-related content.
- If no study keywords are added, YouTube is blocked by Study Mode (by design).
- Native enforcement requires a native Android build containing the latest module changes.

## Development Notes

- Use **Expo Router** conventions (`src/app/` routing).
- Prefer **Expo-compatible packages** and install with:

```bash
npx expo install <package>
```

- After changing native Kotlin/module code, rebuild the Android app (`npx expo run:android` or Gradle/EAS build).
- Some UI effects may use safe fallbacks depending on runtime/native support.

## Testing

### Automated (local)
```bash
npm run test
npm run typecheck
npm run lint
```

### Device testing (ADB)
Example checks:
```bash
adb devices -l
adb shell monkey -p com.sadadffwe.regain -c android.intent.category.LAUNCHER 1
```

A sample physical-device test report is included in [`TEST_REPORT.md`](./TEST_REPORT.md).

## Known Limitations / Notes

- Full blocker enforcement is **Android-native** and depends on permissions/device behavior.
- End-to-end YouTube content classification is based on visible/accessibility text and configured study keywords (not server-side video classification).
- Some features were smoke-tested via ADB UI automation; not every permission-gated flow was enabled during testing.
- If you modify native blocker code, reinstall/rebuild is required before validating enforcement on device.

## License

No license file is currently included in this repository.

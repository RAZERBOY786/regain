# TEST_REPORT.md

## Scope
- **App:** Regain / FocusShield (`com.sadadffwe.regain`, Expo SDK 58 / React Native 0.88.2)
- **Date:** 2026-01-02 (local session)
- **Tester mode:** ADB-driven manual automation on a physical Android device (no emulator)
- **Requested feature check included:** YouTube Study Mode (block non-study YouTube songs/gameplay/entertainment; allow study-related videos + Shorts via allowed study keywords)

## Device (ADB)
- **ADB:** `Android Debug Bridge version 1.0.41` (`35.0.2-12147458`, Windows)
- **Connected device:** `RZ8N81AEBCP` (USB, authorized)
- **Model:** Samsung `SM-M315F` (`m31nnxx` / `m31`)
- **Android:** 12 (SDK 31)
- **Screen:** 1080x2340, density 420
- **Battery at test time:** ~9% (status 2)

## Project Inspection (code)
- **Frontend/UI:** Expo Router app in `src/app/` (tabs: Home/Rules/Insights/Profile; modals/screens: focus-timer, app-picker, notif-picker, interception, heatmap, timers, strict-hours, motivation, account, settings).
- **State:** `src/store/app-store.tsx` (persisted app state; includes rules/platforms/keywords/ytStudyMode/studyChannels/custom apps/notifications).
- **Native blocking engine:** Expo module `modules/blocker-engine/` (Kotlin). Accessibility-based content/app blocking + notification blocking + uninstall protection. JS bridge: `src/components/BlockerSync.tsx` + `modules/blocker-engine/src/BlockerEngine.ts`.
- **Backend/API/DB:** No external backend/API server found in project; local persisted state (AsyncStorage/local storage pattern in app store) and native SharedPreferences for blocker rules.
- **Config:** `app.json`, `package.json`, `android/` present (prebuilt/native project).
- **Potential risk noted:** Native blocking depends on Android Accessibility/notification/device-admin permissions and OEM behavior.

## Build / Install
- **Dependencies:** Existing `node_modules` present; no install performed.
- **Static checks (source):** `npx tsc --noEmit` PASS; `npx expo lint` PASS; `npm run test` PASS (10/10).
- **Build attempt (latest source):** `cd android && .\gradlew.bat :app:assembleDebug` started but **timed out after 1200s** in this session (command exceeded timeout; build may still have been running).
- **APK found:** `android/app/build/outputs/apk/debug/app-debug.apk` (88,186,326 bytes, timestamp 2027-01-02 07:54:04 local file time).
- **Install on physical device:** `adb -s RZ8N81AEBCP install -r ...app-debug.apk` **SUCCESS**.
- **Launch:** `adb shell monkey -p com.sadadffwe.regain -c android.intent.category.LAUNCHER 1` **SUCCESS**; resumed activity `com.sadadffwe.regain/.MainActivity`.
- **Important:** The installed APK timestamp predates this session's latest source edits (YouTube Study Mode native/JS changes). The APK smoke launch passed, but **latest source changes are not guaranteed in that APK**.

## Automated/ADB UI Tests Executed (Physical Device)

### Smoke / Launch
| Test | Method | Result |
|---|---|---|
| Detect/connect device | `adb devices -l`, getprop/wm size | PASS |
| App already installed check | `adb shell pm list packages` | PASS (`com.sadadffwe.regain`) |
| Launch installed app | `monkey` launcher intent | PASS |
| Home screen renders (no white screen/crash observed) | UIAutomator dump | PASS |
| Reinstall debug APK + relaunch | `adb install -r`, launch, UI dump | PASS |

### Navigation / Screens
| Screen | What was verified (UIAutomator) | Result |
|---|---|---|
| Home (`/(tabs)/`) | Header `YOUR FOCUS, PROTECTED.`, A11Y/SHIELD status pill, focus engine card, stats, blockers/protection sections, bottom nav, focus island visible | PASS |
| Rules (`/(tabs)/rules`) | Shield Controls, Strict Mode Lock switch, Instagram/YouTube cards, Study Mode controls, keywords section, strict protection section | PASS |
| Insights (`/(tabs)/insights`) | Weekly stats cards, Daily Focus chart labels, trigger list, heatmap CTA, screen time section | PASS |
| Heatmap (`/heatmap`) | Opened from Insights; grid rendered; day/time labels; urge cells with counts (e.g. Thu Afternoon 5) | PASS |
| Profile (`/(tabs)/profile`) | Profile header/stats, Shield Controls/Urge Insights/Preview Interception links, feature cards | PASS |
| Interception (`/interception`) | Rendered; trigger buttons, Return to Focus, Earned Time/breathing/math options visible | PASS |
| Focus Timer (`/focus-timer`) | Rendered; mode selector, countdown presets, +/-5, custom minutes, session name, Start Focus Timer CTA | PASS |
| App Picker (`/app-picker`) | Opened from Home; app/game list, filters (All/Games/Selected), Off/In Focus/Always controls, Done/Close | PASS |

### Functional interactions
| Test | Method / Observation | Result |
|---|---|---|
| Rules tab navigation | ADB tap nav coords + UI dump | PASS |
| Add YouTube Study keyword (`physics`) | Tap input, `adb input text`, Enter; chip appeared and warning removed | PASS (UI/state) |
| Insights -> Heatmap navigation | Tap CTA + UI dump | PASS |
| Heatmap back navigation | Back key | PASS |
| Profile -> Interception navigation | Tap card + UI dump | PASS |
| Interception trigger selection + Return to Focus | Tap `Boredom`, tap `Return to Focus`; returned to Profile; heatmap later showed urge count increment (Sat Morning became 1, total 7) | PASS (state/UI) |
| Open App Picker modal | Tap "Choose any apps or games to block" + UI dump | PASS |
| Close App Picker | Tap Done/close area + back to Home/Timer flow observed | PASS (modal dismissed) |
| Home scroll/content rendering | Swipe + UI dumps across blockers/protection/notification sections | PASS |

## Feature Check: Requested YouTube Study Mode (source changes made)
**User request:** block all YouTube songs/gameplay videos/more non-study content; unblock only study-related content for both YouTube Shorts and regular YouTube videos.

**Implemented in source (this session):**
- `src/app/(tabs)/rules.tsx`: added YouTube **Study Mode (videos + shorts)** toggle and **Allowed study keywords/channels** input; warning when no study keywords.
- `src/components/BlockerSync.tsx` + `modules/blocker-engine/src/BlockerEngine.ts`: sync `ytStudyMode` + `studyKeywords`.
- `modules/blocker-engine/android/.../BlockerEngineModule.kt`: stores `yt_study_mode` / `study_keywords`.
- `modules/blocker-engine/android/.../BlockerAccessibilityService.kt`: when Study Mode ON, allows YouTube content only when visible text matches allowed study keywords; otherwise blocks (songs/gameplay/entertainment/non-study). Applies to videos and Shorts.

**Verification status:**
- Rules UI behavior (add keyword, warning clears): **PASS** on device UI test.
- Native YouTube enforcement on real YouTube playback: **NOT VERIFIED** on device in this session (requires rebuilt APK including latest native changes + Accessibility permission enabled + real YouTube content test).
- No rebuild with latest changes installed (gradle build timed out): **BLOCKED/PARTIAL**.

## Bugs / Issues Found
1. **Latest native/JS changes not installed as a fresh rebuilt APK (process issue)**
   - **Root cause:** `gradlew :app:assembleDebug` exceeded 1200s timeout in CLI session.
   - **Fix attempted:** none (build still may complete outside timeout). Existing debug APK installed successfully.
   - **Status:** OPEN (build pipeline slow/timeout in harness).

2. **Cannot fully validate YouTube blocking end-to-end on device**
   - **Root cause:** requires rebuilt app with latest native changes + Accessibility service enabled + controlled YouTube content checks; also risky to toggle system permissions automatically.
   - **Status:** OPEN / NOT EXECUTED.

3. **No automated crash observed, but no full logcat triage**
   - **Observed:** no crash/freeze during tested flows; `logcat` quick filter showed no obvious fatal lines captured in the short grep.
   - **Status:** PASS (smoke), limited.

## Not Tested / Limited (honest)
- Real YouTube blocking enforcement (songs/gameplay/study allowlist) on YouTube app content (needs rebuilt native app + accessibility permission + live content).
- Notification blocking end-to-end (needs notification listener permission + real notifications).
- Strict lock / uninstall protection / device-admin flows (sensitive system permissions; not force-enabled).
- App-picker "In Focus/Always" selection persistence on real target app launch (would change blocking behavior).
- Focus session start/pause/finish full lifecycle (avoided because Strict Lock was ON and could constrain device behavior).
- Backend/API tests (no backend present).
- Performance profiling (startup/memory/CPU/battery) beyond basic responsiveness observation.
- Security audit beyond static inspection notes (no secrets scan tooling run).

## Stability / Performance Observations
- App launched and navigated across tested screens without visible crash/freeze.
- UIAutomator dumps succeeded across screens (UI responsive).
- Device battery was low (9%) during testing; not used for performance benchmarking.

## Final Status
- **Overall:** **PARTIALLY TESTED / SMOKE PASS** on connected physical device.
- **UI smoke/regressions:** PASS for tested screens.
- **Requested YouTube Study Mode:** Implemented in source + UI verified; **native enforcement pending rebuilt APK/install and on-device YouTube validation**.
- **Next required step:** complete a successful native rebuild/install (`npx expo run:android` or Gradle debug build) and validate YouTube study-mode allow/block behavior with Accessibility enabled.
# Plan: Mobile-first PWA layout for iPhone

Status: UNDER REVIEW. Layout tested in Chrome at 390×844 (see section 12). Steps 30–32 are implemented (not committed). Steps 16–19 and 24 are in progress. Not committed.

## 1. TL;DR

- **Problem:** The app already has a PWA, a tab bar and partial safe-area support. But it still looks like a shrunk desktop web app. Main issues: wrong Home Screen icon, content under the status bar, `100vh` usage, centred dialogs, small tap targets.
- **Fix:** Work in layers, in this order: (1) icon and meta, (2) app shell (safe area, dvh, tab bar spacing), (3) shared components (buttons, dialogs to bottom sheets, tables), (4) each page, (5) breakpoint tests and a test on a real iPhone.
- **Out of scope:** App Store, native app, backend, auth, push server, full offline support.

## 2. Requirements and how the plan meets them

| Requirement | How the plan meets it | File |
|---|---|---|
| Mobile-first layout | Default is phone; use `md:` to go up to desktop | `src/app/(app)/LayoutClient.tsx`, `src/features/*/ui` |
| Bottom tab bar | Keep 4 tabs + More; fix spacing and labels | `src/components/dashboard/MobileBottomNav.tsx` |
| Safe area (top, bottom) | Header uses `pt-safe`. Nav, drawer and chat use `pb-safe` | `Header.tsx`, `src/styles/global.css` |
| 100dvh | Replace `h-screen` / `min-h-screen` with dvh, with a vh fallback | 31 files (see section 3) |
| 44px tap target | Icon buttons and sm buttons reach 44px on mobile | `Header.tsx`, `src/components/ui/button.tsx` |
| 16px input | `Input` already passes. Check Select and Textarea | `src/components/ui/input.tsx` |
| Bottom sheet instead of centred modal | Dialogs on mobile slide up from the bottom | `src/components/ui/dialog.tsx`, `drawer.tsx` |
| Breakpoints 320/375/768/1024/1440/1920 | Playwright test at 6 widths, no horizontal overflow | Temporary script, not committed |
| PWA installable on iPhone, correct icon | Change `apple` icon to a 180x180 file. Add `id` to manifest | `src/app/layout.tsx`, `src/app/manifest.ts` |
| Dark mode | Keep semantic tokens, add no colours | `src/styles/global.css` |
| No desktop regression | Mobile changes sit behind `max-sm:` or `md:hidden`. Test 1024/1440/1920 | All |

## 3. Current gaps

| Area | Current (file:line) | Gap | Level |
|---|---|---|---|
| Home Screen icon | `src/app/layout.tsx:21-23` uses `/assets/logo/logo-light-mode.png` for `apple`. Checked | iOS should use a 180x180 file. The correct file exists: `public/apple-touch-icon.png` (180x180) | High |
| Icon alpha | `public/apple-touch-icon.png` is RGBA | Transparent areas may show a black background. Check on a device | Medium |
| Status bar | `layout.tsx` uses `black-translucent` and `viewportFit: 'cover'`. `Header.tsx` has no top padding. Class `.pt-safe` exists in `global.css:222` but **is not used anywhere in `src/`** (checked) | In standalone, the header sits under the clock | High |
| Screen height | `LayoutClient.tsx:141` `h-screen` (checked). 31 files use `h-screen` or `min-h-screen` | `100vh` can be taller than the visible area | High |
| Bottom padding for tab bar | `LayoutClient.tsx:168` `pb-16` (checked) | Estimated nav + home indicator ≈ 82px, so about 18px missing. This is an estimate from classes; measure on a device | High |
| Install card covers tab bar | `InstallPrompt.tsx:42` `z-50`. Nav is `z-40` | On first visit, the card covers the tab bar | Medium |
| Header tap target | `Header.tsx` buttons are `h-10 w-10` (40px). `button.tsx` size `sm` is 32px, `icon` is 36px | Under 44px | Medium |
| Centred dialogs | `dialog.tsx:63` `top-[50%] left-[50%]`. Used by `AddVocabDialog`, `ImportVocabDialog`, `TextTargetDialog`, `AddVocabTrainerDialog`, `EditFolderDialog` | Long forms are hard to use one-handed | High |
| Bottom drawer exists | `drawer.tsx:15` side `bottom`, `rounded-t-2xl`, has safe area | Good base for a sheet. Only used for the More menu today | Low |
| Tables | 8 files have `<table>`, e.g. `FsrsStats.tsx:107` `min-w-[480px]` | Can overflow horizontally | Medium |
| Hover-only | `TextSourceCell.tsx:53` has `pointer-coarse:opacity-100` | Touch fallback already exists | Low |
| Chat on phone | `ChatPanel.tsx:18` `max-sm:inset-0` | Full screen, no safe area | Medium |
| Offline | `public/sw.js` caches static files. Navigation: network first | Opening the app with no network often fails | Low (out of scope) |
| Manifest | `src/app/manifest.ts` has no `id`, `start_url` or `scope` | iOS 16.4+ uses `id`. Missing `start_url` can open the wrong page | Low |

**iOS fact check:** This section is based on search results. I have not opened the original Apple documents directly.
- apple-touch-icon should be 180x180: community agreement, not a hard spec.
- iOS 16.4+ supports Web Push for apps added to the Home Screen: per the WebKit blog.
- `svh` / `dvh` on iOS has had bugs (WebKit bug 254868). Test on a real device.
- `env(safe-area-inset-*)` sometimes returns 0 in a Home Screen app (WebKit bug 274773).
- Conclusion: use `dvh` with a `vh` fallback before it. Test on a real device before deciding.

## 4. Design direction

- **Nav:** Keep 4 tabs + More. Active tab uses `text-primary`. Labels go from 10px to 11px.
- **Mobile header:** One compact row. The search field opens a full-width command palette. Hide the "CMD K" badge on phone.
- **Spacing rhythm:** Steps of 4/8/16/24. Mobile page horizontal padding is 16px.
- **Type:** Keep Lexend. Body text at least 16px. Mobile headings one step smaller than desktop.
- **Bottom sheet:** On phone, dialogs slide up from the bottom, `rounded-t-2xl`, with a grabber, `max-h-[90dvh]`, scrollable content, and primary button with `pb-safe`.
- **Motion:** Animate only `transform` and `opacity`, about 300ms. Do not animate `height`, `top` or `padding`.
- **Touch feedback:** Buttons change background or scale slightly on press (`active:`). Add no new hover styles for touch.
- **Colour:** Use existing tokens only. Do not add palette colours.

## 5. Steps

After each step run: `pnpm lint`, `pnpm check:types`, `pnpm test`. Run `pnpm check:deps` only when adding or removing exports.

**Step 1. Fix icon and meta**
- File: `src/app/layout.tsx` (change `apple` to `/apple-touch-icon.png`).
- Done when: `apple` points to the correct 180x180 file. The Home Screen icon is the logo, with no black background.
- Verify: `curl -sI <host>/apple-touch-icon.png` returns 200. On iPhone: Safari, Share, Add to Home Screen, check the icon.

**Step 2. Add `id` to manifest, decide `start_url`**
- File: `src/app/manifest.ts`.
- Done when: manifest has `id`. The `start_url` decision is made.
- Verify: Lighthouse PWA check on `/dashboard`. Open the icon from the Home Screen and check the first page.

**Step 3. Top safe area**
- File: `Header.tsx` (add `pt-safe`), or wrap in `LayoutClient.tsx`.
- Done when: in standalone, the header sits below the clock. No content under the status bar.
- Verify: Playwright at 375 checks the class. Manual check on an iPhone in standalone.

**Step 4. Replace height with dvh and fallback**
- File: `LayoutClient.tsx:141`, `Sidebar.tsx`, `AppLoading.tsx`, and other files (list with grep).
- Done when: no bare `h-screen` or `min-h-screen` remains. Each place has a vh fallback, then dvh.
- Verify: `grep -rn "h-screen\|min-h-screen" src` only shows places with a fallback. On iPhone: no gap at the bottom, no jump when the address bar changes.

**Step 5. Bottom space for tab bar**
- File: `LayoutClient.tsx:168` (replace `pb-16` with nav height + safe area). `MobileBottomNav.tsx`. `InstallPrompt.tsx:42`.
- Done when: the end of each page is not hidden by the nav. The install card does not cover the tab bar.
- Verify: measure nav height with `getBoundingClientRect` at 375. Scroll to the end of Library and Vocab list, take screenshots.

**Step 6. 44px tap targets on mobile**
- File: `Header.tsx`, `src/components/ui/button.tsx`. Change `sm` and `icon` on mobile, keep desktop with `md:`.
- Done when: icon buttons in the header and nav have a 44x44 area at 375. Desktop is unchanged.
- Verify: Playwright measures `boundingBox` at 375. List buttons still under 44.

**Step 7. Dialogs become bottom sheets on mobile**
- File: `src/components/ui/dialog.tsx:63` (add a `max-sm:` variant that places the sheet at the bottom). Use the style from `drawer.tsx`. Apply to the 5 dialogs listed above.
- Done when: at 375, dialogs open from the bottom and the primary button is not covered. At 768 and up, nothing changes.
- Verify: Playwright opens each dialog at 375 and 1024, takes screenshots. Check closing with Esc.
- Docs: `src/content/docs/{en,vi}/guide/` pages that cover adding words, import, trainers, if they describe how to open these dialogs.

**Step 8. Tables on mobile**
- File: the 8 files with `<table>`. Priority: `FsrsStats.tsx` and `ProblematicVocabsTable.tsx`.
- Done when: the table is inside an `overflow-x-auto` wrapper, or becomes a card list on mobile. The page does not overflow.
- Verify: Playwright compares `document.documentElement.scrollWidth` with `clientWidth` at 320 and 375. They must match.

**Step 9. Chat on mobile**
- File: `src/features/chat/ui/ChatPanel.tsx:18` (add `pt-safe`, `pb-safe`). Decide whether to hide the tab bar when chat is open.
- Done when: the close button works and is not under the notch.
- Verify: open chat at 375, take a screenshot. Check the close button with `boundingBox`.

**Step 10. 16px inputs**
- File: `select`, `textarea`, `command` (if present). Change only places below 16px on mobile.
- Done when: every `input`, `textarea`, `select` has font-size ≥ 16px at 375. No zoom on focus on iPhone.
- Verify: Playwright reads `getComputedStyle(el).fontSize`. Manual check on iPhone.

**Step 11. Breakpoints and screenshots**
- File: no code change. Temporary Playwright script, not committed.
- Done when: `/dashboard`, `/library`, `/vocab-list`, `/vocab-trainer`, `/profile`, `/docs` do not overflow at 320, 375, 768, 1024, 1440, 1920. Screenshots in light and dark.
- Verify: `scrollWidth` = `clientWidth` at every width. Check screenshots by eye.

**Step 12. Test on a real iPhone**
- File: no code change.
- Done when: real Safari, added to Home Screen: header below the status bar, tab bar does not cover content, dialogs become sheets, typing does not zoom, rotation does not break the layout.
- Verify: manual checklist, mark each item pass or fail.

**Step 13. Update Guide docs**
- File: `src/content/docs/en/guide/mobile-app.md` and `src/content/docs/vi/guide/mobile-app.md` (both exist). Add other pages if a screen changes behaviour.
- Done when: en and vi are updated together. New images are added to `DOC_IMAGE_SIZES` in `src/features/docs/ui/DocMarkdown.tsx`.
- Verify: `pnpm test` (includes `load-doc.test.ts`). Read `/docs` at 375.

## 6. Not changed

- App Store, TestFlight, native app, Capacitor, iOS wrapper.
- Backend (`vocab-management-be-2`), API, schema.
- Auth, `src/proxy.ts`, refresh lock.
- Web Push: no push server, no new subscriptions.
- Full offline: no HTML page cache, no IndexedDB.
- Colour palette and fonts.
- Business content, routes, data logic.
- `public/sw.js`, unless decided separately.

## 7. Open questions

1. Do all dialogs on phone become bottom sheets, or only long forms?
2. When chat is open on phone, do we hide the tab bar or keep it?
3. Do we have an iPhone for standalone testing? If not, step 12 cannot be done.
4. When opened from the Home Screen, do we go to `/dashboard` or to the last page the user had open?
5. Do we need a 180x180 icon with no transparency to replace the current `apple-touch-icon.png`?

## 8. Answers to open questions (with real app references)

**Sources read:** Apple HIG (Markdown version). Quizlet returned 403, not verified. Duolingo has no reliable source, so not used as a standard.

**Checked again in code (done by me):**
- `public/apple-touch-icon.png`: `hasAlpha: yes`. As reported.
- `src/app/manifest.ts`: no `start_url`. As reported.
- `src/components/ui/table.tsx:142` is `DataTable`. `:438` has `overflow-x-auto`. Correct.
- `ChatPanel.tsx:18` and `VocabFeedPanel.tsx:144` use `max-sm:`. Correct.
- `ChatBubble.tsx:75` has `fixed right-8 bottom-6`. Correct.
- `VocabTrainerList.tsx:591` uses `DataTable`. Correct.
- Count: `<DataTable` appears 13 times (the earlier report said 11). Other counts differ slightly. The conclusions do not change.

### Q1. Do all dialogs become bottom sheets, or only long forms? [DECIDE]

**Recommendation:**
- Short dialogs (rename, quick choice, view API key, upsell, waitlist): bottom sheet.
- Long forms (add word, create trainer, text target, import): full-screen modal. Cancel on the left, Save on the right.
- Delete confirmation (12 `AlertDialogContent`): keep the centred alert.

**Apple basis:**
- Sheets are for tasks related to the current context. [HIG Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)
- Complex or long flows should use full screen. [HIG Modality](https://developer.apple.com/design/human-interface-guidelines/modality)
- Alerts are for important information that needs attention now. [HIG Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts)
- Show only one sheet at a time. [HIG Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)

**Real apps:**
- Apple Notes uses a nonmodal sheet for text formatting while editing a note. [HIG Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)
- Apple Mail uses an action sheet when discarding a draft. [HIG Action sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets)

**Note:** SwiftUI turns a popover into a sheet automatically on iPhone. On the web we must code it ourselves.

### Q2. When chat is open on phone, hide the tab bar or keep it? [DECIDE]

**Recommendation:** hide the tab bar while chat is open. Chat is full screen, has a clear close button at the top, and has a safe area.

**Basis:** the tab bar should stay visible. The exception is when a modal temporarily covers it. [HIG Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)

**Current state:**
- Below 640px: chat is already full screen (`ChatPanel.tsx:18`). It covers the tab bar.
- 640 to 767px: chat is a floating panel, the tab bar is still visible. This is a breakpoint mismatch, because the code uses `sm` instead of `md`.
- The floating chat button (`ChatBubble.tsx:75`, `bottom-6`) may cover the More tab. This is an estimate from classes; check on a device.
- The chat hint card (`ChatBubble.tsx:35`, `bottom-24`, `w-72`) also needs checking. The earlier report did not cover it.

**Real apps:** I could not confirm a specific chat app that does this. Apple Music puts the MiniPlayer above the tab bar. That is not chat.

### Q3. Do we have an iPhone for standalone testing? [USER DECISION]

The agent has no iPhone. Three options:

| Option | What it does | Risk |
|---|---|---|
| A. You have a real iPhone (iOS 26 or later if possible) | Full Home Screen checklist (step 29) | None |
| B. iOS Simulator (available in this environment) | Open Safari, check layout | The Add to Home Screen flow is not verified |
| C. Skip standalone testing | State it clearly in the report | Safe-area and `start_url` bugs may slip through |

**Default recommendation:** A. If there is no device: B for layout, and state clearly that standalone was not tested.

### Q4. Open from Home Screen to `/dashboard` or the last page? [USER DECISION]

**Recommended default:** `/dashboard`. Add `start_url: '/dashboard'` to `src/app/manifest.ts`.
- Check that `/dashboard` is in `PROTECTED` in `src/proxy.ts`. Not yet checked.

**Basis:**
- `start_url` is the URL opened when the user launches the app from the icon. The browser may not always use it. [MDN start_url](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/start_url)
- HIG Launching recommends restoring the previous state. [HIG Launching](https://developer.apple.com/design/human-interface-guidelines/launching)

**If we choose "last page" (Phase 3):**
- Store the last route in `localStorage`. When opened again in standalone, go to that route if it is still valid.
- Risks: the route was deleted, deep links, login redirects. Must be tested on a device.

### Q5. Do we need a 180x180 icon with no transparency? [DECIDE]

**Answer: yes.** Make a 180x180 PNG, no alpha, square, full background.

**Current state:**
- `public/apple-touch-icon.png` is already 180x180 but has `hasAlpha: yes`.
- `src/app/layout.tsx:21-23` still points `apple` to the 556x554 logo. Must be fixed.

**Basis:**
- 180x180 is the recommended size for iOS. [realfavicongenerator](https://realfavicongenerator.net/blog/apple-touch-icon-the-good-the-bad-the-ugly/)
- HIG App icons: the background must be full and opaque. This rule is for native app icons. [HIG App icons](https://developer.apple.com/design/human-interface-guidelines/app-icons)
- `apple-touch-icon` in HTML overrides the icon declared in the manifest. [firt.dev](https://firt.dev/notes/pwa-ios/)

**Not verified:** what iOS shows in transparent areas. Making it opaque removes the need to guess.

**Background colour:** use an existing colour, `#1a73e8` (`manifest.ts:10`) or `#f8f9fd` (`manifest.ts:9`). Do not add a new colour.

### Reference table of real apps

| App | How it works | Source | Status |
|---|---|---|---|
| Apple Notes | Nonmodal sheet while formatting | HIG Sheets | Verified (Apple docs) |
| Apple Mail | Action sheet when discarding a draft | HIG Action sheets | Verified (Apple docs) |
| Apple Music | MiniPlayer sits above the tab bar | HIG Tab bars | Verified (Apple docs) |
| Anki (AnkiMobile) | Tap the card area to show the answer. Rating buttons have time labels | [Study screen](https://docs.ankiweb.net/ankimobile/study-screen) | Verified (Anki docs) |
| Quizlet | Help page returned 403 | — | Not verified |
| Duolingo | No reliable source found | — | Not verified |

**Note:** the entries above are based on Apple and Anki documentation. The apps have not been tested directly on a device.

## 9. Swap components below md

**Rule:** phone = below `md` (768px). Desktop stays the same.

**Counts (from code):**
- `<DataTable`: 13 places. The table area has `overflow-x-auto` (`table.tsx:438`), so phones scroll sideways.
- `<DialogContent`: 24. `<AlertDialogContent`: 12. `<SelectTrigger`: 29. `<PopoverContent`: 12. `<DropdownMenuContent`: 3. `<Tooltip`: 33 (includes triggers and content).
- The sidebar can only be opened from `Header.tsx:101` (`hidden md:inline-flex`). On phone there is no way to open the sidebar.

**Build 4 shared components first, then apply them to each screen:**
1. `DataTable` gets a `renderCard` prop.
2. A sheet variant for `dialog.tsx`.
3. A popover wrapper that becomes a sheet.
4. A select wrapper that becomes a picker sheet.

**Effort:** S = 1 file, a few lines. M = 2 to 4 files or a new pattern. L = new component or many places.
**Priority:** P1 = Vocab Trainer and shell. P2 = other main pages. P3 = admin and minor parts.

### 9.1 Matrix (Vocab Trainer first)

| ID | Component | file:line | Desktop (md+) | Phone (below md) | App reference | Effort | Priority |
|---|---|---|---|---|---|---|---|
| VT-1 | Trainer list: `DataTable` with 6 columns | `VocabTrainerList.tsx:591` | Table | Card: name, status badge, question type, word count. Action buttons 44px. Checkbox in card corner | [L] | L | P1 |
| VT-2 | Stats by direction (5-column table) | `FsrsStats.tsx:102-132` | Table in a card | Each direction is one card. Metrics in a 2x2 grid | [L] | S | P1 |
| VT-3 | Filters (popover, 2 MultiSelect) | `VocabTrainerHeader.tsx:44-104` | Popover aligned right | Bottom sheet "Filters", with Clear filters and Close | [Po] | S | P1 |
| VT-4 | Start button: icon `h-8 w-8`, label only in Tooltip | `ExamLauncher.tsx:48-65` | Icon, label on hover | 44px button with text or aria-label. Remove tooltip | [Ac], [Cm] | S | P1 |
| VT-5 | Stats button: icon `h-8 w-8` | `FsrsTrainerActions.tsx:37-46` | Icon, tooltip | 44px, with text "Stats" | [Ac] | S | P1 |
| VT-6 | Create/edit trainer form: large dialog, 2 columns from lg, nested AlertDialog | `AddVocabTrainerDialog.tsx:132,142,210` | Centred modal, max 1300px | Full screen, 1 column. Cancel left, Save right. Ask to confirm on close if changed | [S], [M] | L | P1 |
| VT-7 | Pick words for trainer: `DataTable` with checkbox | `VocabSelectionForm.tsx:357` | Table with checkboxes | Card with 44px checkbox. "Select all" bar sticks to the bottom | [L] | M | P1 |
| VT-8 | Selects: scope, filters, question type | `VocabSelectionScope.tsx:51,65`, `VocabSelectionFilters.tsx:81`, `TrainerBasicInfoForm.tsx:159` | Radix select | Picker sheet with a tick mark | [P], [L] | M | P1 |
| VT-9 | Small dialogs: clone, review reminder | `CloneTrainerDialog.tsx:107`, `ReminderPromptDialog.tsx:45` | Centred modal | Bottom sheet | [S] | S | P1 |
| VT-10 | FSRS review: tab bar still visible | `MobileBottomNav.tsx:49` (hidden only on exam) | Not applicable | Decision: hide tab bar like exam. Anki: tap the card area to reveal the answer | [T], [Anki] | S | P2 [USER DECISION] |
| VT-11 | Results and rating grids | `ExamResults.tsx:157`, `FlipCardResults.tsx:76`, `FsrsRatingButtons.tsx:38`, `FsrsReviewStart.tsx:68` | `sm:grid-cols-3` or 4 | Keep. Check `FsrsReviewStart.tsx:68` (3 columns, no breakpoint) at 320px | [Ac] | S | P3 |
| SH-1 | Desktop sidebar | `Sidebar.tsx:80`, `LayoutClient.tsx:149` | Fixed sidebar | Not rendered below md. More menu replaces it (`MobileBottomNav.tsx:111`) | [Sb] | S | P1 |
| SH-2 | Header buttons 40px | `Header.tsx:100,133` (`h-10 w-10`) | 40px | 44px | [Ac] | S | P1 |
| SH-3 | Search (command palette) | `Header.tsx:203`, input `:111-116`, `CMD K` badge `:118-125` | Palette | Full-screen search, badge hidden | No verified source yet | M | P2 |
| SH-4 | Notification bell | `NotificationDropdown.tsx:106,125` (w-96) | Dropdown | Go to `/notifications` | [L] | S | P2 |
| SH-5 | Floating chat button | `ChatBubble.tsx:75` (`bottom-6`) | Bottom right corner | Move above tab bar. Hide when chat is open | [T] | S | P1 |
| SH-6 | Chat panel | `ChatPanel.tsx:18` (`max-sm:`) | 380x600 panel | Full screen below md, with safe area and close button | [T] | M | P2 |
| SH-7 | Install card | `InstallPrompt.tsx:42` (`z-50`) | Only shown on iOS Safari | Move above tab bar | [T] | S | P1 |
| VL-1 | Word list, `table` mode (default) | `VocabList.tsx:135`, `VocabTableView.tsx:115` | Table | Card per word: text, meaning, subject, status. Tap opens detail | [L] | L | P2 |
| VL-2 | `collapse` mode: expand row | `VocabList.tsx:737-773`, `ExpandedRowContent.tsx:61` | Expanding table row | Remove expand, use detail | [L] | merged into VL-1 | P2 |
| VL-3 | View switcher | `VocabViewSwitcher.tsx:15-17` | Two pill buttons | Hide below md | — | S | P2 |
| VL-4 | Feed panel on the right | `VocabFeedPanel.tsx:142-144` (`max-sm:w-full`) | Right drawer, max 448px | Push to `/vocab-list/[id]` | [Sb], [L] | M | P2 |
| VL-5 | Show/hide columns | `ColumnsDropdown.tsx:39-45` | Dropdown w-52 | Hide, because cards have no columns | [Cm] | S | P2 |
| VL-6 | Text target table | `TextTargetsTable.tsx:214` | Table | Card list | [L] | M | P2 |
| VL-7 | Import dialog and preview table | `ImportVocabDialog.tsx:206` (table `:313`, AlertDialog `:267` kept) | 500px modal, table | Full screen. Preview as cards | [S] | M | P2 |
| VL-8 | Popovers: word relations, text target, subject, header | `WordRelationsSection.tsx:313,415`, `TextTargetBalloon.tsx:91`, `SubjectBadgeGroup.tsx:111`, `VocabListHeader.tsx:96`, `TextTargetsContent.tsx:188` | Popover | Bottom sheet | [Po] | M | P2 |
| VL-9 | Word relations tooltip | `WordRelationsDisplay.tsx:84-85` | Hover | Tap opens sheet, or show text | [Cm] | S | P2 |
| VL-10 | Add word dialog (1100px wide) | `AddVocabDialog.tsx:96`, grid `:104` | Wide modal, 2 columns | Full screen, 1 column | [S] | L | P2 |
| VL-11 | Text target dialog (700px) | `TextTargetDialog.tsx:188` | Modal | Full screen | [S] | M | P2 |
| SC-1 | Subject conflicts: table, popover, select, dialog | `ConflictVocabulariesContent.tsx:411,419,435,495,542`, `RowReassignSubjectsPopover.tsx:84` | Table and popover | Card, sheet, picker | [L], [Po], [P] | L | P2 |
| DB-1 | Problematic words table (first page when app opens) | `ProblematicVocabsTable.tsx:87-98` | Tabs and table inside `overflow-x-auto` | Card list. Language tabs scroll sideways | [L] | M | P2 |
| DB-2 | KPIs and charts | `DashboardPageView.tsx:27,38`, `DashboardChartsZone.tsx:16,24` | Already responsive | Keep | — | — | Keep |
| DB-3 | Time range select | `ProgressChart.tsx:37,104` (`h-9`) | Select 36px | Picker sheet, 44px | [P], [Ac] | S | P3 |
| LB-1 | "..." menu on folder card | `LibraryFolderCard.tsx:142-152` | DropdownMenu | Action sheet: Rename, Delete | [A] | S | P2 |
| LB-2 | Create and edit folder dialogs | `CreateFolderModal.tsx:45`, `EditFolderDialog.tsx:39` | Centred modal | Bottom sheet | [S] | S | P2 |
| LB-3 | Language select and search | `LanguageFolderForm.tsx:147,171`, `LibrarySearch.tsx:64` | Select | Picker sheet | [P] | S | P2 |
| ST-1 | Settings menu (left column) | `ProfilePage.tsx:84` | Left column and content | List of items, each opens a sub-page | [L] | M | P2 |
| ST-2 | API key table, subject table, reveal dialog | `ApiKeySection.tsx:99,63`, `ApiKeyRevealDialog.tsx:43`, `SubjectSection.tsx:176,235,155,310` | Plain table and modal | Cards and bottom sheet. Keep AlertDialog | [L], [S] | M | P2 |
| ST-3 | Profile dialog | `ProfileIdentity.tsx:107` | Modal | Sheet | [S] | S | P2 |
| OT-1 | Support, upsell, waitlist, connect-ai tabs | `SupportButton.tsx:105,127`, `UpsellModal.tsx:31`, `WaitlistModal.tsx:37`, `PlatformGuide.tsx:22` | Modal, tabs | Sheet. Select becomes picker. Tabs scroll sideways | [S], [P] | S | P2/P3 |
| AD-1 | Five admin tables | `AdminUsersTable.tsx:115`, `CacheStatsPanel.tsx:52`, `AdminLanguageList.tsx:36`, `BroadcastHistoryList.tsx:37`, `AdminWordTypeList.tsx:36` | Table | Keep. Admin is a desktop tool | — | — | P3 [USER DECISION] if admin should work on phone |
| AD-2 | Admin dialogs, selects, popovers, tooltips | `WordTypeFormDialog.tsx:39`, `PlanFormDialog.tsx:35`, `LanguageFormDialog.tsx:39`, `AdminUsersFilters.tsx:21,33`, `UserRecipientPicker.tsx:60`, `AdminUserCells.tsx:35`, `LanguageRowActions.tsx:29` | Modal, select, popover, tooltip | Sheet, picker, popover becomes sheet, label shown | [S], [P], [Po], [Cm] | S | P3 |
| OT-2 | Delete confirmation dialogs (12 AlertDialog) | `DeleteAccountDialog.tsx:55`, `ConfirmDeleteDialog.tsx:34` | Centred alert | Keep | [Al] | — | Keep |

Source key for the "App reference" column: see section 9.4.

### 9.2 Phases

- **Phase 1 (low risk, no route change):**
  - `renderCard` for `DataTable`, used for VT-1 and VT-2.
  - VT-3, VT-4, VT-5, VT-9.
  - Sheet variant for small dialogs (LB-2, ST-3, VT-9, the dialogs in OT-1).
  - SH-1, SH-2, SH-5, SH-7.
- **Phase 2 (structure, may change routes):**
  - Full screen for long forms: VT-6, VL-7, VL-10, VL-11.
  - Picker sheet: VT-8, LB-3, DB-3, OT-1.
  - Popover becomes sheet: VL-8, SC-1.
  - Vocab list as cards with push to detail: VL-1 to VL-4, VL-6.
  - Full-screen chat: SH-6. Notifications and settings get their own pages: SH-4, ST-1.
  - Decide nav for review: VT-10.
- **Phase 3 (polish):**
  - Swipe on cards for quick actions.
  - Long press to open a menu. [HIG Context menus](https://developer.apple.com/design/human-interface-guidelines/context-menus)
  - Sheet motion and detents.
  - Restore last route (Q4).
  - Review the More tab. HIG warns that overflowing tabs are hard to find.
  - Skeleton loading for cards. Admin on phone, if you choose.

### 9.3 Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Route changes (Phase 2) | Guide docs in en and vi must be updated (AGENTS.md) | Related pages: `vocab-list.md`, `classic-trainer.md`, `spaced-repetition.md`, `ai-assistant.md`, `notifications.md`, `profile.md`, `subjects.md`, `mobile-app.md`. Run `load-doc.test.ts` |
| Sorting and columns lost on phone | Users cannot sort | Add a sort button to the card list |
| Full-screen form dismissed by swipe | Typed data lost | Ask to confirm if there are changes |
| Several sheets at once | User loses track | `AddVocabTrainerDialog.tsx:210` has a nested AlertDialog. Check the order |
| `DataTable` used in 13 places | Desktop regression | Gate with `md:`. Compare screenshots before and after at 1024px |
| Hover becomes tap | Tooltip lost | Show labels permanently |
| Breakpoint mismatch | Chat and feed panel switch at 640px, the rest at 768px | Change `max-sm:` to `max-md:` (step 15). **This changes behaviour at 640–767px and needs approval** |
| Select and popover are custom on web | Focus trap, Esc, keyboard support lost | Manual keyboard test |
| No back button in standalone | Sub-pages are hard to leave | Phase 2 adds an in-app back button. Swipe-back in standalone is not verified |
| Shared dialog variant | Changes the default everywhere | Opt-in per dialog |

### 9.4 Sources

- [L] Lists and tables: https://developer.apple.com/design/human-interface-guidelines/lists-and-tables
- [S] Sheets: https://developer.apple.com/design/human-interface-guidelines/sheets
- [M] Modality: https://developer.apple.com/design/human-interface-guidelines/modality
- [T] Tab bars: https://developer.apple.com/design/human-interface-guidelines/tab-bars
- [A] Action sheets: https://developer.apple.com/design/human-interface-guidelines/action-sheets
- [P] Pickers: https://developer.apple.com/design/human-interface-guidelines/pickers
- [Al] Alerts: https://developer.apple.com/design/human-interface-guidelines/alerts
- [Ac] Accessibility (default control 44x44 pt, minimum 28x28 pt): https://developer.apple.com/design/human-interface-guidelines/accessibility
- [Cm] Context menus: https://developer.apple.com/design/human-interface-guidelines/context-menus
- [Sb] Sidebars: https://developer.apple.com/design/human-interface-guidelines/sidebars
- [Lu] Launching: https://developer.apple.com/design/human-interface-guidelines/launching
- [Po] SwiftUI popover (on iPhone, a popover becomes a sheet): https://developer.apple.com/documentation/swiftui/view/popover(ispresented:attachmentanchor:arrowedge:content:)
- [Anki] AnkiMobile study screen: https://docs.ankiweb.net/ankimobile/study-screen
- [firt] firt.dev, iOS PWA: https://firt.dev/notes/pwa-ios/
- [MDN] start_url: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/start_url

## 10. New steps

The old steps 11 and 12 are replaced by step 29 and the iPhone checklist. Numbering continues from 14.

14. **Icon and `start_url`** (do after you decide Q4 and Q5)
    - Files: `src/app/layout.tsx:21-23` (change `apple` to a 180x180 file with no alpha). `src/app/manifest.ts` (add `start_url` if `/dashboard` is chosen).
    - Done when: `apple` points to the right file. The file has no alpha. `start_url` is set as decided.
    - How to verify: `sips -g hasAlpha public/apple-touch-icon.png` prints `no`. `curl -sI` on the file returns 200. On iPhone (if available): add to Home Screen, icon is correct, opens the right page.

15. **Phone boundary is `md`** (needs your approval because it changes behaviour at 640–767px)
    - Files: `src/features/chat/ui/ChatPanel.tsx:18`, `src/features/vocab-list/ui/VocabFeedPanel.tsx:144`.
    - Done when: no `max-sm:` remains for phone layout in these two files.
    - How to verify: `grep -n "max-sm:"` returns nothing for both files. At 700px chat is full screen. At 800px chat is a floating panel.

16. **`renderCard` for `DataTable`** — DONE (FE), not committed. `renderCard` receives the TanStack `Row`, not the raw row data. Desktop card list is in the DOM but hidden with `md:hidden` (extra DOM per row). Tests: `src/components/ui/table.test.tsx` (3 tests). Measured: at 800px a visible table shows on Vocab List and Vocab Trainer.
    - Files: `src/components/ui/table.tsx:142-184` (new prop), `:438` (below md show cards instead of the table if `renderCard` is set).
    - Done when: without `renderCard` the output is exactly the same as before. With the prop, below md shows cards, from md up shows the table.
    - How to verify: unit tests with and without the prop. Playwright screenshots at 1024px before and after, no pixel difference. At 375px no `table` is visible.

17. **VT-1: card list for trainers** — DONE (FE), not committed. New files: `VocabTrainerCard.tsx`, `TrainerBadges.tsx`. Measured at 375 and 320: no horizontal overflow, 0 visible tables on `/vocab-trainer`.
    - Files: `src/components/vocab-trainer/VocabTrainerList.tsx:591` (pass `renderCard`). A new card file is created during the work.
    - Done when: at 320 and 375px no horizontal scroll. Each trainer has a card. Checkbox and buttons reach 44px.
    - How to verify: Playwright checks `document.documentElement.scrollWidth <= clientWidth`. Measure button `boundingBox` ≥ 44. `pnpm lint`, `pnpm check:types`, `pnpm test`.

18. **VT-4 and VT-5: labelled icon buttons, 44px** — DONE (FE), not committed. Uses `max-md:h-11` (not `h-11 md:h-10`) so desktop stays 32px. Note: `DeleteActionButton.tsx` (shared) also changes below md.
    - Files: `src/components/vocab-trainer/ExamLauncher.tsx:51-59`, `src/components/vocab-trainer/FsrsTrainerActions.tsx:39-45`.
    - Done when: each button has text or an aria-label. Phone does not rely on a tooltip.
    - How to verify: Playwright `getByRole('button', { name })` finds each button. Measured size ≥ 44.

19. **VT-2: stats by direction as cards** — DONE (FE), not committed. Measured at 375: 0 visible tables on `/vocab-trainer/<id>/stats`.
    - Files: `src/components/vocab-trainer/fsrs-stats/FsrsStats.tsx:102-132`.
    - Done when: below md no visible `<table>`. From md up the table stays.
    - How to verify: Playwright counts `table:visible` = 0 at 375 and = 1 at 1024.

23. **AddVocabTrainerDialog full screen on phone (VT-6)** — DONE (FE), not committed. `dialog.tsx` has opt-in `mobileFullScreen` (default false). Below md: Cancel | title | Save top bar, scrolling body, safe-area footer, X hidden. Unsaved changes → discard confirm (Keep editing / Discard). Measured at 375: full screen (top 0, bottom at screen edge, radius 0), no overflow. Discard: typed text → prompt; Keep editing keeps the form; no change → closes directly. Edit mode with prefilled values: no false prompt. At 1024: unchanged (centred, 12px radius, footer Cancel/Create, Cancel closes without prompt). Not done: AddVocabDialog, ImportVocabDialog, TextTargetDialog (still centred on phone).
35. **Re-run sweep (partial, Chrome, not committed)** — Phone 320/375: dashboard, subjects, vocab-list, vocab-trainer, profile, library: 0 horizontal overflow, 0 visible tables. Desktop 1024 and 800: tables still visible where expected (dashboard, subjects, vocab-list, vocab-trainer). Note: a 768 iframe reports innerWidth 767, so md behaviour is checked at 800. Small targets (<40px) still present: subjects 3 (phone), vocab-trainer 10 (phone), library 2. Not measured: dark mode, exam page, forms (step 34). Steps 23, 26, 27, 28 are not built yet.
21–22. **Popovers and selects become sheets below md** — DONE (FE), not committed. Wrappers: `components/ui/responsive-popover.tsx`, `components/ui/responsive-select.tsx`, hook `hooks/useIsBelowMd.ts`. Measured at 375: "Sort by" picker is a bottom sheet (full width, grabber, 44px options, selected item marked). At 1024: select stays a popover next to the trigger. Not done: word-relations autocomplete (VL-8, would cover input and keyboard), SubjectBadgeGroup (hover/focus open), admin recipient picker (AD-2, P3).
20. **Dialogs become sheets (opt-in variant)** — DONE (FE), not committed. `dialog.tsx` has a `mobileSheet` prop (default false, desktop output unchanged). Applied to 8 dialogs: CloneTrainer, ReminderPrompt, EditFolder, CreateFolder, ProfileIdentity, Upsell (`components/premium/`), Waitlist (`components/landing/pricing/`), SupportButton. Not applied: ApiKeyRevealDialog (decision), AlertDialogs, long forms. Measured at 375: "Create New Folder" is a bottom sheet (bottom at screen edge, grabber, 16px top radius). At 1024: centred, 12px radius, unchanged. Unit tests: `dialog.test.tsx` (2 tests).
    - Files: `src/components/ui/dialog.tsx:63` (add a variant). Apply to `CloneTrainerDialog.tsx:107`, `ReminderPromptDialog.tsx:45`, `EditFolderDialog.tsx:39`, `CreateFolderModal.tsx:45`, `ProfileIdentity.tsx:107`, `ApiKeyRevealDialog.tsx:43`, `UpsellModal.tsx:31`, `WaitlistModal.tsx:37`, `SupportButton.tsx:105`.
    - Done when: below md opens from the bottom, has a grabber, scrollable content, safe area at the bottom. From md up unchanged.
    - How to verify: Playwright opens each dialog at 375 and 1024, takes screenshots. Check Esc and focus trap. Use `DrawerContent side="bottom"` (`drawer.tsx:15`) as the model.

21. **Popovers become sheets, and trainer filters**
    - Files: first `VocabTrainerHeader.tsx:44-104`. Then `WordRelationsSection.tsx:313,415`, `TextTargetBalloon.tsx:91`, `SubjectBadgeGroup.tsx:111`, `VocabListHeader.tsx:96`, `TextTargetsContent.tsx:188`, `RowReassignSubjectsPopover.tsx:84`, `ConflictVocabulariesContent.tsx:411`, `UserRecipientPicker.tsx:60`.
    - Done when: below md it is a sheet. From md up it stays a popover.
    - How to verify: Playwright opens each popover at 375 and 1024. Check keyboard and Esc.

22. **Selects become picker sheets**
    - Files: first `VocabSelectionScope.tsx:51,65`, `VocabSelectionFilters.tsx:81`, `TrainerBasicInfoForm.tsx:159`. Then the rest (see VT-8, LB-3, DB-3, OT-1).
    - Done when: below md opens a sheet with a tick mark. Keyboard and screen reader still work.
    - How to verify: Playwright selects an item, checks role `option` and `aria-checked`. Manual keyboard test.

23. **VT-6: trainer form becomes full screen**
    - Files: `src/components/vocab-trainer/AddVocabTrainerDialog.tsx:132,142,210`.
    - Done when: below md it covers the screen. Cancel and Save are on the top bar. One column. Closing with changes asks for confirmation. From md up unchanged.
    - How to verify: Playwright creates a trainer at 375, tries to close with changes, checks that Save is inside the safe area, takes a screenshot. Update `classic-trainer.md` and `spaced-repetition.md` (en and vi) if they describe creating a trainer.

24. **Vocab list as cards, push to detail (Phase 2)** — DONE (FE), not committed. New `VocabCard.tsx`. The detail route `/vocab-list/[id]` already existed. Measured at 375: 8 card links visible, 0 tables on the list. Still open: `/vocab-list/[id]` shows `TextTargetsTable` (a table) on phone. Guide `vocab-list.md` updated in en and vi.
    - Still shows a table below md, outside these steps: Dashboard `ProblematicVocabsTable` (DB-1), Subjects `SubjectSection` (ST-2), `TextTargetsTable` on the detail page (VL-6), `VocabSelectionForm` (VT-7), `ImportVocabDialog` result view (VL-7). Step 33 cannot pass until DB-1 and ST-2 are done.
    - Files: `src/features/vocab-list/ui/VocabList.tsx:135` (below md defaults to cards), `VocabViewSwitcher.tsx:15-17` (hidden below md), `VocabTableView.tsx:115` (`renderCard`), `VocabFeedPanel.tsx:142-144` (goes to `/vocab-list/[id]`).
    - Done when: at 375 no table. Tapping a card opens detail. From md up the table and switcher stay.
    - How to verify: Playwright at 375 and 1024. Open `/vocab-list/[id]` and check the content. Update `vocab-list.md` (en and vi).

25. **Chat, chat button, install card, sidebar and header buttons** — DONE (FE), not committed. Chat button hidden while chat is open (below md), measured at 375: `display: none` when open. Chat panel gets safe-area padding below sm (Chrome shows 0 px, as expected without a real notch). Install card gets a max-md bottom offset of 4.1rem plus the safe-area inset, not measured (iOS Safari only). Sidebar `max-md:hidden` (still in DOM, unreachable on phone). Desktop: chat button stays visible when chat is open (open question). Tab bar not hidden (Q2 still open). Gap: `/docs` is not in the phone More menu.
    - Files: `ChatBubble.tsx:75` (below md move above tab bar, hide when chat is open). `ChatBubble.tsx:35` (check hint card). `ChatPanel.tsx:18` (safe area, close button). `InstallPrompt.tsx:42` (move above tab bar). `LayoutClient.tsx:149` (do not render sidebar below md). `Header.tsx:100,133` (44px). `Header.tsx:118-125` (hide CMD K badge below md).
    - Done when: chat button does not cover More. Install card does not cover tab bar. Header buttons 44px. No sidebar on phone.
    - How to verify: Playwright compares `boundingBox` of the chat button with the tab bar at 375. Take screenshots. Update `ai-assistant.md` (en and vi) if chat behaviour changes.

26. **Hover tooltips become always-visible labels**
    - Files: `WordRelationsDisplay.tsx:84-85`, `AdminUserCells.tsx:35`, `LanguageRowActions.tsx:29`, `FillInBlankExam.tsx:254,299` (check carefully because it is exam).
    - Done when: on phone every action has text or an aria-label. No hover needed.
    - How to verify: `grep -n "Tooltip"` on these files. Playwright checks accessible names.

27. **Decide nav for review (VT-10)**
    - Files: `src/components/dashboard/MobileBottomNav.tsx:49` (add the review route to the hidden pattern if you choose).
    - Done when: as you decide.
    - How to verify: Playwright opens `/vocab-trainer/<id>/review` at 375 and checks whether the nav is hidden or shown.

28. **Own pages for notifications and settings (Phase 2)**
    - Files: `src/components/notifications/NotificationDropdown.tsx:106,125` (below md the bell links to `/notifications`). `src/components/settings/ProfilePage.tsx:84` (list of items and sub-pages).
    - Done when: below md the bell opens `/notifications`. Settings is a list with sub-pages.
    - How to verify: Playwright goes to the page and back. Update `notifications.md` and `profile.md` (en and vi). Run `pnpm test`.

29. **Overall check (replaces the old steps 11 and 12)**
    - Files: temporary Playwright script, not committed.
    - Done when: 6 main routes (`/dashboard`, `/library`, `/vocab-list`, `/vocab-trainer`, `/profile`, `/docs`) do not overflow at 320, 375, 768, 1024, 1440, 1920. No visible `table` below md. Buttons reach 44px. Light and dark screenshots reviewed.
    - How to verify: run the script and review screenshots. `pnpm lint`, `pnpm check:types`, `pnpm test`. iPhone checklist if a device is available.

## 11. Not changed (additional)

- Desktop (md and up): tables, sidebar, popovers, dialogs stay the same.
- Backend, API, auth, `src/proxy.ts`, refresh lock: not changed.
- Sort and pagination logic: not changed. Only how data is shown on phone changes.
- `public/sw.js`: not changed in this round.
- No new colours, no font change, no new dependency.
- Admin: phone layout not changed in this round, unless you ask (AD-1, AD-2).
- Landing page and `/docs`: layout not changed.
- Exam: tab bar stays hidden as it is now.
- Quizlet and Duolingo are not used as UI standards, because they could not be verified.
- Card, sheet wrapper and picker wrapper files will be created during the work. This plan does not create code files.
- Not committed. This plan does not change code files.

## 12. Chrome test results (390×844 frame)

**Method (no iPhone needed):**
- Tool: Claude in Chrome (your Chrome). The app runs locally at `localhost:3001` (`dev:next` script). You were already signed in, so pages that need login were tested.
- Read-only. No data created, changed or deleted. No code changed.
- Chrome could not resize the window (the command reported OK but `innerWidth` stayed 2133). So pages were loaded in a same-origin `iframe` of 390×844. Checked: `innerWidth` = 390. Media queries inside the frame use 390 px.
- Measured: horizontal overflow (`scrollWidth` > `clientWidth`), visible tables, buttons under 44 px in view, chat button covering the More tab, error pages.
- **Limitation:** this is Chrome, not iOS Safari. No notch, home indicator, Add to Home Screen, or real safe area. These still need an iPhone or Simulator.

**Results per page (390 px):**

| Page | Horizontal overflow (scrollWidth) | Visible tables | Buttons < 44 px (in view) | Chat button covers More tab |
|---|---|---|---|---|
| /dashboard | No (390) | 1 | 9 | Yes |
| /library | **Yes (405)** | 0 | 13 | Yes |
| /subjects | **Yes (492)** | 1 | 13 | Yes |
| /vocab-list | **Yes (514)** | 1 | 20 | Yes |
| /vocab-trainer | **Yes (723)** | 1 | 14 | Yes |
| /vocab-trainer/<id>/stats | **Yes (576)** | 1 | 7 | Yes |
| /vocab-trainer/<id>/review | No (390) | 0 | 15 | Yes |
| /profile | **Yes (570)** | 0 | 13 | Yes |
| /connect-ai | No (390) | 0 | 9 | Yes |
| /notifications | No (390) | 0 | 10 | Yes |
| /search | No (390) | 0 | 9 | Yes |
| /admin | **Yes (684)** | 0 | 10 | Yes |
| /docs | No (373) | 0 | 25 | No tab bar (public page) |
| /verify-email | No (390) | 0 | 1 | No tab bar |
| /api-keys | **Not measured** (tool blocked because the page shows an API key) | — | — | — |
| /vocab-trainer/<id>/exam | **Not measured** (redirected to /vocab-trainer) | — | — | — |

**Result at 320 px:** dashboard overflows by 359 px (39 px over). vocab-trainer overflows at 723 px.

**Summary (before steps 30–32):**
- 7 of 12 app pages overflowed horizontally at 390 px.
- The chat button covered the More tab on all 12 app pages.
- Header search font was 14 px, under 16 px. iOS zooms in on focus. This appeared on every app page.
- Header buttons were 40×40 px, under 44 px.
- Tables were still visible on phone in vocab-trainer, vocab-list, subjects, stats and dashboard.

**Cause of overflow (checked):**
- `src/app/(app)/LayoutClient.tsx:155`: main column had `flex flex-1 flex-col` but no `min-w-0`. Measured `min-width: auto`. So the column grew to its widest child (header, table, buttons), and the whole page widened.
- The header (`Header.tsx`) has several buttons and a fixed-width search field that do not wrap on phone.

**Already correct:**
- Desktop sidebar hidden on phone.
- Tab bar with 4 tabs + More shows correctly.
- Dashboard shows one column.
- Review, connect-ai, notifications and search pages do not overflow.
- Chat opens full screen at 390×844. When open it covers the bottom tab bar (measured: the centre of the More tab is inside the chat frame).

**Not tested or not done yet:**
- Dialogs, forms, popovers, selects, dropdowns (need clicks).
- /api-keys: you check this page yourself, or accept it as not tested.
- Exam page: needs the right path.
- Dark mode.
- Breakpoints 768 and 1024 (checking the switch from phone to desktop).
- Other pages at 320 px.
- Chat hint card (`ChatBubble.tsx:35`) and install card (only shown on iOS Safari).

**Note:** the round "N" button at the bottom left is the Next.js dev button. It appears only in development, not in production. Ignore it when reviewing.

**Screenshots:** 2 images saved in this session's tool-results folder: dashboard (chat button covering More) and vocab-trainer (table cut off).

## 13. New steps from the test results (30–35)

30. **Fix the root horizontal overflow (do first, highest priority)** — DONE, not committed.
    - Changed 3 lines to `min-w-0`: `LayoutClient.tsx:155`, `Header.tsx:96`, `Header.tsx:109`.
    - Measured in Chrome: all 12 app pages at 390 px have `scrollWidth` = 390 (before: 7 pages overflowed, 405 to 723 px). Dashboard and Vocab Trainer at 320 px: 320 (before: 359 and 723). Desktop 1024 px: no overflow.
    - Lint 0 errors (151 existing warnings), types and 718 tests passed according to the FE agent's report. The lead did not re-run them.
    - Tables still scroll sideways inside their own box. Handled in steps 16 to 19.
    - Files: `src/app/(app)/LayoutClient.tsx:155` (add `min-w-0` to the main column). `LayoutClient.tsx:168` (add `min-w-0` to the content area). `src/components/dashboard/Header.tsx` (header shrinks or wraps on phone).
    - Done when: the 7 pages that overflowed (section 12) have `scrollWidth` ≤ 390. Desktop layout unchanged.
    - How to verify: re-run the Chrome measurement at 390 and 320. Compare with the table in section 12. `pnpm lint`, `pnpm check:types`, `pnpm test`.

31. **Header on phone: search 16px, buttons 44px** — DONE, not committed.
    - Changed: `Header.tsx` search input `text-base md:text-sm`. CMD K hidden below `md`. Header and theme button `h-11 w-11 md:h-10 md:w-10`. `NotificationDropdown.tsx` (bell) and `SupportButton.tsx` (support button) use the same size. These files were not in the original step list, but they are header buttons that were 40 px.
    - Measured in Chrome: at 390 and 320 px, search 16 px, 3 header buttons all 44×44, CMD K hidden, no overflow. At 1024 px: search 14 px, CMD K shown, buttons 40 px (unchanged).
    - Lint 0 errors, types and 718 tests passed (re-run by the lead). One Tailwind class-order warning in `Header.tsx` was fixed with `eslint --fix`.
    - Files: `Header.tsx:111-116` (16px font on phone). `Header.tsx:100,133` (44px buttons). `Header.tsx:118-125` (CMD K hidden below md).
    - Done when: search font ≥ 16px. Header buttons ≥ 44px at 390.
    - How to verify: browser measurement of search font size and header button sizes at 390 and 1024.

32. **Chat button does not cover the More tab** — DONE (by FE agent), not committed.
    - Changed: `ChatBubble.tsx:75` chat button adds `max-md:bottom-[calc(3.875rem+env(safe-area-inset-bottom))]`. `ChatBubble.tsx:35` hint card adds `max-md:bottom-[calc(8.375rem+env(safe-area-inset-bottom))]`. Only changes below `md`. `ChatPanel.tsx` unchanged (step 25).
    - Measured in Chrome at 390 px: all 12 app pages have `moreOverlapFixedEls` = 0 and `scrollWidth` = 390. The chat button sits about 13 px above the top of the tab bar. Desktop 1024 px: the chat button is still 23 px from the bottom, as before.
    - Not measured: chat hint card (only shown in some cases) and InstallPrompt (iOS Safari only). They may still overlap the tab bar.
    - Lint 0 errors, types and 718 tests passed (re-run by the lead).
    - Files: `ChatBubble.tsx:75` (move button above tab bar below md). `ChatBubble.tsx:35` (hint card position).
    - Done when: no fixed element covers More on the 12 app pages.
    - How to verify: re-run the "chat covers More" check and review screenshots.
    - Open decision Q2 (hide tab bar while chat is open) remains in step 25.

33. **Tables on phone (re-check after steps 16–19, 24, DB-1 and ST-2)** — MEASURED, met at 320 and 375 px (not committed).
    - Measured in Chrome: 0 visible tables on `/dashboard`, `/subjects`, `/vocab-list`, `/vocab-trainer`, `/vocab-trainer/<id>/stats`, `/profile` at 320 and 375 px. No horizontal overflow. Desktop (800 and 1024 px): tables still visible on dashboard, subjects, vocab list and trainer.
    - Still open, not part of this check: the `/vocab-list/[id]` detail page still shows `TextTargetsTable` on phone (VL-6). `ImportVocabDialog` result view and `VocabSelectionForm` (VL-7, VT-7).
    - Open decisions for DB-1 and ST-2: (a) dashboard problematic word cards are not tappable yet (desktop rows have no link). (b) On phone, subjects reorder uses up and down buttons, not drag. (c) API key reveal dialog stays a dialog (no sheet variant).
    - Original check text: Done when: on phone (390) no visible `table` on vocab-trainer, vocab-list, subjects, stats, dashboard.
    - Done when: on phone (390) no visible `table` on vocab-trainer, vocab-list, subjects, stats, dashboard.
    - How to verify: script counts `visibleTables` = 0 at 390.

34. **Measure what is not yet tested**
    - Dialogs, forms, popovers, selects, dropdowns at 390 (click script, screenshots).
    - /api-keys: you check it, or accept as not tested.
    - Exam page: find the right path, then measure.
    - Dark mode. Breakpoints 768 and 1024.

35. **Re-run everything with the measurement script**
    - Done when: 12 app pages do not overflow at 320, 390, 768, 1024. No chat button covering More. Search ≥ 16px. Buttons ≥ 44px in view.
    - How to verify: run the Chrome script and compare with the table in section 12. Review screenshots of the main pages.

**Nothing else changed in this round:** no code changed in the test round itself, no commit, no account data changed.

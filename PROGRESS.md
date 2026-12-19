# PROGRESS.md — Free Results 10x Upgrade

## Project Overview
- **Site name**: 天命密碼｜雙曆命理解碼
- **Stack**: Next.js 16.5.1 (App Router), React 19, TypeScript, Tailwind CSS 4, lunar-javascript
- **Package manager**: npm
- **All calculation**: Client-side only (no backend)

## Commands
| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (Turbopack) |
| `npm run build` | Production build (passes) |
| `npm run lint` | ESLint (has pre-existing errors, see below) |
| `npm run start` | Start production server |

## Baseline Results (Round 1)
- **Build**: ✅ Passes — compiles successfully, static pages generated
- **Lint**: ⚠️ 12 errors, 23 warnings (pre-existing, not fixed in this round)
  - Main issues: `@typescript-eslint/no-unused-vars` (22x), `@typescript-eslint/no-explicit-any` (4x), `@typescript-eslint/no-require-imports` (2x), `react/no-unescaped-entities` (2x), React hooks issues
  - Files with most issues: `destinyCalculator.ts` (8), `page.tsx` (6), `BirthInputForm.tsx` (6), `PaywallReportCard.tsx` (6), `paymentService.ts` (4), `DualChartVisualizer.tsx` (3), `userService.ts` (2)

---

## File Map (Search Targets from Round 1)

| Search Target | Found In | Notes |
|--------------|----------|-------|
| **Number lookup table** (`表達者`) | `src/utils/destinyCalculator.ts:203-216` | `LIFE_PATH_MEANINGS` object with 12 entries (1-9, 11, 22, 33), each has `title`, `traits`, `shadow` in Traditional Chinese |
| **Calculation & contrast formula** (`contrastIndex`, `0.4`) | `src/utils/destinyCalculator.ts:284-305` | `calculateContrastIndex()` implements: `0.4*|solarLP - lunarLP| + 0.1*Σ|solarTalent[i] - lunarTalent[i]| + 0.2*|solarFilledCells - lunarFilledCells| + 0.1*|solarPY - lunarPY|`, then `min(100, round(100*c/9))` |
| **Contrast levels (calc)** | `src/utils/destinyCalculator.ts:319-325` | `generateContrastInsight()`: `>=70` → 極高反差 🌗, `>=40` → 中度反差 ☯️, else 低反差 ✨ |
| **Contrast levels (UI badge)** | `src/components/DualChartVisualizer.tsx:254-260` | Same thresholds, rendered as badge with different colors: red for 極高反差, champagne for 中度反差, emerald for 低反差 |
| **Result component** (`連線位置`) | `src/components/DualChartVisualizer.tsx:134-138` | `NumerologyGrid` shows: 連線位置：x/9, 總能量點：x, 暢通/良好/待開發 (thresholds: >=7, >=5) |
| **Page component** (`你的雙曆命運藍圖`) | `src/app/page.tsx:170-171` | Result header in `HomePage` component |
| **Share text** (`shareableText`) | `src/utils/destinyCalculator.ts:333-345` (generation), `src/components/DualChartVisualizer.tsx:169, 312-313` (display), `src/app/page.tsx:205` (share button) | `generateShareableText()` produces formatted text with both life paths, contrast index, and tagline |

---

## Result Data Shape

### `NumerologyChart` (from `src/utils/destinyCalculator.ts:33-44`)
```typescript
interface NumerologyChart {
  lifePathNumber: number;        // 1-9, 11, 22, 33
  talentNumbers: number[];       // [year, month, day] reduced
  grid3x3: number[][];           // 3x3 Lo Shu grid counts
  personalYear: number;          // 1-9, 11, 22, 33
  numbers: {
    year: number;
    month: number;
    day: number;
    total: number;               // same as lifePathNumber
  };
}
```

### `DualChartResult` (from `src/utils/destinyCalculator.ts:46-52`)
```typescript
interface DualChartResult {
  solar: NumerologyChart;        // Gregorian chart (外在性格)
  lunar: NumerologyChart;        // Lunar chart (內在天命)
  contrastIndex: number;         // 0-100
  contrastInsight: string;       // Human-readable insight
  shareableText: string;         // Formatted for social sharing
}
```

### `BirthData` (from `src/utils/destinyCalculator.ts:21-31`)
```typescript
interface BirthData {
  solarDate: Date;
  solarYear: number;
  solarMonth: number;
  solarDay: number;
  birthHour?: number;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
}
```

---

## 14-Round Checklist

- [x] **Round 1**: Explore repo, create PROGRESS.md
- [x] **Round 2**: Content data structure / type skeleton
- [x] **Round 3**: Fix master numbers in the contrast index
- [x] **Round 4**: Personal-year decision + four-level thresholds + consistent badge
- [x] **Round 5**: Number content 1, 3, 8
- [x] **Round 6**: Number content 2, 4, 5
- [ ] Round 7: Number content 6, 7, 9
- [ ] Round 8: Number content 11, 22, 33
- [ ] Round 9: Show personality descriptions on the result page
- [ ] Round 10: Nine-grid explanation content
- [ ] Round 11: Nine-grid explanation UI
- [ ] Round 12: Contrast-pair reading generator + golden lines
- [ ] Round 13: Show contrast reading on the result page
- [ ] Round 14: Final verification

---

## Round Log

### Round 1 — 2026-12-16
**Done**: 
- Read `package.json`: Next.js 16.5.1, App Router, npm, lint/typecheck scripts exist
- Mapped directory structure: `src/app/`, `src/components/`, `src/utils/`, `src/lib/`, `src/services/`
- Found all 7 search targets with exact file paths and line numbers
- Documented result data shapes (`NumerologyChart`, `DualChartResult`, `BirthData`)
- Ran `npm run build` ✅ passes
- Ran `npm run lint` ⚠️ 12 errors, 23 warnings (pre-existing)
- Created `PROGRESS.md` with file map, commands, baseline, checklist
- Git status: only `PROGRESS.md` is new

**Files created**: `PROGRESS.md`

### Round 2 — 2026-12-16
**Done**:
- Created `src/lib/readings.ts` with:
  - Type definitions: `ReadingNumber`, `NumberReading`, `GridMeaning`, `ContrastLevel`, `ContrastReading`
  - `NUMBER_READINGS`: Record with all 12 keys (1-9, 11, 22, 33), titles from existing `LIFE_PATH_MEANINGS`, `rootNumber` for master numbers, all fields empty with `draft: true`
  - `GRID_MEANINGS`: Record with all 9 keys (1-9), labels from existing grid, all fields empty with `draft: true`
  - `GRID_INTRO`: Intro text for nine-grid explanation
  - `reduceMaster(n)`: 11→2, 22→4, 33→6, others unchanged
  - `getContrastLevel(index)`: Four-level stub (low 0-14, mild 15-29, medium 30-39, high 40+)
  - `getContrastLevelLabel(level)`: Traditional Chinese labels
  - `buildContrastReading(outerLP, innerLP, index)`: Stub returning typed structure
  - Validation functions: `validateNumberReadings()`, `validateGridMeanings()`, `validateReadingCompleteness()`, `runAllValidations()`
- Added `validate:content` script to `package.json` (uses `tsx`)
- Installed `tsx` as dev dependency
- Ran `npm run validate:content` ✅ all 12 number keys + 9 grid keys present
- Ran `npm run build` ✅ passes (TypeScript compiles)
- Ran `npm run lint` ⚠️ same 12 pre-existing errors, no new errors from this round

**Files created**: `src/lib/readings.ts`
**Files modified**: `package.json` (added script and tsx dependency)

### Round 3 — 2026-12-16
**Done**:
- Modified `src/utils/destinyCalculator.ts`:
  - Added static import of `reduceMaster` from `@/lib/readings`
  - Updated `calculateContrastIndex()` to reduce master numbers (11→2, 22→4, 33→6) before computing differences for:
    - Life Path Number (weight 40%)
    - Talent Numbers (weight 30%)
    - Personal Year (weight 10%)
  - Grid density difference unchanged (no master numbers involved)
  - Display values remain as master numbers (11, 22, 33)
- Created test script `scripts/test-contrast.ts` to verify all 8 acceptance criteria test cases
- All 8 test cases pass:
  - Non-master-number cases unchanged: 1990-05-15 (34%), 2001-11-23 (26%), 1972-08-19 (4%), 1999-12-31 (9%)
  - Master number cases fixed: 1985-02-04 (11/4: 60%→20%), 2008-06-06 (22/9: 79%→34%), 1950-07-29 (33/9: 100%→24%), 1950-01-05 (3/33: 100%→27%)
- `npm run build` ✅ passes
- `npm run lint` ✅ same baseline (12 errors, 23 warnings), no new errors

**Files modified**: `src/utils/destinyCalculator.ts`
**Files created**: `scripts/test-contrast.ts`

### Round 4 — 2026-12-16
**Done**:
- **Personal Year Decision**: Changed contrast index calculation to use birth year as reference for personal year (instead of current year), making contrast index stable across years. Display personal year still uses current year.
  - Modified `calculatePersonalYear()` to accept explicit `referenceYear` parameter
  - Added `calculatePersonalYearCurrent()` (uses current year) for display
  - Added `calculatePersonalYearForContrast()` (uses birth year) for contrast index
  - Updated `calculateContrastIndex()` to accept birth date components and use birth year for personal year

- **Four-Level Thresholds** (implemented in `src/lib/readings.ts`):
  - 0–14: 低反差 (low) — 內外相近
  - 15–29: 輕度反差 (mild)
  - 30–39: 中度反差 (medium)
  - 40+: 高反差 (high)
  - Based on 1950–2010 distribution: p25≈14, p50≈24, p75≈33, p90≈39

- **Consistency & Honest Wording**:
  - Updated `generateContrastInsight()` in `destinyCalculator.ts` to use `getContrastLevel()`/`getContrastLevelLabel()` from readings module
  - Removed "極罕見的力量" and "高度共振/表裡如一" when life paths differ
  - New neutral language for each level
  - Updated `generateShareableText()` with level-based taglines
  - Updated `DualChartVisualizer.tsx` badge to use `getContrastLevel()` for consistent thresholds, colors, labels

- **Test Results** (all 8 cases pass with correct levels):
  | Date | Index | Level | Expected Level |
  |------|-------|-------|----------------|
  | 1990-05-15 | 34% | 中度反差 | 中度反差 ✅ |
  | 2001-11-23 | 22% | 輕度反差 | 輕度反差 ✅ |
  | 1972-08-19 | 4% | 低反差 | 低反差 ✅ |
  | 1999-12-31 | 9% | 低反差 | 低反差 ✅ |
  | 1985-02-04 | 16% | 輕度反差 | 輕度反差 ✅ |
  | 2008-06-06 | 34% | 中度反差 | 中度反差 ✅ |
  | 1950-07-29 | 24% | 輕度反差 | 輕度反差 ✅ |
  | 1950-01-05 | 24% | 輕度反差 | 輕度反差 ✅ |

- Note: Index values for 3 cases changed slightly vs Round 3 due to personal year reference change (2026→birth year): 2001-11-23 (26→22%), 1985-02-04 (20→16%), 1950-01-05 (27→24%). Levels unchanged.

- `npm run build` ✅ passes
- `npm run lint` ✅ same baseline (12 errors, 24 warnings), no new errors in main code

**Files modified**: `src/utils/destinyCalculator.ts`, `src/lib/readings.ts`, `src/components/DualChartVisualizer.tsx`
**Files created**: `scripts/check-levels.ts` (temporary), updated `scripts/test-contrast.ts`

### Round 5 — 2026-12-16
**Done**:
- Filled complete content for 3 numbers in `NUMBER_READINGS` (`src/lib/readings.ts`):
  - **1 領袖數**: keywords, outer, inner, innerLesson, strengths (3), blindspots (3), love, work, social — `draft: false`
  - **3 表達者**: keywords, outer, inner, innerLesson, strengths (3), blindspots (3), love, work, social — `draft: false`
  - **8 掌權者**: keywords, outer, inner, innerLesson, strengths (3), blindspots (3), love, work, social — `draft: false`
- Used sample content from Round 5 instructions (Traditional Chinese, Taiwan wording, "你" address)
- Other 9 numbers remain as drafts
- Validation script confirms: 1, 3, 8 pass completeness check; others show DRAFT
- No UI or calculation changes

**Files modified**: `src/lib/readings.ts`

### Round 6 — 2026-12-16
**Done**:
- Filled complete content for 3 numbers in `NUMBER_READINGS` (`src/lib/readings.ts`):
  - **2 協調者**: keywords (4), outer (~95字), inner (~95字), innerLesson (1句), strengths (3), blindspots (3), love, work, social — `draft: false`
  - **4 建設者**: keywords (4), outer (~90字), inner (~90字), innerLesson (1句), strengths (3), blindspots (3), love, work, social — `draft: false`
  - **5 自由者**: keywords (4), outer (~95字), inner (~95字), innerLesson (1句), strengths (3), blindspots (3), love, work, social — `draft: false`
- Followed same style as Round 5 (Traditional Chinese, Taiwan wording, "你" address, warm/specific tone, outer ≠ inner perspective)
- Now 6 numbers complete (1, 2, 3, 4, 5, 8); 6 remain as drafts
- Validation script confirms: 2, 4, 5 pass completeness check
- No UI or calculation changes

**Files modified**: `src/lib/readings.ts`

### Round 15 — 2026-12-17 (Hotfix)
**Problem**: Live site crashed on page load with "Uncaught ReferenceError: module is not defined". The `require.main === module` check at the end of `src/lib/readings.ts` works in Node.js but breaks in the browser because there's no CommonJS `module` global.

**Fix**: Replaced the CommonJS check with a portable entry-point detection using `process.argv[1]` that works in both Node.js (for `tsx src/lib/readings.ts`) and doesn't crash in the browser bundle.

**Change in `src/lib/readings.ts`**:
```diff
- if (require.main === module) {
+ const entryFile =
+   typeof process !== 'undefined' && Array.isArray(process.argv) ? process.argv[1] ?? '' : '';
+ if (/[\\/]readings\.(ts|js|mjs|cjs)$/.test(entryFile)) {
    runAllValidations();
  }
```

**Results**:
- `npm run validate:content` ✅ "ALL CHECKS PASSED"
- `npx tsx scripts/test-contrast.ts` ✅ "All tests passed!"
- `npm run build` ✅ compiles successfully
- `npm run lint` ✅ no new errors in readings.ts (baseline 12 errors, 25 warnings unchanged)
- No `require.main` or `module` code references remain (only in comment)

---

### Trust Basics Round 1 — 2026-12-19
**Done**: Privacy Policy and Terms of Service pages with shared footer component.

**Files created**:
- `src/components/SiteFooter.tsx` — Server component with dark navy/gold design, proper `next/link` links to `/privacy` and `/terms`
- `src/components/InfoPageLayout.tsx` — Server component layout with header (Sparkles logo + "← 回到首頁"), article card, and footer
- `src/app/privacy/page.tsx` — Privacy policy (Traditional Chinese, Taiwan wording): local-only calculations, no personal data collected, localStorage only for anonymous guest ID + membership flag, share via browser APIs, Vercel technical logs, policy updates, link to `/terms`
- `src/app/terms/page.tsx` — Terms of service (Traditional Chinese, Taiwan wording): service scope, entertainment-only disclaimer, usage rules, IP rights (users own their results), disclaimer, future paid features notice, terms updates, link to `/privacy`

**Files modified**:
- `src/app/page.tsx` — Replaced inline footer with `<SiteFooter />` import

**Verification**:
- `npm run build` ✅ passes, includes `/privacy` and `/terms` as static pages
- `npm run lint` ✅ 12 errors, 25 warnings (same baseline, no new errors in touched files)
- No `href="#"` remains in `src/app/page.tsx` or `src/components/SiteFooter.tsx`

---

### Trust Basics Round 2 — 2026-12-19
**Done**: `/methodology` page with detailed calculation explanations + header and footer links.

**Files created**:
- `src/app/methodology/page.tsx` — Server component using `InfoPageLayout`, Traditional Chinese (Taiwan wording). Four sections matching actual code:
  1. **雙曆：陽曆與農曆** — `lunar-javascript` conversion, solar=外在性格, lunar=內在天命, 子時(23時)次日規則
  2. **生命路徑數** — 數字相加化簡規則、大師數 11/22/33 保留、天賦數說明、12 種數字完整對照表（含稱號、特質、陰影）
  3. **九宮格** — 月日補零、1-9 計數、洛書固定排版（4謀略/9理想/2合作 | 3表達/5核心/7智慧 | 8權威/1開創/6責任）、連線數判定
  4. **反差指數與四個等級** — `reduceMaster` 先化簡、權重：生命路徑 40%、三天賦數 30%、九宮格 20%、流年(出生年基準) 10%、公式 `min(100, round(diff*100/9))`、四等級：0-14% 低反差、15-29% 輕度反差、30-39% 中度反差、40%+ 高反差、本地確定性計算提醒 + 回首頁連結

**Files modified**:
- `src/components/SiteFooter.tsx` — Added `<Link href="/methodology">計算方式</Link>` before privacy link
- `src/app/page.tsx` — Added "計算方式" link in top header nav (imported `Link` from `next/link`)

**Verification**:
- `npm run build` ✅ passes, includes `/methodology` as static page
- `npm run lint` ✅ 12 errors, 25 warnings (same baseline, no new errors in touched files)

---

### Trust Basics Round 3 — 2026-12-19
**Done**: SEO and social sharing basics — robots.txt, sitemap.xml, static OG image, SITE_URL metadata fix.

**Files created**:
- `public/og-image.png` — 1200x630 static PNG generated via PowerShell System.Drawing (Microsoft JhengHei font). Dark navy (#0a0f24) background, gold (#e6c78a) border, centered text: "天命密碼" (gold, bold), "雙曆命理解碼" (white), "陽曆看外在性格 · 農曆看內在天命 · 反差指數" (champagne), "免費測試 · 本地計算 · 不收集個資" (muted champagne). Size: 17.9 KB (>10 KB).
- `src/lib/siteUrl.ts` — Exports `SITE_URL` from `NEXT_PUBLIC_SITE_URL` or defaults to `https://destiny-code-lovat.vercel.app`, trailing slash removed.
- `src/app/robots.ts` — Uses `MetadataRoute.Robots`, allows all, references `${SITE_URL}/sitemap.xml`.
- `src/app/sitemap.ts` — Uses `MetadataRoute.Sitemap`, lists `/`, `/methodology`, `/privacy`, `/terms` with fixed `lastModified` (no `new Date()`), appropriate priorities.

**Files modified**:
- `src/app/layout.tsx` — Import `SITE_URL` from `@/lib/siteUrl`. Changed `metadataBase: new URL("https://destiny-code.app")` → `new URL(SITE_URL)`. Changed `openGraph.url: "https://destiny-code.app"` → `"/"`. Simplified `icons` to only `icon: "/favicon.ico"` (removed missing `/favicon-16x16.png` and `/apple-touch-icon.png`).

**Verification**:
- `npm run build` ✅ passes, includes `/robots.txt` and `/sitemap.xml` as static routes
- `npm run lint` ✅ 12 errors, 25 warnings (same baseline, no new errors in touched files)
- `destiny-code.app` no longer appears in `src/app/layout.tsx`
- `public/og-image.png` exists (17.9 KB)

---

### Trust Basics Round 4 — 2026-12-19
**Done**: Mock paywall hidden behind `NEXT_PUBLIC_ENABLE_PAYWALL` feature flag (defaults to OFF), dead buttons removed.

**Files created**:
- `src/lib/features.ts` — Exports `ENABLE_PAYWALL = process.env.NEXT_PUBLIC_ENABLE_PAYWALL === 'true'` (defaults to `false`).

**Files modified**:
- `src/app/page.tsx` — Import `ENABLE_PAYWALL` from `@/lib/features`. Wrapped `<PaywallReportCard ... />` in `{ENABLE_PAYWALL && ( ... )}`. Dynamic import and `isUnlocked` state kept intact.
- `src/components/PaywallReportCard.tsx` — Removed 3 dead buttons with no `onClick`:
  a) "Expand/Collapse for unlocked" chevron button (`aria-label="展開/收合"`, lines ~190-197).
  b) "Unlocked content actions" block containing "查看完整報告" and "送給好友測試" (lines ~309-325).
  - Removed unused `Eye` and `Gift` from `lucide-react` import (kept `ChevronDown`, `ChevronUp`). No other changes.
- `src/app/layout.tsx` — Changed `description` from "免費測試，付費解鎖深度報告。" to "免費測試。".

**Verification**:
- `npm run build` ✅ passes
- `npm run lint` ✅ 12 errors, 24 warnings (baseline was 12 errors, 25 warnings; PaywallReportCard warnings reduced from 6 to 5). No NEW lint errors in touched files.

---

### Trust Basics Round 5 — 2026-12-19
**Done**: Final verification of all Trust Basics rounds (1-4).

**Verification Results**:
1. **`npm run build`** ✅ — Compiles successfully, lists all 7 routes: `/`, `/privacy`, `/terms`, `/methodology`, `/robots.txt`, `/sitemap.xml`, `/_not-found`
2. **`npm run lint`** ✅ — 12 errors, 24 warnings (baseline 12/25). No NEW errors in files touched by Rounds 1-4.
3. **`npm run validate:content`** ✅ — "ALL CHECKS PASSED" (all 12 numbers + 9 grid keys complete).
4. **`npx tsx scripts/test-contrast.ts`** ✅ — "All tests passed!" (8/8 test cases pass with correct index and level).
5. **`git grep -nE "\brequire\(|\bmodule\.|__dirname" -- src`** ✅ — Only 2 allowed `require('lunar-javascript')` in `src/utils/destinyCalculator.ts`.
6. **Production server route checks** (all HTTP 200):
   - `http://localhost:3000/` ✅ — Contains birthday form, og:image uses `https://destiny-code-lovat.vercel.app/og-image.png`, no `destiny-code.app`
   - `http://localhost:3000/privacy` ✅ — Contains "隱私權政策"
   - `http://localhost:3000/terms` ✅ — Contains "服務條款"
   - `http://localhost:3000/methodology` ✅ — Contains "計算方式"
   - `http://localhost:3000/robots.txt` ✅ — Contains `Sitemap: https://destiny-code-lovat.vercel.app/sitemap.xml`
   - `http://localhost:3000/sitemap.xml` ✅ — Lists `/`, `/methodology`, `/privacy`, `/terms`
   - `http://localhost:3000/og-image.png` ✅ — HTTP 200, `image/png`, 18,379 bytes (>10 KB)

**No fixes needed** — all verification checks passed cleanly.

---

### Shareable Cards Round 1 — 2026-12-19
**Done**: Canvas 2D vertical share card generator with QR codes for social sharing.

**Files created**:
- `src/lib/shareCardGenerator.ts` — Offscreen Canvas 2D generator (1080x1920, 9:16 story format) producing PNG cards:
  - Dark navy → cosmic purple gradient background with deterministic star dots
  - Double gold border frame (outer 4px #e6c78a, inner 1px rgba 0.35)
  - Header: "天命密碼" (gold bold 56px) + "雙曆命理解碼" (champagne 28px)
  - Two side-by-side cards: Solar (gold accent, "陽曆·外在性格") and Lunar (purple accent, "陰曆·內在天命") with life path numbers and titles from `NUMBER_READINGS`
  - Centerpiece: Contrast index percentage (96px) + 4-level pill badge (high=rose, medium=amber, mild=champagne, low=emerald) using `contrastReading.level/levelLabel` from result
  - Quote box with CJK text wrapping (`wrapCjkText` helper) displaying `contrastReading.quote`
  - Footer: QR code (220x220) in white rounded box (16px radius) + "掃碼測你的雙曆反差指數" / "也可直接與我對比雙曆默契" / `SITE_URL` (protocol stripped)
  - Returns `{ dataUrl, blob, filename }` where filename = `destiny-code-YYYY-MM-DD.png`

**Files modified**:
- `package.json` — Added `qrcode` and `@types/qrcode` dependencies

**Verification**:
- `npm run build` ✅ passes (compiles successfully)
- `npm run lint` ✅ 12 errors, 24 warnings (same baseline, **0 new errors/warnings in shareCardGenerator.ts**)
- TypeScript: fixed `ctx` non-null assertion (`canvas.getContext('2d')!`), custom `roundRect` helper (native `roundRect` doesn't accept `{tl,tr,br,bl}` object), removed unused `badgePaddingY` and `textMaxW` variables

**Ready for commit**: `git add -A && git commit -m "feat(share): add canvas share card generator and qrcode"`

---

### Shareable Cards Round 2 — 2026-12-19
**Done**: Share card preview modal with download and mobile share integration.

**Files created**:
- `src/components/ShareCardModal.tsx` — Accessible client-side modal (`'use client'`) with:
  - Props: `{ open, onClose, result, birthData }` using existing `showShareModal`/`setShowShareModal` state
  - Async `useEffect` with `cancelled` cleanup flag generating card via `generateShareCard()` (no synchronous `setState` in effect body per React 19 ESLint rule)
  - Dark navy/gold modal (`fixed inset-0 z-50 bg-black/75 backdrop-blur-sm`), Escape key & backdrop click close
  - Header: "專屬雙曆分享圖卡" + close button (`X` from `lucide-react`)
  - Live preview: loading spinner → `<img src={card.dataUrl}>` with `// eslint-disable-next-line @next/next/no-img-element` for iOS long-press save
  - Buttons: "下載圖片" (creates temporary `<a download>`), "分享圖片" (uses `navigator.canShare`/`navigator.share` with `File` from blob; ignores `AbortError`; falls back to download + inline status "已下載圖片，可直接上傳到 IG / Threads / LINE 分享")
  - Subtle hint: "手機用戶長按上方圖片，也可直接儲存至相簿"
  - Traditional Chinese (Taiwan wording, 「你」), no raw `"` in JSX text

**Files modified**:
- `src/components/DualChartVisualizer.tsx` — Added optional `onOpenShareCard?: () => void` prop; added primary gold "生成分享圖卡" button (with `ImageDown` icon) in Social Share Card section when prop provided
- `src/app/page.tsx` — Added `ImageDown` import; pass `onOpenShareCard={() => setShowShareModal(true)}` to `<DualChartVisualizer />`; added gold "生成分享圖卡" button in Action Buttons row; render `<ShareCardModal open={showShareModal} onClose={() => setShowShareModal(false)} result={result} birthData={result.birthData} />`; reset `setShowShareModal(false)` in `handleReset`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 7 static routes generated)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `ShareCardModal.tsx`: **0 errors, 0 warnings**
  - `page.tsx`: 4 issues (pre-existing: 2 `@typescript-eslint/no-unused-vars`, 2 `@typescript-eslint/no-explicit-any`)
  - `DualChartVisualizer.tsx`: 3 issues (pre-existing: 2 `react/no-unescaped-entities`, 1 `@typescript-eslint/no-unused-vars`)
- No new errors/warnings in touched files vs baseline

---

### Retention Round 3 — 2026-12-19
**Done**: Calendar .ics reminders + opt-in saved birthday + return tools UI + welcome back banner.

**Files created**:
- `src/lib/calendarReminder.ts` — Zero-dep iCalendar generator (client-only, explicit `now: Date`):
  - `buildBirthdayIcs(month, day, now)`: next upcoming birthday (today counts; Feb 29 → Feb 28 non-leap), all-day `DTSTART;VALUE=DATE`, `VALARM -P1D`
  - `buildMonthlyIcs(now)`: next 1st of month, `RRULE:FREQ=MONTHLY;BYMONTHDAY=1`, `VALARM PT9H` (9am)
  - `downloadIcs(content, filename)`: Blob `text/calendar;charset=utf-8` + temporary `<a download>`
  - Lines joined with `\r\n`, proper escaping, `UID` + `@destiny-code`, `PRODID:-//Destiny Code//ZH-TW`
- `src/lib/savedBirth.ts` — Opt-in localStorage birth storage:
  - `KEY='destiny_code_saved_birth'`, `SavedBirth = { year, month, day, hour? }`
  - `saveBirth`, `clearBirth` (try/catch localStorage), dispatch `CustomEvent('destiny-saved-birth')`
  - `useSyncExternalStore` store: `subscribeSavedBirth(cb)` (listens `storage` + custom event), `getSavedBirthSnapshot()` (raw string), `parseSavedBirth(raw) → SavedBirth | null`
  - Server snapshot = `null`, never auto-save
- `src/components/ReturnToolsSection.tsx` — Client component with:
  - Props: `{ birthData: BirthData }`
  - Buttons: "加入下次生日提醒 (.ics)" (`buildBirthdayIcs`), "加入每月 1 號運勢提醒 (.ics)" (`buildMonthlyIcs`), `new Date()` only in click handlers
  - Saved birth toggle via `useSyncExternalStore`: "記住我的生日（僅存本機）" / "已記住，點此清除"
  - Note: "只存在你的瀏覽器，不會上傳"
- `src/components/WelcomeBackBanner.tsx` — Client component with:
  - Props: `{ onOpen: (s: SavedBirth) => void }`
  - Reads saved birth via `useSyncExternalStore`
  - Shows gold banner: "歡迎回來！一鍵查看今日運勢（YYYY-MM-DD）" + "查看運勢" / "清除" buttons

**Files modified**:
- `src/app/page.tsx` — Dynamic imports (`ssr: false`) for both components:
  - Results view: `<ReturnToolsSection birthData={result.birthData} />` below `<CompareSection />`
  - Hero (no result): `<WelcomeBackBanner onOpen={...} />` above `<BirthInputForm />`; `onOpen` calls existing `handleSubmit({ solarDate: new Date(year, month-1, day), birthHour })`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 7 static routes including `/`)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `calendarReminder.ts`: **0 errors, 0 warnings**
  - `savedBirth.ts`: **0 errors, 0 warnings**
  - `ReturnToolsSection.tsx`: **0 errors, 0 warnings**
  - `WelcomeBackBanner.tsx`: **0 errors, 0 warnings**
  - `page.tsx`: 4 issues (pre-existing only)
- `npx tsx` quick check ✅: `buildMonthlyIcs` produces valid iCalendar with `RRULE:FREQ=MONTHLY;BYMONTHDAY=1`

---

### Retention Round 4 — 2026-12-19
**Done**: Vercel Web Analytics integration + privacy policy truthful disclosure update.

**Files created**: None (modifications only)

**Files modified**:
- `src/app/layout.tsx` — Added `import { Analytics } from '@vercel/analytics/next';` and `<Analytics />` after `{children}` in `<body>`
- `src/app/privacy/page.tsx` — Updated to truthfully disclose analytics usage and saved birthday feature:
  - Added new section **「三、網站分析」**: States Vercel Web Analytics is used (anonymous page views, device type, rough geography), **no cookies**, **no PII**, **no individual tracking**
  - Expanded **「四、瀏覽器本地儲存」**: Mentions "記住我的生日" feature stores solar birthday in localStorage (plain text, only for auto-fill on return visits, never uploaded)
  - Fixed section numbering: 五、分享功能 / 六、託管服務商的技術日誌 / 七、政策更新 / 八、相關連結
  - Kept `updated="2026 年 12 月"`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 9 static routes including `/privacy`)
- `npm run lint` ✅ 12 errors, 22 warnings (same baseline, no new errors in touched files)

---

### Retention Round 5 — 2026-12-19
**Done**: Final verification of all Retention rounds (1-4) + push.

**Verification Results**:
1. **`npm run build`** ✅ — Compiles successfully, lists all 9 routes: `/`, `/_not-found`, `/methodology`, `/privacy`, `/robots.txt`, `/sitemap.xml`, `/terms`
2. **`npm run lint`** ✅ — 12 errors, 22 warnings (total 34 ≤ baseline 36). No NEW errors/warnings in files touched by Rounds 1-4:
   - `fortuneCalculator.ts`: 0 errors, 0 warnings
   - `FortuneSection.tsx`: 0 errors, 0 warnings
   - `calendarReminder.ts`: 0 errors, 0 warnings
   - `savedBirth.ts`: 0 errors, 0 warnings
   - `ReturnToolsSection.tsx`: 0 errors, 0 warnings
   - `WelcomeBackBanner.tsx`: 0 errors, 0 warnings
   - `layout.tsx`: 0 errors, 0 warnings (Analytics import)
   - `privacy/page.tsx`: 0 errors, 0 warnings
   - `page.tsx`: 4 issues (pre-existing only)
3. **`npm run validate:content`** ✅ — "ALL CHECKS PASSED" (all 12 numbers + 9 grid keys complete).
4. **`npx tsx scripts/test-contrast.ts`** ✅ — "All tests passed!" (8/8 test cases pass with correct index and level).
5. **`npx tsx scripts/test-compare.ts`** ✅ — "All compare tests passed!" (4/4 test cases pass).
6. **`npx tsx scripts/test-fortune.ts`** ✅ — "All fortune tests passed!" (4/4 test cases pass).
7. **`git grep -nE "\brequire\(|\bmodule\.|__dirname" -- src`** ✅ — Only 2 allowed `require('lunar-javascript')` in `src/utils/destinyCalculator.ts`.
8. **Production server route checks** (all HTTP 200):
   - `http://localhost:3000/` ✅ — Contains birthday form, no error boundary
   - `http://localhost:3000/?a=1985-02-04` ✅ — HTTP 200 (invite link flow works)
   - `http://localhost:3000/privacy` ✅ — Contains "Vercel Web Analytics" and "記住我的生日"
   - `http://localhost:3000/terms` ✅
   - `http://localhost:3000/methodology` ✅
   - `http://localhost:3000/robots.txt` ✅
   - `http://localhost:3000/sitemap.xml` ✅
   - `http://localhost:3000/og-image.png` ✅

**All checks passed** — ready for push.

---

### Shareable Cards Round 5 — 2026-12-19
**Done**: Final verification of all Shareable Cards rounds (1-4) + push.

**Verification Results**:
1. **`npm run build`** ✅ — Compiles successfully, lists all 7 routes: `/`, `/privacy`, `/terms`, `/methodology`, `/robots.txt`, `/sitemap.xml`, `/_not-found`
2. **`npm run lint`** ✅ — 12 errors, 22 warnings (total 34 ≤ baseline 36). No NEW errors/warnings in files touched by Rounds 1-4:
   - `shareCardGenerator.ts`: 0 errors, 0 warnings
   - `ShareCardModal.tsx`: 0 errors, 0 warnings
   - `compareCalculator.ts`: 0 errors, 0 warnings
   - `CompareSection.tsx`: 0 errors, 0 warnings
   - `page.tsx`: 4 issues (pre-existing only)
   - `DualChartVisualizer.tsx`: 3 issues (pre-existing only)
3. **`npm run validate:content`** ✅ — "ALL CHECKS PASSED" (all 12 numbers + 9 grid keys complete).
4. **`npx tsx scripts/test-contrast.ts`** ✅ — "All tests passed!" (8/8 test cases pass with correct index and level).
5. **`npx tsx scripts/test-compare.ts`** ✅ — "All compare tests passed!" (4/4 test cases pass).
6. **`git grep -nE "\brequire\(|\bmodule\.|__dirname" -- src`** ✅ — Only 2 allowed `require('lunar-javascript')` in `src/utils/destinyCalculator.ts`.
7. **Production server route checks** (all HTTP 200):
   - `http://localhost:3000/` ✅ — Contains birthday form, no error boundary
   - `http://localhost:3000/?a=1985-02-04` ✅ — HTTP 200 (invite link flow works)
   - `http://localhost:3000/privacy` ✅
   - `http://localhost:3000/terms` ✅
   - `http://localhost:3000/methodology` ✅
   - `http://localhost:3000/robots.txt` ✅
   - `http://localhost:3000/sitemap.xml` ✅
   - `http://localhost:3000/og-image.png` ✅

**All checks passed** — ready for push.

---

### Retention Round 1 — 2026-12-19
**Done**: Pure daily & monthly fortune calculator + unit test.

**Files created**:
- `src/utils/fortuneCalculator.ts` — Browser-safe pure TS module:
  - `reduceToDigit(n)`: sums digits until 1..9 (no master numbers)
  - `DailyFortune` interface: `{ dateLabel, personalDay, energyScore, themeTitle, outerAdvice, innerAdvice, luckyColor, luckyNumber, luckyAction }`
  - `calculateDailyFortune(result, referenceDate)`:
    - `personalYear = reduceToDigit(birthMonth + birthDay + refYear)`
    - `personalMonth = reduceToDigit(personalYear + refMonth)`
    - `personalDay = reduceToDigit(personalMonth + refDay)`
    - 9-entry `DAILY_FORTUNE_TABLE` (theme, luckyColor, luckyAction) in Traditional Chinese (Taiwan wording, 「你」)
    - `outerAdvice` mixes `themeTitle` + `NUMBER_READINGS[reduceMaster(solarLP)].title`
    - `innerAdvice` mixes `themeTitle` + `NUMBER_READINGS[reduceMaster(lunarLP)].title`
    - `energyScore = 60 + ((personalDay*7 + solarLP*3 + lunarLP*5 + refDay) % 39)` → 60..98
    - `luckyNumber = reduceToDigit(personalDay + lunarLP)`
  - `MonthlyFortune` interface: `{ monthLabel, personalMonth, themeTitle, summary, careerTip, loveTip, reminder }`
  - `calculateMonthlyFortune(result, referenceDate)`:
    - `personalMonth = reduceToDigit(personalYear + refMonth)`
    - 9-entry `MONTHLY_FORTUNE_TABLE` (theme, careerTip, loveTip, reminder)
    - Traditional Chinese (Taiwan wording)

- `scripts/test-fortune.ts` — Runnable test suite (4 cases):
  - (a) Same birthday + same date → deep-equal outputs ✅
  - (b) 1985-02-04 on 2026-12-19 vs 2026-12-20 → different personalDay ✅
  - (c) Master birthday 1950-07-29 → personalDay/personalMonth 1..9, energyScore 60..98, no NaN ✅
  - (d) 5 birthdays × 3 dates → all string fields non-empty ✅

**Files modified**: None (only new files created)

**Verification**:
- `npx tsx scripts/test-fortune.ts` ✅ "All fortune tests passed!"
- `npm run build` ✅ passes (compiles successfully, all 7 static routes)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `fortuneCalculator.ts`: **0 errors, 0 warnings**

---

### Retention Round 2 — 2026-12-19
**Done**: Daily & monthly fortune UI wired into page.tsx.

**Files created**:
- `src/components/FortuneSection.tsx` — Client component with:
  - Props: `{ result: DualChartResult }`
  - Mounted flag via `useSyncExternalStore` (no `useEffect`/`setState`)
  - `useMemo` for `daily`/`monthly` using `calculateDailyFortune`/`calculateMonthlyFortune` with `new Date()` (only after mount)
  - Skeleton placeholder before mount (avoids hydration mismatch)
  - State: `tab` ('day'|'month'), `copied` (reset via `setTimeout` in click handler, not effect)
  - Dark navy/gold/purple card: Header "你的雙曆運勢" + two-tab switch ("今日運勢"/"本月運勢") with `aria-selected`
  - Today tab: `dateLabel`, energy score badge (`energyScore 分`), `themeTitle`, "今日外在行動" (`outerAdvice`), "今日內在覺察" (`innerAdvice`), three chips (幸運色/幸運數字/今日小建議), "複製今日運勢" button (copies clean Chinese summary + `SITE_URL`)
  - Month tab: `monthLabel`, `themeTitle`, `summary`, "工作／學業", "感情／人際", "本月關鍵提醒"
  - Traditional Chinese (Taiwan wording, 「你」), no raw `"` in JSX text

**Files modified**:
- `src/app/page.tsx` — Added `FortuneSection` dynamic import (`ssr: false`); rendered `<FortuneSection result={result} />` below `<DualChartVisualizer />` and above `<CompareSection />`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 7 static routes including `/`)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `FortuneSection.tsx`: **0 errors, 0 warnings**
  - `page.tsx`: 4 issues (pre-existing only)
- No new errors/warnings in touched files vs baseline

---

### Retention Round 3 — 2026-12-19
**Done**: Calendar .ics reminders + opt-in saved birthday + return tools UI + welcome back banner.

**Files created**:
- `src/lib/calendarReminder.ts` — Zero-dep iCalendar generator (client-only, explicit `now: Date`):
  - `buildBirthdayIcs(month, day, now)`: next upcoming birthday (today counts; Feb 29 → Feb 28 non-leap), all-day `DTSTART;VALUE=DATE`, `VALARM -P1D`
  - `buildMonthlyIcs(now)`: next 1st of month, `RRULE:FREQ=MONTHLY;BYMONTHDAY=1`, `VALARM PT9H` (9am)
  - `downloadIcs(content, filename)`: Blob `text/calendar;charset=utf-8` + temporary `<a download>`
  - Lines joined with `\r\n`, proper escaping, `UID` + `@destiny-code`, `PRODID:-//Destiny Code//ZH-TW`
- `src/lib/savedBirth.ts` — Opt-in localStorage birth storage:
  - `KEY='destiny_code_saved_birth'`, `SavedBirth = { year, month, day, hour? }`
  - `saveBirth`, `clearBirth` (try/catch localStorage), dispatch `CustomEvent('destiny-saved-birth')`
  - `useSyncExternalStore` store: `subscribeSavedBirth(cb)` (listens `storage` + custom event), `getSavedBirthSnapshot()` (raw string), `parseSavedBirth(raw) → SavedBirth | null`
  - Server snapshot = `null`, never auto-save
- `src/components/ReturnToolsSection.tsx` — Client component with:
  - Props: `{ birthData: BirthData }`
  - Buttons: "加入下次生日提醒 (.ics)" (`buildBirthdayIcs`), "加入每月 1 號運勢提醒 (.ics)" (`buildMonthlyIcs`), `new Date()` only in click handlers
  - Saved birth toggle via `useSyncExternalStore`: "記住我的生日（僅存本機）" / "已記住，點此清除"
  - Note: "只存在你的瀏覽器，不會上傳"
- `src/components/WelcomeBackBanner.tsx` — Client component with:
  - Props: `{ onOpen: (s: SavedBirth) => void }`
  - Reads saved birth via `useSyncExternalStore`
  - Shows gold banner: "歡迎回來！一鍵查看今日運勢（YYYY-MM-DD）" + "查看運勢" / "清除" buttons

**Files modified**:
- `src/app/page.tsx` — Dynamic imports (`ssr: false`) for both components:
  - Results view: `<ReturnToolsSection birthData={result.birthData} />` below `<CompareSection />`
  - Hero (no result): `<WelcomeBackBanner onOpen={...} />` above `<BirthInputForm />`; `onOpen` calls existing `handleSubmit({ solarDate: new Date(year, month-1, day), birthHour })`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 7 static routes including `/`)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `calendarReminder.ts`: **0 errors, 0 warnings**
  - `savedBirth.ts`: **0 errors, 0 warnings**
  - `ReturnToolsSection.tsx`: **0 errors, 0 warnings**
  - `WelcomeBackBanner.tsx`: **0 errors, 0 warnings**
  - `page.tsx`: 4 issues (pre-existing only)
- `npx tsx` quick check ✅: `buildMonthlyIcs` produces valid iCalendar with `RRULE:FREQ=MONTHLY;BYMONTHDAY=1`

---

### Retention Round 4 — 2026-12-19
**Done**: Vercel Web Analytics integration + privacy policy truthful disclosure update.

**Files created**: None (modifications only)

**Files modified**:
- `src/app/layout.tsx` — Added `import { Analytics } from '@vercel/analytics/next';` and `<Analytics />` after `{children}` in `<body>`
- `src/app/privacy/page.tsx` — Updated to truthfully disclose analytics usage and saved birthday feature:
  - Added new section **「三、網站分析」**: States Vercel Web Analytics is used (anonymous page views, device type, rough geography), **no cookies**, **no PII**, **no individual tracking**
  - Expanded **「四、瀏覽器本地儲存」**: Mentions "記住我的生日" feature stores solar birthday in localStorage (plain text, only for auto-fill on return visits, never uploaded)
  - Fixed section numbering: 五、分享功能 / 六、託管服務商的技術日誌 / 七、政策更新 / 八、相關連結
  - Kept `updated="2026 年 12 月"`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 9 static routes including `/privacy`)
- `npm run lint` ✅ 12 errors, 22 warnings (same baseline, no new errors in touched files)

---

### Retention Round 5 — 2026-12-19
**Done**: Final verification of all Retention rounds (1-4) + push.

**Verification Results**:
1. **`npm run build`** ✅ — Compiles successfully, lists all 9 routes: `/`, `/_not-found`, `/methodology`, `/privacy`, `/robots.txt`, `/sitemap.xml`, `/terms`
2. **`npm run lint`** ✅ — 12 errors, 22 warnings (total 34 ≤ baseline 36). No NEW errors/warnings in files touched by Rounds 1-4:
   - `fortuneCalculator.ts`: 0 errors, 0 warnings
   - `FortuneSection.tsx`: 0 errors, 0 warnings
   - `calendarReminder.ts`: 0 errors, 0 warnings
   - `savedBirth.ts`: 0 errors, 0 warnings
   - `ReturnToolsSection.tsx`: 0 errors, 0 warnings
   - `WelcomeBackBanner.tsx`: 0 errors, 0 warnings
   - `layout.tsx`: 0 errors, 0 warnings (Analytics import)
   - `privacy/page.tsx`: 0 errors, 0 warnings
   - `page.tsx`: 4 issues (pre-existing only)
3. **`npm run validate:content`** ✅ — "ALL CHECKS PASSED" (all 12 numbers + 9 grid keys complete).
4. **`npx tsx scripts/test-contrast.ts`** ✅ — "All tests passed!" (8/8 test cases pass with correct index and level).
5. **`npx tsx scripts/test-compare.ts`** ✅ — "All compare tests passed!" (4/4 test cases pass).
6. **`npx tsx scripts/test-fortune.ts`** ✅ — "All fortune tests passed!" (4/4 test cases pass).
7. **`git grep -nE "\brequire\(|\bmodule\.|__dirname" -- src`** ✅ — Only 2 allowed `require('lunar-javascript')` in `src/utils/destinyCalculator.ts`.
8. **Production server route checks** (all HTTP 200):
   - `http://localhost:3000/` ✅ — Contains birthday form, no error boundary
   - `http://localhost:3000/?a=1985-02-04` ✅ — HTTP 200 (invite link flow works)
   - `http://localhost:3000/privacy` ✅ — Contains "Vercel Web Analytics" and "記住我的生日"
   - `http://localhost:3000/terms` ✅
   - `http://localhost:3000/methodology` ✅
   - `http://localhost:3000/robots.txt` ✅
   - `http://localhost:3000/sitemap.xml` ✅
   - `http://localhost:3000/og-image.png` ✅

**All checks passed** — ready for push.

---

### Shareable Cards Round 3 — 2026-12-19
**Done**: Pure friend/partner compatibility calculator + unit test.

**Files created**:
- `src/utils/compareCalculator.ts` — Pure TypeScript browser-safe module:
  - `parseBirthDateParam(raw: string | null): string | null` — validates YYYY-MM-DD, real calendar date, year 1900..current
  - `CompareResult` interface — `{ surfaceScore, innerScore, contrastGap, overallScore, levelLabel, strengths[2], watchOuts[2], goldenLine }`
  - `compareDualCharts(personA, personB): CompareResult` — deterministic scoring using `reduceMaster()` for Master Numbers 11/22/33:
    - `pairHarmony()` helper: root distance mapping 55..98 + grid overlap bonus (shared filled cells in 3x3 grid)
    - `surfaceScore`: solar chart harmony (35% weight)
    - `innerScore`: lunar chart harmony (45% weight)
    - `contrastGap`: `|personA.contrastIndex - personB.contrastIndex|`
    - `overallScore`: `round(0.35*surface + 0.45*inner + 0.20*max(0,100-gap))` clamped 0..100
    - `levelLabel`: ≥80 "靈魂共振", ≥65 "互補合拍", ≥50 "磨合生花", else "高張力碰撞"
    - `strengths`/`watchOuts`: 2 Taiwan-wording strings each referencing outer/inner titles from `NUMBER_READINGS`
    - `goldenLine`: punchy shareable sentence summarizing the pair

- `scripts/test-compare.ts` — Runnable test suite (4 cases):
  - (a) Identical birthdays → contrastGap=0, overallScore≥85 ✅
  - (b) 1985-02-04 vs 1990-05-15 → valid scores, non-empty arrays ✅
  - (c) Master-number vs single-digit → no NaN, valid scores ✅
  - (d) `parseBirthDateParam` accepts '1985-02-04', rejects '1800-01-01', '2099-01-01', '2020-02-30', 'abc', null ✅

**Files modified**: None (only new files created)

**Verification**:
- `npx tsx scripts/test-compare.ts` ✅ "All compare tests passed!"
- `npm run build` ✅ passes (compiles successfully, all 7 static routes)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `compareCalculator.ts`: **0 errors, 0 warnings**

---

### Shareable Cards Round 4 — 2026-12-19
**Done**: Compare with friend/partner UI + invite link flow (`?a=YYYY-MM-DD`).

**Files created**:
- `src/components/CompareSection.tsx` — Client component with:
  - Props: `{ personA, personABirth, initialPartnerDate }`
  - State: `partnerName`, `partnerDate`, `submittedDate`, `copiedKind`, `inputError`
  - `useMemo` comparison using `parseBirthDateParam` + `calculateDualDestiny` + `compareDualCharts` (no `setState` in `useEffect`)
  - Dark navy/gold/purple card: Header "與朋友／另一半對比" + subtitle about local calculation
  - Top action: "複製對比邀請連結" button (copies `${SITE_URL}/?a=YYYY-MM-DD`)
  - Form: optional nickname + `<input type="date">` + "開始對比" (validates via `parseBirthDateParam`)
  - When comparison exists: Overall Match Score badge (`overallScore%` + `levelLabel`), side-by-side "你" vs partner summary (solar/lunar life paths, contrast index), 3 progress bars (陽曆外在默契 `surfaceScore%`, 農曆內在共鳴 `innerScore%`, 反差落差 `contrastGap%`), "互補亮點" (`strengths`), "相處提醒" (`watchOuts`), highlighted "關係金句" (`goldenLine`), "複製對比結果" button
  - Traditional Chinese (Taiwan wording, 「你」), no raw `"` in JSX text

**Files modified**:
- `src/app/page.tsx` — Added `useSyncExternalStore` import; safe `?a=` param reading without `useSearchParams`/`useEffect`:
  ```ts
  const emptySubscribe = () => () => {};
  const invitedDate = useSyncExternalStore(
    emptySubscribe,
    () => parseBirthDateParam(new URLSearchParams(window.location.search).get('a')),
    () => null
  );
  ```
  - Initial Hero View: gold invite banner when `invitedDate` present ("有人邀請你對比雙曆反差！...")
  - Results View: `<CompareSection personA={result} personABirth={result.birthData} initialPartnerDate={invitedDate} />` below `<DualChartVisualizer />`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 7 static routes including `/`)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `CompareSection.tsx`: **0 errors, 0 warnings**
  - `page.tsx`: 4 issues (pre-existing: 2 `@typescript-eslint/no-unused-vars`, 2 `@typescript-eslint/no-explicit-any`)
- No new errors/warnings in touched files vs baseline

---

### Retention Round 3 — 2026-12-19
**Done**: Calendar .ics reminders + opt-in saved birthday + return tools UI + welcome back banner.

**Files created**:
- `src/lib/calendarReminder.ts` — Zero-dep iCalendar generator (client-only, explicit `now: Date`):
  - `buildBirthdayIcs(month, day, now)`: next upcoming birthday (today counts; Feb 29 → Feb 28 non-leap), all-day `DTSTART;VALUE=DATE`, `VALARM -P1D`
  - `buildMonthlyIcs(now)`: next 1st of month, `RRULE:FREQ=MONTHLY;BYMONTHDAY=1`, `VALARM PT9H` (9am)
  - `downloadIcs(content, filename)`: Blob `text/calendar;charset=utf-8` + temporary `<a download>`
  - Lines joined with `\r\n`, proper escaping, `UID` + `@destiny-code`, `PRODID:-//Destiny Code//ZH-TW`
- `src/lib/savedBirth.ts` — Opt-in localStorage birth storage:
  - `KEY='destiny_code_saved_birth'`, `SavedBirth = { year, month, day, hour? }`
  - `saveBirth`, `clearBirth` (try/catch localStorage), dispatch `CustomEvent('destiny-saved-birth')`
  - `useSyncExternalStore` store: `subscribeSavedBirth(cb)` (listens `storage` + custom event), `getSavedBirthSnapshot()` (raw string), `parseSavedBirth(raw) → SavedBirth | null`
  - Server snapshot = `null`, never auto-save
- `src/components/ReturnToolsSection.tsx` — Client component with:
  - Props: `{ birthData: BirthData }`
  - Buttons: "加入下次生日提醒 (.ics)" (`buildBirthdayIcs`), "加入每月 1 號運勢提醒 (.ics)" (`buildMonthlyIcs`), `new Date()` only in click handlers
  - Saved birth toggle via `useSyncExternalStore`: "記住我的生日（僅存本機）" / "已記住，點此清除"
  - Note: "只存在你的瀏覽器，不會上傳"
- `src/components/WelcomeBackBanner.tsx` — Client component with:
  - Props: `{ onOpen: (s: SavedBirth) => void }`
  - Reads saved birth via `useSyncExternalStore`
  - Shows gold banner: "歡迎回來！一鍵查看今日運勢（YYYY-MM-DD）" + "查看運勢" / "清除" buttons

**Files modified**:
- `src/app/page.tsx` — Dynamic imports (`ssr: false`) for both components:
  - Results view: `<ReturnToolsSection birthData={result.birthData} />` below `<CompareSection />`
  - Hero (no result): `<WelcomeBackBanner onOpen={...} />` above `<BirthInputForm />`; `onOpen` calls existing `handleSubmit({ solarDate: new Date(year, month-1, day), birthHour })`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 7 static routes including `/`)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `calendarReminder.ts`: **0 errors, 0 warnings**
  - `savedBirth.ts`: **0 errors, 0 warnings**
  - `ReturnToolsSection.tsx`: **0 errors, 0 warnings**
  - `WelcomeBackBanner.tsx`: **0 errors, 0 warnings**
  - `page.tsx`: 4 issues (pre-existing only)
- `npx tsx` quick check ✅: `buildMonthlyIcs` produces valid iCalendar with `RRULE:FREQ=MONTHLY;BYMONTHDAY=1`

---

### Retention Round 4 — 2026-12-19
**Done**: Vercel Web Analytics integration + privacy policy truthful disclosure update.

**Files created**: None (modifications only)

**Files modified**:
- `src/app/layout.tsx` — Added `import { Analytics } from '@vercel/analytics/next';` and `<Analytics />` after `{children}` in `<body>`
- `src/app/privacy/page.tsx` — Updated to truthfully disclose analytics usage and saved birthday feature:
  - Added new section **「三、網站分析」**: States Vercel Web Analytics is used (anonymous page views, device type, rough geography), **no cookies**, **no PII**, **no individual tracking**
  - Expanded **「四、瀏覽器本地儲存」**: Mentions "記住我的生日" feature stores solar birthday in localStorage (plain text, only for auto-fill on return visits, never uploaded)
  - Fixed section numbering: 五、分享功能 / 六、託管服務商的技術日誌 / 七、政策更新 / 八、相關連結
  - Kept `updated="2026 年 12 月"`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 9 static routes including `/privacy`)
- `npm run lint` ✅ 12 errors, 22 warnings (same baseline, no new errors in touched files)

---

### Retention Round 5 — 2026-12-19
**Done**: Final verification of all Retention rounds (1-4) + push.

**Verification Results**:
1. **`npm run build`** ✅ — Compiles successfully, lists all 9 routes: `/`, `/_not-found`, `/methodology`, `/privacy`, `/robots.txt`, `/sitemap.xml`, `/terms`
2. **`npm run lint`** ✅ — 12 errors, 22 warnings (total 34 ≤ baseline 36). No NEW errors/warnings in files touched by Rounds 1-4:
   - `fortuneCalculator.ts`: 0 errors, 0 warnings
   - `FortuneSection.tsx`: 0 errors, 0 warnings
   - `calendarReminder.ts`: 0 errors, 0 warnings
   - `savedBirth.ts`: 0 errors, 0 warnings
   - `ReturnToolsSection.tsx`: 0 errors, 0 warnings
   - `WelcomeBackBanner.tsx`: 0 errors, 0 warnings
   - `layout.tsx`: 0 errors, 0 warnings (Analytics import)
   - `privacy/page.tsx`: 0 errors, 0 warnings
   - `page.tsx`: 4 issues (pre-existing only)
3. **`npm run validate:content`** ✅ — "ALL CHECKS PASSED" (all 12 numbers + 9 grid keys complete).
4. **`npx tsx scripts/test-contrast.ts`** ✅ — "All tests passed!" (8/8 test cases pass with correct index and level).
5. **`npx tsx scripts/test-compare.ts`** ✅ — "All compare tests passed!" (4/4 test cases pass).
6. **`npx tsx scripts/test-fortune.ts`** ✅ — "All fortune tests passed!" (4/4 test cases pass).
7. **`git grep -nE "\brequire\(|\bmodule\.|__dirname" -- src`** ✅ — Only 2 allowed `require('lunar-javascript')` in `src/utils/destinyCalculator.ts`.
8. **Production server route checks** (all HTTP 200):
   - `http://localhost:3000/` ✅ — Contains birthday form, no error boundary
   - `http://localhost:3000/?a=1985-02-04` ✅ — HTTP 200 (invite link flow works)
   - `http://localhost:3000/privacy` ✅ — Contains "Vercel Web Analytics" and "記住我的生日"
   - `http://localhost:3000/terms` ✅
   - `http://localhost:3000/methodology` ✅
   - `http://localhost:3000/robots.txt` ✅
   - `http://localhost:3000/sitemap.xml` ✅
   - `http://localhost:3000/og-image.png` ✅

**All checks passed** — ready for push.

---

### Shareable Cards Round 5 — 2026-12-19
**Done**: Final verification of all Shareable Cards rounds (1-4) + push.

**Verification Results**:
1. **`npm run build`** ✅ — Compiles successfully, lists all 7 routes: `/`, `/privacy`, `/terms`, `/methodology`, `/robots.txt`, `/sitemap.xml`, `/_not-found`
2. **`npm run lint`** ✅ — 12 errors, 22 warnings (total 34 ≤ baseline 36). No NEW errors/warnings in files touched by Rounds 1-4:
   - `shareCardGenerator.ts`: 0 errors, 0 warnings
   - `ShareCardModal.tsx`: 0 errors, 0 warnings
   - `compareCalculator.ts`: 0 errors, 0 warnings
   - `CompareSection.tsx`: 0 errors, 0 warnings
   - `page.tsx`: 4 issues (pre-existing only)
   - `DualChartVisualizer.tsx`: 3 issues (pre-existing only)
3. **`npm run validate:content`** ✅ — "ALL CHECKS PASSED" (all 12 numbers + 9 grid keys complete).
4. **`npx tsx scripts/test-contrast.ts`** ✅ — "All tests passed!" (8/8 test cases pass with correct index and level).
5. **`npx tsx scripts/test-compare.ts`** ✅ — "All compare tests passed!" (4/4 test cases pass).
6. **`git grep -nE "\brequire\(|\bmodule\.|__dirname" -- src`** ✅ — Only 2 allowed `require('lunar-javascript')` in `src/utils/destinyCalculator.ts`.
7. **Production server route checks** (all HTTP 200):
   - `http://localhost:3000/` ✅ — Contains birthday form, no error boundary
   - `http://localhost:3000/?a=1985-02-04` ✅ — HTTP 200 (invite link flow works)
   - `http://localhost:3000/privacy` ✅
   - `http://localhost:3000/terms` ✅
   - `http://localhost:3000/methodology` ✅
   - `http://localhost:3000/robots.txt` ✅
   - `http://localhost:3000/sitemap.xml` ✅
   - `http://localhost:3000/og-image.png` ✅

**All checks passed** — ready for push.

---

### Retention Round 1 — 2026-12-19
**Done**: Pure daily & monthly fortune calculator + unit test.

**Files created**:
- `src/utils/fortuneCalculator.ts` — Browser-safe pure TS module:
  - `reduceToDigit(n)`: sums digits until 1..9 (no master numbers)
  - `DailyFortune` interface: `{ dateLabel, personalDay, energyScore, themeTitle, outerAdvice, innerAdvice, luckyColor, luckyNumber, luckyAction }`
  - `calculateDailyFortune(result, referenceDate)`:
    - `personalYear = reduceToDigit(birthMonth + birthDay + refYear)`
    - `personalMonth = reduceToDigit(personalYear + refMonth)`
    - `personalDay = reduceToDigit(personalMonth + refDay)`
    - 9-entry `DAILY_FORTUNE_TABLE` (theme, luckyColor, luckyAction) in Traditional Chinese (Taiwan wording, 「你」)
    - `outerAdvice` mixes `themeTitle` + `NUMBER_READINGS[reduceMaster(solarLP)].title`
    - `innerAdvice` mixes `themeTitle` + `NUMBER_READINGS[reduceMaster(lunarLP)].title`
    - `energyScore = 60 + ((personalDay*7 + solarLP*3 + lunarLP*5 + refDay) % 39)` → 60..98
    - `luckyNumber = reduceToDigit(personalDay + lunarLP)`
  - `MonthlyFortune` interface: `{ monthLabel, personalMonth, themeTitle, summary, careerTip, loveTip, reminder }`
  - `calculateMonthlyFortune(result, referenceDate)`:
    - `personalMonth = reduceToDigit(personalYear + refMonth)`
    - 9-entry `MONTHLY_FORTUNE_TABLE` (theme, careerTip, loveTip, reminder)
    - Traditional Chinese (Taiwan wording)

- `scripts/test-fortune.ts` — Runnable test suite (4 cases):
  - (a) Same birthday + same date → deep-equal outputs ✅
  - (b) 1985-02-04 on 2026-12-19 vs 2026-12-20 → different personalDay ✅
  - (c) Master birthday 1950-07-29 → personalDay/personalMonth 1..9, energyScore 60..98, no NaN ✅
  - (d) 5 birthdays × 3 dates → all string fields non-empty ✅

**Files modified**: None (only new files created)

**Verification**:
- `npx tsx scripts/test-fortune.ts` ✅ "All fortune tests passed!"
- `npm run build` ✅ passes (compiles successfully, all 7 static routes)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `fortuneCalculator.ts`: **0 errors, 0 warnings**

---

### Retention Round 2 — 2026-12-19
**Done**: Daily & monthly fortune UI wired into page.tsx.

**Files created**:
- `src/components/FortuneSection.tsx` — Client component with:
  - Props: `{ result: DualChartResult }`
  - Mounted flag via `useSyncExternalStore` (no `useEffect`/`setState`)
  - `useMemo` for `daily`/`monthly` using `calculateDailyFortune`/`calculateMonthlyFortune` with `new Date()` (only after mount)
  - Skeleton placeholder before mount (avoids hydration mismatch)
  - State: `tab` ('day'|'month'), `copied` (reset via `setTimeout` in click handler, not effect)
  - Dark navy/gold/purple card: Header "你的雙曆運勢" + two-tab switch ("今日運勢"/"本月運勢") with `aria-selected`
  - Today tab: `dateLabel`, energy score badge (`energyScore 分`), `themeTitle`, "今日外在行動" (`outerAdvice`), "今日內在覺察" (`innerAdvice`), three chips (幸運色/幸運數字/今日小建議), "複製今日運勢" button (copies clean Chinese summary + `SITE_URL`)
  - Month tab: `monthLabel`, `themeTitle`, `summary`, "工作／學業", "感情／人際", "本月關鍵提醒"
  - Traditional Chinese (Taiwan wording, 「你」), no raw `"` in JSX text

**Files modified**:
- `src/app/page.tsx` — Added `FortuneSection` dynamic import (`ssr: false`); rendered `<FortuneSection result={result} />` below `<DualChartVisualizer />` and above `<CompareSection />`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 7 static routes including `/`)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `FortuneSection.tsx`: **0 errors, 0 warnings**
  - `page.tsx`: 4 issues (pre-existing only)
- No new errors/warnings in touched files vs baseline

---

### Retention Round 3 — 2026-12-19
**Done**: Calendar .ics reminders + opt-in saved birthday + return tools UI + welcome back banner.

**Files created**:
- `src/lib/calendarReminder.ts` — Zero-dep iCalendar generator (client-only, explicit `now: Date`):
  - `buildBirthdayIcs(month, day, now)`: next upcoming birthday (today counts; Feb 29 → Feb 28 non-leap), all-day `DTSTART;VALUE=DATE`, `VALARM -P1D`
  - `buildMonthlyIcs(now)`: next 1st of month, `RRULE:FREQ=MONTHLY;BYMONTHDAY=1`, `VALARM PT9H` (9am)
  - `downloadIcs(content, filename)`: Blob `text/calendar;charset=utf-8` + temporary `<a download>`
  - Lines joined with `\r\n`, proper escaping, `UID` + `@destiny-code`, `PRODID:-//Destiny Code//ZH-TW`
- `src/lib/savedBirth.ts` — Opt-in localStorage birth storage:
  - `KEY='destiny_code_saved_birth'`, `SavedBirth = { year, month, day, hour? }`
  - `saveBirth`, `clearBirth` (try/catch localStorage), dispatch `CustomEvent('destiny-saved-birth')`
  - `useSyncExternalStore` store: `subscribeSavedBirth(cb)` (listens `storage` + custom event), `getSavedBirthSnapshot()` (raw string), `parseSavedBirth(raw) → SavedBirth | null`
  - Server snapshot = `null`, never auto-save
- `src/components/ReturnToolsSection.tsx` — Client component with:
  - Props: `{ birthData: BirthData }`
  - Buttons: "加入下次生日提醒 (.ics)" (`buildBirthdayIcs`), "加入每月 1 號運勢提醒 (.ics)" (`buildMonthlyIcs`), `new Date()` only in click handlers
  - Saved birth toggle via `useSyncExternalStore`: "記住我的生日（僅存本機）" / "已記住，點此清除"
  - Note: "只存在你的瀏覽器，不會上傳"
- `src/components/WelcomeBackBanner.tsx` — Client component with:
  - Props: `{ onOpen: (s: SavedBirth) => void }`
  - Reads saved birth via `useSyncExternalStore`
  - Shows gold banner: "歡迎回來！一鍵查看今日運勢（YYYY-MM-DD）" + "查看運勢" / "清除" buttons

**Files modified**:
- `src/app/page.tsx` — Dynamic imports (`ssr: false`) for both components:
  - Results view: `<ReturnToolsSection birthData={result.birthData} />` below `<CompareSection />`
  - Hero (no result): `<WelcomeBackBanner onOpen={...} />` above `<BirthInputForm />`; `onOpen` calls existing `handleSubmit({ solarDate: new Date(year, month-1, day), birthHour })`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 7 static routes including `/`)
- `npm run lint` ✅ 12 errors, 22 warnings (total 34 ≤ baseline 36)
  - `calendarReminder.ts`: **0 errors, 0 warnings**
  - `savedBirth.ts`: **0 errors, 0 warnings**
  - `ReturnToolsSection.tsx`: **0 errors, 0 warnings**
  - `WelcomeBackBanner.tsx`: **0 errors, 0 warnings**
  - `page.tsx`: 4 issues (pre-existing only)
- `npx tsx` quick check ✅: `buildMonthlyIcs` produces valid iCalendar with `RRULE:FREQ=MONTHLY;BYMONTHDAY=1`

---

### Retention Round 4 — 2026-12-19
**Done**: Vercel Web Analytics integration + privacy policy truthful disclosure update.

**Files created**: None (modifications only)

**Files modified**:
- `src/app/layout.tsx` — Added `import { Analytics } from '@vercel/analytics/next';` and `<Analytics />` after `{children}` in `<body>`
- `src/app/privacy/page.tsx` — Updated to truthfully disclose analytics usage and saved birthday feature:
  - Added new section **「三、網站分析」**: States Vercel Web Analytics is used (anonymous page views, device type, rough geography), **no cookies**, **no PII**, **no individual tracking**
  - Expanded **「四、瀏覽器本地儲存」**: Mentions "記住我的生日" feature stores solar birthday in localStorage (plain text, only for auto-fill on return visits, never uploaded)
  - Fixed section numbering: 五、分享功能 / 六、託管服務商的技術日誌 / 七、政策更新 / 八、相關連結
  - Kept `updated="2026 年 12 月"`

**Verification**:
- `npm run build` ✅ passes (compiles successfully, all 9 static routes including `/privacy`)
- `npm run lint` ✅ 12 errors, 22 warnings (same baseline, no new errors in touched files)

---

### Retention Round 5 — 2026-12-19
**Done**: Final verification of all Retention rounds (1-4) + push.

**Verification Results**:
1. **`npm run build`** ✅ — Compiles successfully, lists all 9 routes: `/`, `/_not-found`, `/methodology`, `/privacy`, `/robots.txt`, `/sitemap.xml`, `/terms`
2. **`npm run lint`** ✅ — 12 errors, 22 warnings (total 34 ≤ baseline 36). No NEW errors/warnings in files touched by Rounds 1-4:
   - `fortuneCalculator.ts`: 0 errors, 0 warnings
   - `FortuneSection.tsx`: 0 errors, 0 warnings
   - `calendarReminder.ts`: 0 errors, 0 warnings
   - `savedBirth.ts`: 0 errors, 0 warnings
   - `ReturnToolsSection.tsx`: 0 errors, 0 warnings
   - `WelcomeBackBanner.tsx`: 0 errors, 0 warnings
   - `layout.tsx`: 0 errors, 0 warnings (Analytics import)
   - `privacy/page.tsx`: 0 errors, 0 warnings
   - `page.tsx`: 4 issues (pre-existing only)
3. **`npm run validate:content`** ✅ — "ALL CHECKS PASSED" (all 12 numbers + 9 grid keys complete).
4. **`npx tsx scripts/test-contrast.ts`** ✅ — "All tests passed!" (8/8 test cases pass with correct index and level).
5. **`npx tsx scripts/test-compare.ts`** ✅ — "All compare tests passed!" (4/4 test cases pass).
6. **`npx tsx scripts/test-fortune.ts`** ✅ — "All fortune tests passed!" (4/4 test cases pass).
7. **`git grep -nE "\brequire\(|\bmodule\.|__dirname" -- src`** ✅ — Only 2 allowed `require('lunar-javascript')` in `src/utils/destinyCalculator.ts`.
8. **Production server route checks** (all HTTP 200):
   - `http://localhost:3000/` ✅ — Contains birthday form, no error boundary
   - `http://localhost:3000/?a=1985-02-04` ✅ — HTTP 200 (invite link flow works)
   - `http://localhost:3000/privacy` ✅ — Contains "Vercel Web Analytics" and "記住我的生日"
   - `http://localhost:3000/terms` ✅
   - `http://localhost:3000/methodology` ✅
   - `http://localhost:3000/robots.txt` ✅
   - `http://localhost:3000/sitemap.xml` ✅
   - `http://localhost:3000/og-image.png` ✅

**All checks passed** — ready for push.
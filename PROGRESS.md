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
- [ ] Round 4: Personal-year decision + four-level thresholds + consistent badge
- [ ] Round 5: Number content 1, 3, 8
- [ ] Round 6: Number content 2, 4, 5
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
import { calculateDualDestiny } from '@/utils/destinyCalculator';
import { getPersonaArchetypeTitle } from '@/lib/readings';
import { getCharacterArt } from '@/lib/characterArt';

/** Fixture birthday used only as a labelled landing example. */
export const LANDING_EXAMPLE_BIRTH = {
  year: 1990,
  month: 5,
  day: 15,
} as const;

const exampleResult = calculateDualDestiny(
  new Date(LANDING_EXAMPLE_BIRTH.year, LANDING_EXAMPLE_BIRTH.month - 1, LANDING_EXAMPLE_BIRTH.day, 12),
  12
);

const solarArt = getCharacterArt(exampleResult.solar.lifePathNumber);
const lunarArt = getCharacterArt(exampleResult.lunar.lifePathNumber);

export const LANDING_EXAMPLE = {
  solarLifePath: exampleResult.solar.lifePathNumber,
  lunarLifePath: exampleResult.lunar.lifePathNumber,
  contrastIndex: exampleResult.contrastIndex,
  levelLabel: exampleResult.contrastReading.levelLabel,
  solarTitle: getPersonaArchetypeTitle(exampleResult.solar.lifePathNumber, '外在性格'),
  lunarTitle: getPersonaArchetypeTitle(exampleResult.lunar.lifePathNumber, '內在天命'),
  solarSrc: solarArt.src,
  lunarSrc: lunarArt.src,
  solarAlt: solarArt.alt,
  lunarAlt: lunarArt.alt,
} as const;

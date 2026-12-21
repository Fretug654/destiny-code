import { NUMBER_READINGS, ReadingNumber, reduceMaster } from '@/lib/readings';

/** Life paths with dedicated 鐵畫狂墨 character portraits */
export const CHARACTER_LIFE_PATHS: readonly ReadingNumber[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33,
] as const;

const ALT_BY_NUMBER: Record<ReadingNumber, string> = {
  1: '鐵畫狂墨江湖命格角色：領袖數——孤峰頂上持劍的俠客，金電裂空',
  2: '鐵畫狂墨江湖命格角色：協調者——持金扇於墨雲間調息乾坤',
  3: '鐵畫狂墨江湖命格角色：表達者——肩扛長劍、腰掛酒葫的曠達書生',
  4: '鐵畫狂墨江湖命格角色：建設者——重甲持闊刃、腳下赤燼如磐石',
  5: '鐵畫狂墨江湖命格角色：自由者——雙刃飛躍山嶺、緋巾如焰',
  6: '鐵畫狂墨江湖命格角色：養育者——提金燈穿行墨霧的守夜人',
  7: '鐵畫狂墨江湖命格角色：求真者——斗笠杖客立古松之下求道',
  8: '鐵畫狂墨江湖命格角色：掌權者——崖上持關刀的霸主剪影',
  9: '鐵畫狂墨江湖命格角色：人道者——雙臂迎向金色天際的人道俠',
  11: '鐵畫狂墨江湖命格角色：靈感大師——周身金電迸發的悟劍士',
  22: '鐵畫狂墨江湖命格角色：大建築師——展卷前有金城樓閣墨影',
  33: '鐵畫狂墨江湖命格角色：大師導師——白髯杖頂金珠、墨煙環身',
};

export interface CharacterArt {
  /** Public URL path, e.g. /characters/char-1.webp */
  src: string;
  /** Archetype key used for the portrait file */
  lifePath: ReadingNumber;
  /** Number shown in UI (may be master number) */
  displayNumber: number;
  title: string;
  alt: string;
}

function isCharacterLifePath(n: number): n is ReadingNumber {
  return (CHARACTER_LIFE_PATHS as readonly number[]).includes(n);
}

/**
 * Resolve which portrait file to use for a life path or related number.
 * Master numbers 11/22/33 map to their own art; other values fall back via reduceMaster, then char-1.
 */
export function resolveCharacterLifePath(n: number): ReadingNumber {
  if (isCharacterLifePath(n)) return n;
  const reduced = reduceMaster(n);
  if (isCharacterLifePath(reduced)) return reduced;
  return 1;
}

export function getCharacterArt(lifePathNumber: number): CharacterArt {
  const lifePath = resolveCharacterLifePath(lifePathNumber);
  const reading = NUMBER_READINGS[lifePath];
  const title = reading?.title ?? ALT_BY_NUMBER[lifePath].split('：')[1]?.split('——')[0] ?? '命格角色';

  return {
    src: `/characters/char-${lifePath}.webp`,
    lifePath,
    displayNumber: lifePathNumber,
    title,
    alt: ALT_BY_NUMBER[lifePath],
  };
}

/** Curated hero showcase (江湖命格角色 preview strip) */
export const SHOWCASE_CHARACTER_PATHS: readonly ReadingNumber[] = [1, 3, 5, 8, 11, 22, 33, 6] as const;
import { createInfoOgImage, infoOgImageContentType, infoOgImageSize } from '@/lib/infoOgImage';

export const alt = '天命密碼・雙曆反差計算方式';
export const size = infoOgImageSize;
export const contentType = infoOgImageContentType;

export default async function Image() {
  return createInfoOgImage({
    title: '計算方式',
    subtitle: '雙曆換算、生命路徑數與反差指數說明',
  });
}

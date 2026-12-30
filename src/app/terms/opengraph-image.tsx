import { createInfoOgImage, infoOgImageContentType, infoOgImageSize } from '@/lib/infoOgImage';

export const alt = '天命密碼・雙曆反差服務條款';
export const size = infoOgImageSize;
export const contentType = infoOgImageContentType;

export default async function Image() {
  return createInfoOgImage({
    title: '服務條款',
    subtitle: '僅供娛樂與自我探索參考',
  });
}

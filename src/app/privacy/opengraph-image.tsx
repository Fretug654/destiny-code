import { createInfoOgImage, infoOgImageContentType, infoOgImageSize } from '@/lib/infoOgImage';

export const alt = '天命密碼隱私權政策';
export const size = infoOgImageSize;
export const contentType = infoOgImageContentType;

export default async function Image() {
  return createInfoOgImage({
    title: '隱私權政策',
    subtitle: '本地計算、不收集個資、無需登入',
  });
}

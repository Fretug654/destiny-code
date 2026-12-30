import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getArchetypeTitle, parseResultSlug } from '@/lib/resultSlug';
import { getContrastLevelLabelFromIndex } from '@/lib/readings';
import { SITE_URL } from '@/lib/siteUrl';
import { SITE_BRAND } from '@/lib/brand';

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '');

export const alt = '天命密碼・雙曆反差結果';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const REMOTE_FONT_URL =
  'https://cdn.jsdelivr.net/fontsource/fonts/noto-sans-tc@5.2.5/chinese-traditional-700-normal.ttf';

async function loadCjkFont(): Promise<ArrayBuffer | null> {
  try {
    const local = await readFile(join(process.cwd(), 'src/fonts/NotoSansTC-OG-Bold.ttf'));
    return local.buffer.slice(local.byteOffset, local.byteOffset + local.byteLength);
  } catch {
    // Continue to remote fallback.
  }

  try {
    const response = await fetch(REMOTE_FONT_URL);
    if (!response.ok) return null;
    return await response.arrayBuffer();
  } catch {
    return null;
  }
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parsed = parseResultSlug(slug);
  const solarTitle = parsed ? getArchetypeTitle(parsed.solar) : '外在性格';
  const lunarTitle = parsed ? getArchetypeTitle(parsed.lunar) : '內在天命';
  const gap = parsed ? parsed.gap : 0;
  const levelLabel = parsed ? getContrastLevelLabelFromIndex(gap) : '';
  const fontData = await loadCjkFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(180deg, #0a0f24 0%, #1c113a 100%)',
          color: '#f5f0e8',
          padding: '48px 56px',
          fontFamily: fontData ? 'Noto Sans TC' : 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 36, color: '#e6c78a', fontWeight: 700 }}>{SITE_BRAND}</div>
            <div style={{ fontSize: 22, color: 'rgba(230,199,138,0.85)', marginTop: 8 }}>
              鐵畫狂墨 · 30 秒看見內外反差
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              width: 28,
              height: 28,
              borderRadius: 999,
              background: '#b91c1c',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: 340,
              padding: 24,
              border: '2px solid #e6c78a',
              borderRadius: 24,
              background: 'rgba(18,24,38,0.9)',
            }}
          >
            <div style={{ fontSize: 22, color: '#e6c78a' }}>陽曆 · 外在性格</div>
            <div style={{ fontSize: 48, color: '#ffffff', marginTop: 16, fontWeight: 700 }}>{solarTitle}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: 24, color: '#f5f0e8' }}>雙曆反差指數</div>
            <div style={{ fontSize: 96, color: '#ffffff', fontWeight: 700, lineHeight: 1 }}>{`${gap}%`}</div>
            {levelLabel ? (
              <div style={{ fontSize: 22, color: '#e6c78a', marginTop: 12 }}>{levelLabel}</div>
            ) : null}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: 340,
              padding: 24,
              border: '2px solid #a855f7',
              borderRadius: 24,
              background: 'rgba(18,24,38,0.9)',
            }}
          >
            <div style={{ fontSize: 22, color: '#d8b4fe' }}>陰曆 · 內在天命</div>
            <div style={{ fontSize: 48, color: '#ffffff', marginTop: 16, fontWeight: 700 }}>{lunarTitle}</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 20, color: 'rgba(230,199,138,0.9)' }}>僅供娛樂與自我探索參考</div>
          <div style={{ fontSize: 20, color: '#e6c78a' }}>{SITE_HOST}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fontData
        ? [
            {
              name: 'Noto Sans TC',
              data: fontData,
              style: 'normal',
              weight: 700,
            },
          ]
        : undefined,
    }
  );
}

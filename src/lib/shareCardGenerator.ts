import QRCode from 'qrcode';
import { DualChartResult, BirthData } from '@/utils/destinyCalculator';
import { NUMBER_READINGS, ReadingNumber } from '@/lib/readings';
import { SITE_URL } from '@/lib/siteUrl';
import { getCharacterArt } from '@/lib/characterArt';

const FALLBACK_PORTRAIT_SRC = '/characters/char-1.webp';

/** Load portrait for canvas; never rejects — returns null on timeout/error */
function loadPortraitImage(src: string, timeoutMs = 8000): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (value: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = window.setTimeout(() => finish(null), timeoutMs);
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

function drawBrandSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number) {
  const s = scale;
  ctx.save();
  ctx.translate(cx - 32 * s, cy - 32 * s);
  ctx.scale(s, s);
  ctx.fillStyle = '#0a0f24';
  roundRect(ctx, 0, 0, 64, 64, 14);
  ctx.fill();
  ctx.strokeStyle = '#e6c78a';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 4, 4, 56, 56, 12);
  ctx.stroke();
  ctx.strokeStyle = '#e6c78a';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, 46);
  ctx.lineTo(46, 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, 42);
  ctx.lineTo(38, 26);
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.arc(44, 40, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export interface ShareCardInput {
  result: DualChartResult;
  birthData: BirthData;
  qrUrl?: string;
}

export interface ShareCardOutput {
  dataUrl: string;
  blob: Blob;
  filename: string;
}

/** Draw rounded rect with optional individual corner radii */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: number | { tl?: number; tr?: number; br?: number; bl?: number } = 0
) {
  const r = typeof radii === 'number' ? radii : 0;
  const tl = typeof radii === 'number' ? r : (radii.tl ?? r);
  const tr = typeof radii === 'number' ? r : (radii.tr ?? r);
  const br = typeof radii === 'number' ? r : (radii.br ?? r);
  const bl = typeof radii === 'number' ? r : (radii.bl ?? r);

  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.arcTo(x + w, y, x + w, y + tr, tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
  ctx.lineTo(x + bl, y + h);
  ctx.arcTo(x, y + h, x, y + h - bl, bl);
  ctx.lineTo(x, y + tl);
  ctx.arcTo(x, y, x + tl, y, tl);
  ctx.closePath();
}

/** Wrap CJK text to fit within maxWidth, returns array of lines */
function wrapCjkText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let currentLine = '';

  for (const char of text) {
    const testLine = currentLine + char;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine.length > 0) {
      lines.push(currentLine);
      currentLine = char;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }
  return lines;
}

export async function generateShareCard(input: ShareCardInput): Promise<ShareCardOutput> {
  const { result, birthData, qrUrl } = input;

  // Create offscreen canvas (1080x1920 = 9:16 vertical story format)
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d')!;

  const W = canvas.width;
  const H = canvas.height;

  // Font stack
  const fontStack = "'PingFang TC', 'Microsoft JhengHei', 'Noto Sans TC', sans-serif";

  // ===== Background =====
  // Vertical gradient: dark navy (#0a0f24) to cosmic purple (#1c113a)
  const gradient = ctx.createLinearGradient(0, 0, 0, H);
  gradient.addColorStop(0, '#0a0f24');
  gradient.addColorStop(1, '#1c113a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Deterministic subtle star dots (seeded pattern)
  const starColor = 'rgba(212, 175, 55, 0.15)'; // champagne with low opacity
  ctx.fillStyle = starColor;
  const starCount = 60;
  for (let i = 0; i < starCount; i++) {
    // Deterministic pseudo-random using simple hash
    const x = ((i * 73 + 17) % W) * 0.98 + W * 0.01;
    const y = ((i * 137 + 29) % H) * 0.96 + H * 0.02;
    const r = 1 + (i % 2);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Double gold border frame
  const framePadding = 24;
  const frameX = framePadding;
  const frameY = framePadding;
  const frameW = W - framePadding * 2;
  const frameH = H - framePadding * 2;
  const frameRadius = 32;

  // Outer border (thicker, more opaque)
  ctx.strokeStyle = '#e6c78a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  roundRect(ctx,frameX, frameY, frameW, frameH, frameRadius);
  ctx.stroke();

  // Inner border (thinner, more transparent)
  ctx.strokeStyle = 'rgba(230, 199, 138, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  roundRect(ctx,frameX + 6, frameY + 6, frameW - 12, frameH - 12, frameRadius - 6);
  ctx.stroke();

  // ===== Header =====
  const headerY = 120;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  drawBrandSeal(ctx, framePadding + 56, headerY + 12, 0.85);

  // "天命密碼" (gold, bold)
  ctx.textAlign = 'center';
  ctx.font = `bold 56px ${fontStack}`;
  ctx.fillStyle = '#e6c78a';
  ctx.fillText('天命密碼', W / 2 + 20, headerY);

  // "雙曆命理解碼" (champagne)
  ctx.font = `28px ${fontStack}`;
  ctx.fillStyle = '#f5f0e8';
  ctx.fillText('雙曆命理解碼', W / 2, headerY + 70);
  ctx.font = `20px ${fontStack}`;
  ctx.fillStyle = 'rgba(230, 199, 138, 0.55)';
  ctx.fillText('鐵畫狂墨 · 江湖命格', W / 2, headerY + 108);

  const solarLP = result.solar.lifePathNumber;
  const lunarLP = result.lunar.lifePathNumber;

  const solarArt = getCharacterArt(solarLP);
  const lunarArt = getCharacterArt(lunarLP);
  const [solarImg, lunarImg, fallbackImg] = await Promise.all([
    loadPortraitImage(solarArt.src),
    loadPortraitImage(lunarArt.src),
    loadPortraitImage(FALLBACK_PORTRAIT_SRC),
  ]);
  const solarPortrait = solarImg ?? fallbackImg;
  const lunarPortrait = lunarImg ?? fallbackImg;

  // ===== Two side-by-side cards =====
  const cardY = 300;
  const cardGap = 40;
  const cardW = (W - framePadding * 2 - cardGap * 2 - 24) / 2;
  const cardH = 400;
  const leftX = framePadding + 12;
  const rightX = leftX + cardW + cardGap;

  // Helper to draw a card
  function drawCard(
    x: number,
    y: number,
    accentColor: string,
    label: string,
    number: number,
    title: string,
    portrait: HTMLImageElement | null
  ) {
    // Card background
    const cardGradient = ctx.createLinearGradient(x, y, x, y + cardH);
    cardGradient.addColorStop(0, 'rgba(18, 24, 38, 0.95)');
    cardGradient.addColorStop(1, 'rgba(30, 16, 48, 0.9)');
    ctx.fillStyle = cardGradient;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    roundRect(ctx,x, y, cardW, cardH, 24);
    ctx.fill();
    ctx.stroke();

    // Top accent bar
    const barH = 6;
    const barGradient = ctx.createLinearGradient(x, y, x + cardW, y);
    barGradient.addColorStop(0, accentColor);
    barGradient.addColorStop(1, accentColor + '80');
    ctx.fillStyle = barGradient;
    ctx.beginPath();
    roundRect(ctx,x, y, cardW, barH, { tl: 24, tr: 24, bl: 0, br: 0 });
    ctx.fill();

    // Content
    ctx.textAlign = 'center';
    const centerX = x + cardW / 2;

    // Label (e.g., "陽曆 · 外在性格")
    ctx.font = `22px ${fontStack}`;
    ctx.fillStyle = '#e6c78a';
    ctx.fillText(label, centerX, y + 48);

    const portraitSize = Math.min(cardW - 32, 200);
    const portraitX = centerX - portraitSize / 2;
    const portraitY = y + 68;
    if (portrait) {
      ctx.save();
      ctx.beginPath();
      roundRect(ctx, portraitX, portraitY, portraitSize, portraitSize, 16);
      ctx.clip();
      ctx.drawImage(portrait, portraitX, portraitY, portraitSize, portraitSize);
      ctx.restore();
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      roundRect(ctx, portraitX, portraitY, portraitSize, portraitSize, 16);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(portraitX, portraitY + portraitSize - 48, portraitSize, 48);
    }

    // Life path number
    ctx.font = `bold 52px ${fontStack}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(number), centerX, portraitY + portraitSize + 52);

    // Title from NUMBER_READINGS
    ctx.font = `24px ${fontStack}`;
    ctx.fillStyle = '#e6c78a';
    ctx.fillText(title, centerX, portraitY + portraitSize + 96);
  }

  const solarTitle = NUMBER_READINGS[solarLP as ReadingNumber]?.title || solarArt.title;
  const lunarTitle = NUMBER_READINGS[lunarLP as ReadingNumber]?.title || lunarArt.title;

  drawCard(leftX, cardY, '#e6c78a', '陽曆 · 外在表現', solarLP, solarTitle, solarPortrait);
  drawCard(rightX, cardY, '#a855f7', '陰曆 · 內在底色', lunarLP, lunarTitle, lunarPortrait);

  drawBrandSeal(ctx, W / 2, cardY + cardH + 36, 0.45);

  // ===== Centerpiece: Contrast Index =====
  const centerY = cardY + cardH + 80;
  const contrastIndex = result.contrastIndex;
  const contrastReading = result.contrastReading;

  // "雙曆反差指數"
  ctx.font = `26px ${fontStack}`;
  ctx.fillStyle = '#f5f0e8';
  ctx.fillText('雙曆反差指數', W / 2, centerY);

  // Large percentage
  ctx.font = `bold 96px ${fontStack}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${contrastIndex}%`, W / 2, centerY + 90);

  // 4-level pill badge
  const level = contrastReading.level;
  const levelLabel = contrastReading.levelLabel;
  const badgeY = centerY + 160;
  const badgePaddingX = 28;

  let badgeBg: string;
  let badgeBorder: string;
  switch (level) {
    case 'high':
      badgeBg = 'rgba(244, 63, 94, 0.2)';
      badgeBorder = '#f43f5e'; // rose
      break;
    case 'medium':
      badgeBg = 'rgba(245, 158, 11, 0.2)';
      badgeBorder = '#f59e0b'; // amber
      break;
    case 'mild':
      badgeBg = 'rgba(230, 199, 138, 0.2)';
      badgeBorder = '#e6c78a'; // champagne
      break;
    default: // low
      badgeBg = 'rgba(16, 185, 129, 0.2)';
      badgeBorder = '#10b981'; // emerald
  }

  ctx.font = `bold 24px ${fontStack}`;
  const badgeMetrics = ctx.measureText(levelLabel);
  const badgeW = badgeMetrics.width + badgePaddingX * 2;
  const badgeH = 48;
  const badgeX = (W - badgeW) / 2;

  // Badge background
  ctx.fillStyle = badgeBg;
  ctx.strokeStyle = badgeBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  roundRect(ctx,badgeX, badgeY, badgeW, badgeH, badgeH / 2);
  ctx.fill();
  ctx.stroke();

  // Badge text
  ctx.fillStyle = badgeBorder;
  ctx.fillText(levelLabel, W / 2, badgeY + badgeH / 2 + 4);

  // ===== Quote box =====
  const quoteY = badgeY + badgeH + 50;
  const quoteText = contrastReading.quote;
  const quoteMaxWidth = W * 0.72;

  ctx.font = `24px ${fontStack}`;
  const wrappedLines = wrapCjkText(ctx, quoteText, quoteMaxWidth);
  const lineHeight = 40;

  // Quote box background
  const boxH = wrappedLines.length * lineHeight + 40;
  const boxW = quoteMaxWidth + 60;
  const boxX = (W - boxW) / 2;
  const boxY = quoteY - 20;

  ctx.fillStyle = 'rgba(18, 24, 38, 0.85)';
  ctx.strokeStyle = 'rgba(230, 199, 138, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  roundRect(ctx,boxX, boxY, boxW, boxH, 16);
  ctx.fill();
  ctx.stroke();

  // Quote text lines
  ctx.fillStyle = '#e6c78a';
  ctx.textAlign = 'center';
  wrappedLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, quoteY + i * lineHeight);
  });

  // ===== Footer with QR code =====
  const footerY = quoteY + boxH + 60;

  // Build target URL
  const mm = String(birthData.solarMonth).padStart(2, '0');
  const dd = String(birthData.solarDay).padStart(2, '0');
  const yyyy = birthData.solarYear;
  const targetUrl = qrUrl || `${SITE_URL}/?a=${yyyy}-${mm}-${dd}`;

  // Generate QR code on offscreen canvas
  const qrSize = 220;
  const qrCanvas = document.createElement('canvas');
  qrCanvas.width = qrSize;
  qrCanvas.height = qrSize;
  await QRCode.toCanvas(qrCanvas, targetUrl, {
    width: qrSize,
    margin: 1,
    color: { dark: '#0a0f24', light: '#ffffff' },
  });

  // QR code position (left side)
  const qrBoxSize = qrSize + 32;
  const qrBoxX = framePadding + 40;
  const qrBoxY = footerY;

  // White rounded box for QR
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  roundRect(ctx,qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 16);
  ctx.fill();

  // Draw QR code inside white box
  ctx.drawImage(qrCanvas, qrBoxX + 16, qrBoxY + 16, qrSize, qrSize);

  // Text on the right of QR
  const textX = qrBoxX + qrBoxSize + 30;

  // Line 1: "掃碼測你的雙曆反差指數"
  ctx.font = `bold 28px ${fontStack}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('掃碼測你的雙曆反差指數', textX, qrBoxY + 45);

  // Line 2: "也可直接與我對比雙曆默契"
  ctx.font = `24px ${fontStack}`;
  ctx.fillStyle = '#e6c78a';
  ctx.fillText('也可直接與我對比雙曆默契', textX, qrBoxY + 95);

  // Line 3: SITE_URL without protocol
  const siteUrlDisplay = SITE_URL.replace(/^https?:\/\//, '');
  ctx.font = `22px ${fontStack}`;
  ctx.fillStyle = '#ffffff99';
  ctx.fillText(siteUrlDisplay, textX, qrBoxY + 145);

  ctx.textAlign = 'center';
  ctx.font = `20px ${fontStack}`;
  ctx.fillStyle = 'rgba(230, 199, 138, 0.85)';
  ctx.fillText('僅供娛樂與自我探索參考', W / 2, Math.min(H - 48, qrBoxY + qrBoxSize + 36));

  // ===== Convert to data URL and Blob =====
  const dataUrl = canvas.toDataURL('image/png');

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Failed to create blob'));
    }, 'image/png');
  });

  const filename = `destiny-code-${yyyy}-${mm}-${dd}.png`;

  return { dataUrl, blob, filename };
}
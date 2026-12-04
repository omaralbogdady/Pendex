import { ThemeTokens } from '../data/themes';
import { PenEntry, PricingTier } from '../types/pen';

const DRY_TIME_LABELS: Record<number, string> = {
  1: 'Slow / Wet',
  2: 'Moderate-Slow',
  3: 'Balanced',
  4: 'Quick-Dry',
  5: 'Instant Dry',
};

const SMOOTHNESS_LABELS: Record<number, string> = {
  1: 'Distinct Tooth',
  2: 'Firm Feedback',
  3: 'Controlled',
  4: 'Fluid Glide',
  5: 'Ultra-Smooth Glide',
};

const GRIP_LABELS: Record<number, string> = {
  1: 'Minimal Bare',
  2: 'Bare / Firm',
  3: 'Balanced Contoured',
  4: 'Cushioned',
  5: 'Ergonomic Plush',
};

function getPricingLabel(tier: PricingTier): string {
  switch (tier) {
    case '$':
      return 'Budget';
    case '$$':
      return 'Everyday';
    case '$$$':
      return 'Premium';
  }
}

function getStrokeWidthFromTip(tipSize: string, inkType: string): number {
  const lower = tipSize.toLowerCase();
  if (lower.includes('0.28') || lower.includes('0.3')) return 1.4;
  if (lower.includes('0.38')) return 1.7;
  if (lower.includes('0.45') || lower.includes('0.4')) return 2.0;
  if (lower.includes('0.5') || lower.includes('extra fine')) return 2.3;
  if (lower.includes('0.7') || lower.includes('fine')) return 3.0;
  if (lower.includes('0.8')) return 3.4;
  if (lower.includes('1.0') || lower.includes('medium')) return 4.0;
  if (lower.includes('broad') || lower.includes('1.2')) return 4.6;
  return inkType === 'Fountain' ? 3.0 : 2.3;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  if (lines.length === maxLines) {
    const consumedWordCount = lines.join(' ').split(/\s+/).length;
    if (consumedWordCount < words.length) {
      let last = lines[maxLines - 1];
      while (last.length > 3 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1);
      }
      lines[maxLines - 1] = `${last.trimEnd()}…`;
    }
  }

  return lines;
}

function drawPenSilhouetteOnCanvas(
  ctx: CanvasRenderingContext2D,
  pen: PenEntry,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
) {
  const { visual, inkColorHex } = pen;
  const scale = Math.min((boxW - 44) / 360, (boxH - 44) / 80);
  const originX = boxX + (boxW - 360 * scale) / 2 - 20 * scale;
  const originY = boxY + (boxH - 110 * scale) / 2;

  ctx.save();
  ctx.translate(originX, originY);
  ctx.scale(scale, scale);

  // Drop shadow for pen body
  ctx.shadowColor = 'rgba(18, 22, 28, 0.28)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 8;

  const isFountain = visual.silhouette === 'fountain-nib';
  const isHex = visual.silhouette === 'hexagonal-classic';
  const isCapped = visual.silhouette === 'capped-minimal';
  const isMetal = visual.silhouette === 'metal-architectural';

  if (isFountain) {
    // Finial
    ctx.fillStyle = visual.gripColor;
    roundedRectPath(ctx, 38, 42, 18, 26, 3);
    ctx.fill();

    // Barrel
    ctx.fillStyle = visual.barrelColor;
    ctx.beginPath();
    ctx.moveTo(54, 40);
    ctx.lineTo(248, 39);
    ctx.lineTo(248, 71);
    ctx.lineTo(54, 70);
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = 'transparent';

    // Ink window
    ctx.fillStyle = inkColorHex;
    ctx.globalAlpha = 0.82;
    roundedRectPath(ctx, 212, 49, 16, 12, 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Trim ring
    ctx.fillStyle = visual.accentColor;
    roundedRectPath(ctx, 248, 38, 7, 34, 1);
    ctx.fill();

    // Grip section
    ctx.fillStyle = visual.gripColor;
    ctx.beginPath();
    ctx.moveTo(255, 41);
    ctx.lineTo(312, 43);
    ctx.lineTo(312, 67);
    ctx.lineTo(255, 69);
    ctx.closePath();
    ctx.fill();

    // Nib collar & nib
    ctx.fillStyle = visual.accentColor;
    ctx.fillRect(312, 44, 6, 22);
    ctx.beginPath();
    ctx.moveTo(318, 46);
    ctx.lineTo(354, 51);
    ctx.lineTo(374, 55);
    ctx.lineTo(354, 59);
    ctx.lineTo(318, 64);
    ctx.closePath();
    ctx.fill();

    // Nib slit & breather hole
    ctx.strokeStyle = '#232930';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(340, 55);
    ctx.lineTo(374, 55);
    ctx.stroke();
    ctx.fillStyle = '#232930';
    ctx.beginPath();
    ctx.arc(338, 55, 2, 0, Math.PI * 2);
    ctx.fill();

    // Pocket clip
    ctx.fillStyle = visual.accentColor;
    ctx.beginPath();
    ctx.moveTo(58, 39);
    ctx.lineTo(154, 39);
    ctx.lineTo(158, 34);
    ctx.lineTo(148, 33);
    ctx.lineTo(58, 35);
    ctx.closePath();
    ctx.fill();
  } else if (isHex) {
    // End plug
    ctx.fillStyle = visual.accentColor;
    ctx.beginPath();
    ctx.moveTo(36, 45);
    ctx.lineTo(48, 43);
    ctx.lineTo(48, 67);
    ctx.lineTo(36, 65);
    ctx.closePath();
    ctx.fill();

    // Hex barrel
    ctx.fillStyle = visual.barrelColor;
    ctx.globalAlpha = visual.isTranslucent ? 0.65 : 0.95;
    roundedRectPath(ctx, 48, 43, 268, 24, 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.shadowColor = 'transparent';

    // Inner ink tube
    ctx.fillStyle = inkColorHex;
    ctx.globalAlpha = 0.85;
    roundedRectPath(ctx, 62, 52, 195, 6, 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Cone & brass tip
    ctx.fillStyle = visual.barrelColor;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(316, 43);
    ctx.lineTo(358, 52);
    ctx.lineTo(358, 58);
    ctx.lineTo(316, 67);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#C8A96A';
    ctx.beginPath();
    ctx.moveTo(358, 52);
    ctx.lineTo(374, 54.5);
    ctx.lineTo(374, 55.5);
    ctx.lineTo(358, 58);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = inkColorHex;
    ctx.beginPath();
    ctx.arc(375, 55, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (isCapped) {
    ctx.fillStyle = visual.accentColor;
    roundedRectPath(ctx, 46, 41, 10, 28, 3);
    ctx.fill();

    ctx.fillStyle = visual.barrelColor;
    ctx.globalAlpha = visual.isTranslucent ? 0.75 : 1;
    roundedRectPath(ctx, 54, 41, 246, 28, 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.shadowColor = 'transparent';

    if (visual.isTranslucent) {
      ctx.fillStyle = inkColorHex;
      ctx.globalAlpha = 0.75;
      roundedRectPath(ctx, 74, 51, 180, 8, 3);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = visual.gripColor;
    roundedRectPath(ctx, 246, 40.5, 64, 29, 2);
    ctx.fill();

    ctx.fillStyle = visual.accentColor;
    ctx.fillRect(310, 42, 6, 26);
    ctx.beginPath();
    ctx.moveTo(316, 42);
    ctx.lineTo(356, 51.5);
    ctx.lineTo(356, 58.5);
    ctx.lineTo(316, 68);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#8C939E';
    ctx.fillRect(356, 53.6, 16, 2.8);
    ctx.fillStyle = inkColorHex;
    ctx.beginPath();
    ctx.arc(373, 55, 1.7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Retractable / Metal Architectural
    ctx.fillStyle = visual.accentColor;
    roundedRectPath(ctx, 28, 47, 20, 16, 3);
    ctx.fill();

    ctx.fillStyle = visual.gripColor;
    roundedRectPath(ctx, 46, 42, 14, 26, 2);
    ctx.fill();

    ctx.fillStyle = visual.barrelColor;
    ctx.globalAlpha = visual.isTranslucent ? 0.78 : 1;
    roundedRectPath(ctx, 60, 40, 174, 30, 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.shadowColor = 'transparent';

    if (visual.isTranslucent) {
      ctx.fillStyle = inkColorHex;
      ctx.globalAlpha = 0.78;
      roundedRectPath(ctx, 78, 51, 142, 8, 3);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Top sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(60, 40, 174, 8);

    // Center band
    ctx.fillStyle = visual.accentColor;
    ctx.fillRect(234, 39.5, isMetal ? 8 : 5, 31);

    // Grip zone
    const gripX = isMetal ? 242 : 239;
    ctx.fillStyle = visual.gripColor;
    roundedRectPath(ctx, gripX, 40, 74, 30, 2);
    ctx.fill();

    // Ridges
    ctx.strokeStyle = isMetal
      ? 'rgba(213, 220, 228, 0.25)'
      : 'rgba(0, 0, 0, 0.28)';
    ctx.lineWidth = 1.5;
    for (let idx = 0; idx < 7; idx++) {
      const rx = (isMetal ? 250 : 248) + idx * 9;
      ctx.beginPath();
      ctx.moveTo(rx, 42);
      ctx.lineTo(rx, 68);
      ctx.stroke();
    }

    // Cone & tip
    ctx.fillStyle = visual.accentColor;
    ctx.beginPath();
    ctx.moveTo(313, 40);
    ctx.lineTo(356, 51.5);
    ctx.lineTo(356, 58.5);
    ctx.lineTo(313, 70);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#9AA1AC';
    ctx.fillRect(356, 53.4, 15, 3.2);
    ctx.fillStyle = inkColorHex;
    ctx.beginPath();
    ctx.arc(372, 55, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Clip
    ctx.fillStyle = visual.accentColor;
    ctx.beginPath();
    ctx.moveTo(54, 39);
    ctx.lineTo(150, 39);
    ctx.lineTo(155, 34);
    ctx.lineTo(144, 33);
    ctx.lineTo(54, 35);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export async function exportPenStatsPng(
  pen: PenEntry,
  tokens: ThemeTokens,
  displayFontFamily = '"Fraunces", Georgia, serif'
): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly with fallback fonts if font loading fails
    }
  }

  const width = 880;
  const height = 520;
  const scale = 2;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  ctx.scale(scale, scale);

  const palette = {
    outerBg: tokens.canvas,
    cardBg: tokens.card,
    insetBg: tokens.inset,
    elevatedBg: tokens.elevated,
    textPrimary: tokens.textPrimary,
    textSecondary: tokens.textSecondary,
    textMuted: tokens.textMuted,
    meterFilled: tokens.accent,
    meterEmpty: tokens.inset,
    border: tokens.border,
    crosshair: 'rgba(116, 120, 131, 0.25)',
  };

  // Outer canvas background
  ctx.fillStyle = palette.outerBg;
  ctx.fillRect(0, 0, width, height);

  // Inner Card Surface
  const pad = 20;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  ctx.fillStyle = palette.cardBg;
  roundedRectPath(ctx, pad, pad, cardW, cardH, 24);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  const innerX = pad + 28;
  const innerY = pad + 26;
  const innerW = cardW - 56;

  // Top Header Row: Metadata left, PenDex mark right
  ctx.font = '500 12px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = palette.textSecondary;
  const metaLead = `${pen.catalogNumber}`;
  ctx.fillText(metaLead, innerX, innerY + 12);

  const leadW = ctx.measureText(metaLead).width;
  ctx.font = '500 12px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = palette.textMuted;
  const restMeta = `  ·  ${pen.brand}  ·  ${pen.inkType}  ·  ${pen.tipSize}`;
  ctx.fillText(restMeta, innerX + leadW, innerY + 12);

  ctx.font = `600 17px ${displayFontFamily}`;
  ctx.fillStyle = palette.textPrimary;
  ctx.textAlign = 'right';
  ctx.fillText('PenDex', innerX + innerW, innerY + 13);
  ctx.textAlign = 'left';

  // Pen Title
  ctx.font = `600 28px ${displayFontFamily}`;
  ctx.fillStyle = palette.textPrimary;
  ctx.fillText(pen.name, innerX, innerY + 50, innerW);

  // Summary (max 2 lines)
  ctx.font = '400 13.5px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = palette.textSecondary;
  const summaryLines = wrapLines(ctx, pen.summary, innerW, 2);
  summaryLines.forEach((line, idx) => {
    ctx.fillText(line, innerX, innerY + 76 + idx * 20);
  });

  // Two-column split below header
  const contentTop = innerY + 122;
  const leftW = 310;
  const colGap = 32;
  const rightX = innerX + leftW + colGap;
  const rightW = innerW - leftW - colGap;

  // Left Column: Specimen Box
  const specH = 224;
  ctx.fillStyle = palette.insetBg;
  roundedRectPath(ctx, innerX, contentTop, leftW, specH, 16);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Drafting crosshairs inside Specimen Box
  ctx.save();
  ctx.strokeStyle = palette.crosshair;
  ctx.lineWidth = 0.8;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(innerX + leftW / 2, contentTop + 12);
  ctx.lineTo(innerX + leftW / 2, contentTop + specH - 12);
  ctx.moveTo(innerX + 12, contentTop + specH / 2);
  ctx.lineTo(innerX + leftW - 12, contentTop + specH / 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(innerX + leftW / 2, contentTop + specH / 2, 64, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Pen silhouette
  drawPenSilhouetteOnCanvas(ctx, pen, innerX, contentTop, leftW, specH);

  // Ink Swatch & Calibrated Stroke Bar below Specimen Box
  const swatchY = contentTop + specH + 16;
  ctx.strokeStyle = palette.border;
  ctx.beginPath();
  ctx.moveTo(innerX, swatchY);
  ctx.lineTo(innerX + leftW, swatchY);
  ctx.stroke();

  const rowY = swatchY + 14;
  ctx.fillStyle = pen.inkColorHex;
  roundedRectPath(ctx, innerX, rowY, 32, 32, 7);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.stroke();

  ctx.font = '400 10.5px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = palette.textMuted;
  ctx.fillText('Ink Swatch', innerX + 42, rowY + 11);

  ctx.font = '500 12.5px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = palette.textPrimary;
  ctx.fillText(pen.inkColorName, innerX + 42, rowY + 28, 128);

  // Mini Stroke Box on right side of swatch row
  const strokeBoxX = innerX + leftW - 118;
  ctx.fillStyle = palette.elevatedBg;
  roundedRectPath(ctx, strokeBoxX, rowY + 1, 118, 30, 6);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = pen.inkColorHex;
  ctx.lineWidth = getStrokeWidthFromTip(pen.tipSize, pen.inkType);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(strokeBoxX + 12, rowY + 20);
  ctx.bezierCurveTo(
    strokeBoxX + 34,
    rowY + 7,
    strokeBoxX + 54,
    rowY + 22,
    strokeBoxX + 76,
    rowY + 15
  );
  ctx.bezierCurveTo(
    strokeBoxX + 90,
    rowY + 10,
    strokeBoxX + 100,
    rowY + 18,
    strokeBoxX + 106,
    rowY + 14
  );
  ctx.stroke();
  ctx.restore();

  // Right Column: 3 Precision Meters + Material & Pricing Specs
  const meters = [
    {
      label: 'Dry Time',
      value: pen.ratings.dryTime,
      descriptor: DRY_TIME_LABELS[pen.ratings.dryTime] ?? 'Balanced',
      low: 'Slow / Smear-Prone',
      high: 'Fast / Quick-Dry',
    },
    {
      label: 'Smoothness',
      value: pen.ratings.smoothness,
      descriptor: SMOOTHNESS_LABELS[pen.ratings.smoothness] ?? 'Controlled',
      low: 'Feedback / Tooth',
      high: 'Ultra-Smooth Glide',
    },
    {
      label: 'Grip Comfort',
      value: pen.ratings.gripComfort,
      descriptor: GRIP_LABELS[pen.ratings.gripComfort] ?? 'Balanced',
      low: 'Bare / Firm',
      high: 'Cushioned / Ergonomic',
    },
  ];

  // Top hairline for meters section
  ctx.strokeStyle = palette.border;
  ctx.beginPath();
  ctx.moveTo(rightX, contentTop);
  ctx.lineTo(rightX + rightW, contentTop);
  ctx.stroke();

  let cursorY = contentTop + 20;
  const segGap = 6;
  const segW = (rightW - segGap * 4) / 5;

  for (const m of meters) {
    const clamped = Math.max(1, Math.min(5, Math.round(m.value)));

    // Label left
    ctx.font = '500 13px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillStyle = palette.textPrimary;
    ctx.fillText(m.label, rightX, cursorY);

    // Value + descriptor right
    ctx.textAlign = 'right';
    ctx.font = '400 11.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = palette.textMuted;
    const scoreText = `${clamped}/5`;
    ctx.fillText(scoreText, rightX + rightW, cursorY);

    const scoreW = ctx.measureText(scoreText).width;
    ctx.font = '500 12px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillStyle = palette.textSecondary;
    ctx.fillText(m.descriptor, rightX + rightW - scoreW - 8, cursorY);
    ctx.textAlign = 'left';

    // 5 pill segments
    const barY = cursorY + 9;
    for (let i = 0; i < 5; i++) {
      const sx = rightX + i * (segW + segGap);
      ctx.fillStyle = i < clamped ? palette.meterFilled : palette.meterEmpty;
      roundedRectPath(ctx, sx, barY, segW, 10, 5);
      ctx.fill();
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }

    // Low / High scale labels
    ctx.font = '400 10.5px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillStyle = palette.textMuted;
    ctx.fillText(m.low, rightX, barY + 21);
    ctx.textAlign = 'right';
    ctx.fillText(m.high, rightX + rightW, barY + 21);
    ctx.textAlign = 'left';

    cursorY += 66;
  }

  // Hairline above Material & Pricing specs
  const specsTop = contentTop + 216;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(rightX, specsTop);
  ctx.lineTo(rightX + rightW, specsTop);
  ctx.stroke();

  const specTextY = specsTop + 22;
  const specColW = (rightW - 20) / 2;

  // Body Material
  ctx.font = '400 11px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = palette.textMuted;
  ctx.fillText('Body Material', rightX, specTextY);

  ctx.font = '500 13.5px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = palette.textPrimary;
  ctx.fillText(pen.bodyMaterial, rightX, specTextY + 19, specColW);

  ctx.font = '400 11.5px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = palette.textSecondary;
  const detailLines = wrapLines(ctx, pen.bodyMaterialDetail, specColW, 2);
  detailLines.forEach((line, idx) => {
    ctx.fillText(line, rightX, specTextY + 37 + idx * 15);
  });

  // Pricing Tier
  const priceColX = rightX + specColW + 20;
  ctx.font = '400 11px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = palette.textMuted;
  ctx.fillText('Pricing Tier', priceColX, specTextY);

  ctx.font = '500 13.5px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = palette.textPrimary;
  const priceTitle = `${getPricingLabel(pen.pricingTier)} (${pen.pricingTier})`;
  ctx.fillText(priceTitle, priceColX, specTextY + 19, specColW);

  ctx.font = '400 11.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = palette.textSecondary;
  ctx.fillText(`Approx. ${pen.priceRange}`, priceColX, specTextY + 37, specColW);

  // Convert canvas to PNG Blob & trigger clean download
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );
  if (!blob) {
    throw new Error('Failed to generate PNG image.');
  }

  const slug = pen.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const num = pen.catalogNumber.replace('#', '');
  const filename = `pendex-${num}-${slug || 'pen-stats'}.png`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

import QRCode from "qrcode";
import { QRTemplate, ScannabilityResult, QRDotStyle, QREyeStyle, QRFrameStyle } from "@/types/qr-template";

export interface RenderOptions {
  width?: number; // Output pixel width & height (e.g. 512, 1024, 2048)
  format?: "png" | "jpeg" | "webp";
  quality?: number;
}

// Helper to check if a matrix module is inside one of the 3 corner finder patterns (7x7)
export function isFinderPattern(row: number, col: number, matrixSize: number): boolean {
  // Top-Left
  if (row < 7 && col < 7) return true;
  // Top-Right
  if (row < 7 && col >= matrixSize - 7) return true;
  // Bottom-Left
  if (row >= matrixSize - 7 && col < 7) return true;
  return false;
}

// Helper to check if a module is in the center logo safe area
export function isLogoArea(
  row: number,
  col: number,
  matrixSize: number,
  logoSizePercent: number
): boolean {
  if (logoSizePercent <= 0) return false;
  // Calculate module radius to clear
  const center = (matrixSize - 1) / 2;
  const radius = Math.floor((matrixSize * (logoSizePercent / 100)) / 2) + 1;
  return Math.abs(row - center) <= radius && Math.abs(col - center) <= radius;
}

/**
 * Calculates WCAG relative luminance from hex color string
 */
function getRelativeLuminance(hex: string): number {
  let cleanHex = hex.replace("#", "");
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split("").map((c) => c + c).join("");
  }
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Analyzes QR design parameters and returns a scannability reliability health check
 */
export function analyzeScannability(
  config: Partial<QRTemplate>,
  hasLogo: boolean = false,
  logoSize: number = 20
): ScannabilityResult {
  const fgColor = config.foregroundColor || "#000000";
  const bgColor = config.backgroundColor || "#FFFFFF";

  const lum1 = getRelativeLuminance(fgColor);
  const lum2 = getRelativeLuminance(bgColor);
  const maxLum = Math.max(lum1, lum2);
  const minLum = Math.min(lum1, lum2);
  const contrastRatio = Number(((maxLum + 0.05) / (minLum + 0.05)).toFixed(2));

  const warnings: string[] = [];
  const tips: string[] = [];
  let score = 100;

  // Contrast check
  if (contrastRatio < 2.5) {
    score -= 45;
    warnings.push("Very low color contrast. Cameras may struggle to read this QR code.");
    tips.push("Increase brightness difference between foreground and background.");
  } else if (contrastRatio < 4.0) {
    score -= 20;
    warnings.push("Moderate contrast. Readable in bright light, but may fail in dim conditions.");
    tips.push("Make the foreground darker or background lighter.");
  }

  // Logo coverage check
  if (hasLogo) {
    if (logoSize > 30) {
      score -= 30;
      warnings.push("Logo is covering more than 30% of the QR matrix.");
      tips.push("Keep logo size under 26% and use 'H' (High) error correction.");
    } else if (logoSize > 24 && config.errorCorrectionLevel !== "H") {
      score -= 15;
      warnings.push("Logo is moderately large; 'H' (High) error correction is recommended.");
      tips.push("Switch Error Correction to 'H' for maximum resilience.");
    }
  }

  // Quiet zone margin check
  if ((config.margin ?? 2) < 2) {
    score -= 10;
    warnings.push("Tight quiet zone margin. Some phone scanners require whitespace borders.");
    tips.push("Set margin to at least 2 blocks.");
  }

  score = Math.max(15, Math.min(100, score));

  return {
    score,
    contrastRatio,
    isHighReliability: score >= 80,
    warnings,
    tips,
  };
}

/**
 * Draws rounded rectangle with optional individual corner radii
 */
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number | { tl?: number; tr?: number; br?: number; bl?: number }
) {
  let tl = 0, tr = 0, br = 0, bl = 0;
  if (typeof radius === "number") {
    tl = tr = br = bl = radius;
  } else {
    tl = radius.tl || 0;
    tr = radius.tr || 0;
    br = radius.br || 0;
    bl = radius.bl || 0;
  }

  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + width - tr, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + tr);
  ctx.lineTo(x + width, y + height - br);
  ctx.quadraticCurveTo(x + width, y + height, x + width - br, y + height);
  ctx.lineTo(x + bl, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

/**
 * Draws custom module dot shape
 */
function drawModuleDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  style: QRDotStyle
) {
  const pad = size * 0.05;
  const renderSize = size - pad * 2;
  const renderX = x + pad;
  const renderY = y + pad;

  switch (style) {
    case "square":
      ctx.fillRect(renderX, renderY, renderSize, renderSize);
      break;

    case "rounded":
      drawRoundedRect(ctx, renderX, renderY, renderSize, renderSize, renderSize * 0.35);
      ctx.fill();
      break;

    case "dots":
      ctx.beginPath();
      ctx.arc(
        renderX + renderSize / 2,
        renderY + renderSize / 2,
        renderSize / 2 * 0.95,
        0,
        Math.PI * 2
      );
      ctx.fill();
      break;

    case "extra-rounded":
      drawRoundedRect(ctx, renderX, renderY, renderSize, renderSize, renderSize * 0.48);
      ctx.fill();
      break;

    case "classy":
      // Rotated diamond
      ctx.save();
      ctx.translate(renderX + renderSize / 2, renderY + renderSize / 2);
      ctx.rotate((45 * Math.PI) / 180);
      const dSize = (renderSize * 0.75);
      ctx.fillRect(-dSize / 2, -dSize / 2, dSize, dSize);
      ctx.restore();
      break;

    case "classy-rounded":
      ctx.save();
      ctx.translate(renderX + renderSize / 2, renderY + renderSize / 2);
      ctx.rotate((45 * Math.PI) / 180);
      const crSize = renderSize * 0.72;
      drawRoundedRect(ctx, -crSize / 2, -crSize / 2, crSize, crSize, crSize * 0.35);
      ctx.fill();
      ctx.restore();
      break;

    default:
      ctx.fillRect(renderX, renderY, renderSize, renderSize);
  }
}

/**
 * Draws single 7x7 Finder Pattern Eye on Canvas
 */
function drawFinderEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cellSize: number,
  eyeStyle: QREyeStyle,
  outerColor: string,
  innerColor: string
) {
  const eyeSize = cellSize * 7;
  const innerDotSize = cellSize * 3;
  const innerDotOffset = cellSize * 2;

  ctx.save();

  // Draw Outer 7x7 Ring
  ctx.fillStyle = outerColor;

  switch (eyeStyle) {
    case "square":
      // Outer 7x7
      ctx.fillRect(x, y, eyeSize, eyeSize);
      // Cutout 5x5
      ctx.clearRect(x + cellSize, y + cellSize, cellSize * 5, cellSize * 5);
      // Fill background for cutout if needed
      break;

    case "rounded":
      drawRoundedRect(ctx, x, y, eyeSize, eyeSize, cellSize * 1.8);
      ctx.fill();
      break;

    case "circle":
      ctx.beginPath();
      ctx.arc(x + eyeSize / 2, y + eyeSize / 2, eyeSize / 2, 0, Math.PI * 2);
      ctx.fill();
      break;

    case "leaf":
      drawRoundedRect(ctx, x, y, eyeSize, eyeSize, {
        tl: cellSize * 3,
        tr: cellSize * 0.4,
        br: cellSize * 3,
        bl: cellSize * 0.4,
      });
      ctx.fill();
      break;

    case "shield":
      drawRoundedRect(ctx, x, y, eyeSize, eyeSize, {
        tl: cellSize * 0.8,
        tr: cellSize * 0.8,
        br: cellSize * 3,
        bl: cellSize * 3,
      });
      ctx.fill();
      break;

    case "diamond":
      ctx.save();
      ctx.translate(x + eyeSize / 2, y + eyeSize / 2);
      ctx.rotate((45 * Math.PI) / 180);
      const dSize = eyeSize * 0.72;
      drawRoundedRect(ctx, -dSize / 2, -dSize / 2, dSize, dSize, cellSize * 0.8);
      ctx.fill();
      ctx.restore();
      break;

    case "flower":
      drawRoundedRect(ctx, x, y, eyeSize, eyeSize, {
        tl: cellSize * 2.2,
        tr: cellSize * 0.8,
        br: cellSize * 2.2,
        bl: cellSize * 0.8,
      });
      ctx.fill();
      break;

    default:
      ctx.fillRect(x, y, eyeSize, eyeSize);
  }

  // Draw Middle Clear Area (Cut out the ring)
  ctx.globalCompositeOperation = "destination-out";
  const cutoutX = x + cellSize;
  const cutoutY = y + cellSize;
  const cutoutSize = cellSize * 5;

  if (eyeStyle === "circle") {
    ctx.beginPath();
    ctx.arc(x + eyeSize / 2, y + eyeSize / 2, cutoutSize / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeStyle === "rounded") {
    drawRoundedRect(ctx, cutoutX, cutoutY, cutoutSize, cutoutSize, cellSize * 1.2);
    ctx.fill();
  } else if (eyeStyle === "leaf") {
    drawRoundedRect(ctx, cutoutX, cutoutY, cutoutSize, cutoutSize, {
      tl: cellSize * 2.2,
      tr: cellSize * 0.2,
      br: cellSize * 2.2,
      bl: cellSize * 0.2,
    });
    ctx.fill();
  } else if (eyeStyle === "shield") {
    drawRoundedRect(ctx, cutoutX, cutoutY, cutoutSize, cutoutSize, {
      tl: cellSize * 0.4,
      tr: cellSize * 0.4,
      br: cellSize * 2.2,
      bl: cellSize * 2.2,
    });
    ctx.fill();
  } else if (eyeStyle === "diamond") {
    ctx.save();
    ctx.translate(x + eyeSize / 2, y + eyeSize / 2);
    ctx.rotate((45 * Math.PI) / 180);
    const cdSize = cutoutSize * 0.72;
    drawRoundedRect(ctx, -cdSize / 2, -cdSize / 2, cdSize, cdSize, cellSize * 0.5);
    ctx.fill();
    ctx.restore();
  } else if (eyeStyle === "flower") {
    drawRoundedRect(ctx, cutoutX, cutoutY, cutoutSize, cutoutSize, {
      tl: cellSize * 1.8,
      tr: cellSize * 0.5,
      br: cellSize * 1.8,
      bl: cellSize * 0.5,
    });
    ctx.fill();
  } else {
    ctx.fillRect(cutoutX, cutoutY, cutoutSize, cutoutSize);
  }

  // Restore normal drawing mode for Inner Solid Dot
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = innerColor;

  const dotX = x + innerDotOffset;
  const dotY = y + innerDotOffset;

  if (eyeStyle === "circle") {
    ctx.beginPath();
    ctx.arc(x + eyeSize / 2, y + eyeSize / 2, innerDotSize / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeStyle === "rounded") {
    drawRoundedRect(ctx, dotX, dotY, innerDotSize, innerDotSize, cellSize * 0.8);
    ctx.fill();
  } else if (eyeStyle === "leaf") {
    drawRoundedRect(ctx, dotX, dotY, innerDotSize, innerDotSize, {
      tl: cellSize * 1.4,
      tr: cellSize * 0.2,
      br: cellSize * 1.4,
      bl: cellSize * 0.2,
    });
    ctx.fill();
  } else if (eyeStyle === "shield") {
    drawRoundedRect(ctx, dotX, dotY, innerDotSize, innerDotSize, {
      tl: cellSize * 0.2,
      tr: cellSize * 0.2,
      br: cellSize * 1.4,
      bl: cellSize * 1.4,
    });
    ctx.fill();
  } else if (eyeStyle === "diamond") {
    ctx.save();
    ctx.translate(x + eyeSize / 2, y + eyeSize / 2);
    ctx.rotate((45 * Math.PI) / 180);
    const idSize = innerDotSize * 0.72;
    drawRoundedRect(ctx, -idSize / 2, -idSize / 2, idSize, idSize, cellSize * 0.3);
    ctx.fill();
    ctx.restore();
  } else if (eyeStyle === "flower") {
    drawRoundedRect(ctx, dotX, dotY, innerDotSize, innerDotSize, {
      tl: cellSize * 1.2,
      tr: cellSize * 0.3,
      br: cellSize * 1.2,
      bl: cellSize * 0.3,
    });
    ctx.fill();
  } else {
    ctx.fillRect(dotX, dotY, innerDotSize, innerDotSize);
  }

  ctx.restore();
}

/**
 * Draws Frame & Call to Action text elements
 */
function drawFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  qrBounds: { x: number; y: number; size: number },
  template: QRTemplate
) {
  const { frameStyle, frameText, frameColor, frameTextColor } = template;
  if (!frameStyle || frameStyle === "none") return;

  const fColor = frameColor || template.foregroundColor;
  const tColor = frameTextColor || "#FFFFFF";
  const text = (frameText || "SCAN ME").toUpperCase();

  ctx.save();

  if (frameStyle === "simple") {
    ctx.strokeStyle = fColor;
    ctx.lineWidth = Math.max(3, Math.round(width * 0.008));
    drawRoundedRect(
      ctx,
      qrBounds.x - 12,
      qrBounds.y - 12,
      qrBounds.size + 24,
      qrBounds.size + 24,
      16
    );
    ctx.stroke();

    if (text) {
      ctx.fillStyle = fColor;
      ctx.font = `bold ${Math.round(width * 0.038)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, width / 2, height - (height - qrBounds.y - qrBounds.size) / 2);
    }
  } else if (frameStyle === "badge" || frameStyle === "scan-me" || frameStyle === "modern") {
    // Bottom Pill Badge
    const badgeHeight = Math.round(height * 0.09);
    const badgeWidth = Math.min(width * 0.72, qrBounds.size);
    const badgeX = (width - badgeWidth) / 2;
    const badgeY = qrBounds.y + qrBounds.size + Math.round((height - qrBounds.y - qrBounds.size - badgeHeight) / 2);

    ctx.fillStyle = fColor;
    drawRoundedRect(ctx, badgeX, badgeY, badgeWidth, badgeHeight, badgeHeight / 2);
    ctx.fill();

    ctx.fillStyle = tColor;
    ctx.font = `800 ${Math.round(badgeHeight * 0.42)}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, badgeY + badgeHeight / 2);
  } else if (frameStyle === "bold") {
    // Bold Outer Border with Top/Bottom Banner
    ctx.fillStyle = fColor;
    const bannerH = Math.round(height * 0.1);
    ctx.fillRect(0, height - bannerH, width, bannerH);

    ctx.fillStyle = tColor;
    ctx.font = `bold ${Math.round(bannerH * 0.45)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, height - bannerH / 2);
  } else if (frameStyle === "polaroid") {
    // Polaroid Frame Bottom Signature
    ctx.fillStyle = fColor;
    ctx.font = `600 ${Math.round(width * 0.045)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const bottomSpace = height - (qrBounds.y + qrBounds.size);
    ctx.fillText(text, width / 2, qrBounds.y + qrBounds.size + bottomSpace / 2);
  } else if (frameStyle === "ticket") {
    // Ticket Frame with perforated punches
    ctx.strokeStyle = fColor;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, qrBounds.x - 10, qrBounds.y - 10, qrBounds.size + 20, qrBounds.size + 20, 16);
    ctx.stroke();

    const badgeHeight = Math.round(height * 0.085);
    const badgeWidth = Math.round(qrBounds.size * 0.85);
    const badgeX = (width - badgeWidth) / 2;
    const badgeY = qrBounds.y + qrBounds.size + 14;

    ctx.fillStyle = fColor;
    drawRoundedRect(ctx, badgeX, badgeY, badgeWidth, badgeHeight, 10);
    ctx.fill();

    ctx.fillStyle = tColor;
    ctx.font = `bold ${Math.round(badgeHeight * 0.42)}px monospace, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, badgeY + badgeHeight / 2);
  } else if (frameStyle === "speech-bubble") {
    // Speech bubble CTA
    const bubbleH = Math.round(height * 0.08);
    const bubbleW = Math.round(qrBounds.size * 0.8);
    const bubbleX = (width - bubbleW) / 2;
    const bubbleY = qrBounds.y + qrBounds.size + 16;

    ctx.fillStyle = fColor;
    drawRoundedRect(ctx, bubbleX, bubbleY, bubbleW, bubbleH, 14);
    ctx.fill();

    // Bubble pointer
    ctx.beginPath();
    ctx.moveTo(width / 2 - 10, bubbleY);
    ctx.lineTo(width / 2, bubbleY - 8);
    ctx.lineTo(width / 2 + 10, bubbleY);
    ctx.fill();

    ctx.fillStyle = tColor;
    ctx.font = `bold ${Math.round(bubbleH * 0.44)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, bubbleY + bubbleH / 2);
  }

  ctx.restore();
}

/**
 * Main Master Canvas QR Renderer Engine
 */
export async function renderQRToCanvas(
  canvas: HTMLCanvasElement,
  text: string,
  template: QRTemplate,
  options?: RenderOptions
): Promise<void> {
  const width = options?.width || 1024;
  const height = width;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  // 1. Generate QR Raw Matrix
  const qrData = QRCode.create(text || "https://qrcoder.io", {
    errorCorrectionLevel: template.errorCorrectionLevel || "H",
  });

  const matrixSize = qrData.modules.size;
  const matrix = qrData.modules;

  // 2. Compute Layout & Padding depending on frame
  const hasFrameText =
    template.frameStyle &&
    template.frameStyle !== "none" &&
    template.frameStyle !== "rounded";

  let qrPaddingTop = width * 0.08;
  let qrPaddingBottom = hasFrameText ? width * 0.18 : width * 0.08;
  let qrPaddingSides = width * 0.08;

  const availableWidth = width - qrPaddingSides * 2;
  const availableHeight = height - (qrPaddingTop + qrPaddingBottom);
  const qrPixelSize = Math.min(availableWidth, availableHeight);
  const cellSize = qrPixelSize / matrixSize;

  const qrX = Math.round((width - qrPixelSize) / 2);
  const qrY = Math.round(qrPaddingTop + (availableHeight - qrPixelSize) / 2);

  // 3. Clear and Draw Background
  ctx.clearRect(0, 0, width, height);

  if (template.backgroundConfig.type === "transparent") {
    // leave transparent
  } else if (template.backgroundConfig.type === "gradient") {
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, template.backgroundConfig.gradientStart || template.backgroundColor);
    bgGrad.addColorStop(1, template.backgroundConfig.gradientEnd || template.backgroundColor);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.fillStyle = template.backgroundColor;
    ctx.fillRect(0, 0, width, height);
  }

  // 4. Create Foreground Gradient or Solid Style
  let fgStyle: string | CanvasGradient = template.foregroundColor;
  if (template.gradient && template.gradient.enabled) {
    if (template.gradient.type === "radial") {
      const radGrad = ctx.createRadialGradient(
        qrX + qrPixelSize / 2,
        qrY + qrPixelSize / 2,
        cellSize * 2,
        qrX + qrPixelSize / 2,
        qrY + qrPixelSize / 2,
        qrPixelSize / 1.4
      );
      radGrad.addColorStop(0, template.gradient.startColor);
      radGrad.addColorStop(1, template.gradient.endColor);
      fgStyle = radGrad;
    } else {
      const angleRad = ((template.gradient.angle ?? 135) * Math.PI) / 180;
      const x2 = qrX + Math.cos(angleRad) * qrPixelSize;
      const y2 = qrY + Math.sin(angleRad) * qrPixelSize;
      const linGrad = ctx.createLinearGradient(qrX, qrY, x2, y2);
      linGrad.addColorStop(0, template.gradient.startColor);
      linGrad.addColorStop(1, template.gradient.endColor);
      fgStyle = linGrad;
    }
  }

  // 5. Draw QR Modules (Excluding 3 Finder Eye areas and center logo)
  ctx.fillStyle = fgStyle;
  const hasLogo = !!(template.logoConfig?.url || template.logoConfig?.presetIcon);
  const logoSizePct = hasLogo ? template.logoConfig?.size || 22 : 0;

  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      if (matrix.get(r, c)) {
        // Skip finder eyes (rendered with high-fidelity vector shapes next)
        if (isFinderPattern(r, c, matrixSize)) continue;

        // Skip center if logo is active
        if (hasLogo && isLogoArea(r, c, matrixSize, logoSizePct)) continue;

        const cellX = qrX + c * cellSize;
        const cellY = qrY + r * cellSize;
        drawModuleDot(ctx, cellX, cellY, cellSize, template.dotStyle);
      }
    }
  }

  // 6. Draw 3 Finder Patterns (Corner Eyes)
  const eyeOuter = template.eyeOuterColor || template.foregroundColor;
  const eyeInner = template.eyeInnerColor || template.foregroundColor;

  // Top-Left Eye
  drawFinderEye(ctx, qrX, qrY, cellSize, template.eyeStyle, eyeOuter, eyeInner);

  // Top-Right Eye
  drawFinderEye(
    ctx,
    qrX + (matrixSize - 7) * cellSize,
    qrY,
    cellSize,
    template.eyeStyle,
    eyeOuter,
    eyeInner
  );

  // Bottom-Left Eye
  drawFinderEye(
    ctx,
    qrX,
    qrY + (matrixSize - 7) * cellSize,
    cellSize,
    template.eyeStyle,
    eyeOuter,
    eyeInner
  );

  // 7. Draw Centered Logo / Icon if present
  if (hasLogo && template.logoConfig) {
    const logoPxSize = Math.round(qrPixelSize * (logoSizePct / 100));
    const logoX = Math.round(qrX + (qrPixelSize - logoPxSize) / 2);
    const logoY = Math.round(qrY + (qrPixelSize - logoPxSize) / 2);
    const logoPadding = template.logoConfig.padding ?? 6;

    // Logo background patch
    ctx.save();
    ctx.fillStyle = template.logoConfig.bgColor || template.backgroundColor || "#FFFFFF";
    ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;

    const bgRadius = template.logoConfig.borderRadius ?? 16;
    drawRoundedRect(ctx, logoX, logoY, logoPxSize, logoPxSize, bgRadius);
    ctx.fill();

    if (template.logoConfig.borderWidth && template.logoConfig.borderColor) {
      ctx.strokeStyle = template.logoConfig.borderColor;
      ctx.lineWidth = template.logoConfig.borderWidth;
      ctx.stroke();
    }
    ctx.restore();

    // If logo URL is an image
    if (template.logoConfig.url) {
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = template.logoConfig.url;

        await new Promise((resolve) => {
          if (img.complete) {
            resolve(true);
          } else {
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
          }
        });

        ctx.save();
        // Clip to rounded rect
        drawRoundedRect(
          ctx,
          logoX + logoPadding,
          logoY + logoPadding,
          logoPxSize - logoPadding * 2,
          logoPxSize - logoPadding * 2,
          Math.max(4, bgRadius - 2)
        );
        ctx.clip();
        ctx.drawImage(
          img,
          logoX + logoPadding,
          logoY + logoPadding,
          logoPxSize - logoPadding * 2,
          logoPxSize - logoPadding * 2
        );
        ctx.restore();
      } catch (err) {
        console.warn("Logo image failed to draw", err);
      }
    }
  }

  // 8. Draw Frame & Typography
  drawFrame(
    ctx,
    width,
    height,
    { x: qrX, y: qrY, size: qrPixelSize },
    template
  );
}

/**
 * Generates an SVG vector representation for vector crisp downloads
 */
export async function renderQRToSVG(
  text: string,
  template: QRTemplate,
  options?: RenderOptions
): Promise<string> {
  const size = options?.width || 1024;
  const qrData = QRCode.create(text || "https://qrcoder.io", {
    errorCorrectionLevel: template.errorCorrectionLevel || "H",
  });

  const matrixSize = qrData.modules.size;
  const matrix = qrData.modules;

  const hasFrameText =
    template.frameStyle &&
    template.frameStyle !== "none" &&
    template.frameStyle !== "rounded";

  const qrPaddingTop = size * 0.08;
  const qrPaddingBottom = hasFrameText ? size * 0.18 : size * 0.08;
  const qrPaddingSides = size * 0.08;

  const availableWidth = size - qrPaddingSides * 2;
  const availableHeight = size - (qrPaddingTop + qrPaddingBottom);
  const qrPixelSize = Math.min(availableWidth, availableHeight);
  const cellSize = qrPixelSize / matrixSize;

  const qrX = (size - qrPixelSize) / 2;
  const qrY = qrPaddingTop + (availableHeight - qrPixelSize) / 2;

  let svgElements = "";

  // Background
  if (template.backgroundConfig.type !== "transparent") {
    svgElements += `<rect width="${size}" height="${size}" fill="${template.backgroundColor}"/>`;
  }

  // Linear Gradient Def
  const gradId = `qr-grad-${Math.random().toString(36).substring(2, 8)}`;
  let fillRef = template.foregroundColor;

  if (template.gradient && template.gradient.enabled) {
    fillRef = `url(#${gradId})`;
    svgElements += `
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${template.gradient.startColor}"/>
          <stop offset="100%" stop-color="${template.gradient.endColor}"/>
        </linearGradient>
      </defs>
    `;
  }

  // Draw Dots
  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      if (matrix.get(r, c)) {
        if (isFinderPattern(r, c, matrixSize)) continue;

        const cellX = qrX + c * cellSize;
        const cellY = qrY + r * cellSize;

        if (template.dotStyle === "dots" || template.dotStyle === "extra-rounded") {
          svgElements += `<circle cx="${cellX + cellSize / 2}" cy="${cellY + cellSize / 2}" r="${
            cellSize * 0.45
          }" fill="${fillRef}"/>`;
        } else if (template.dotStyle === "rounded") {
          svgElements += `<rect x="${cellX + 0.5}" y="${cellY + 0.5}" width="${cellSize - 1}" height="${
            cellSize - 1
          }" rx="${cellSize * 0.3}" fill="${fillRef}"/>`;
        } else {
          svgElements += `<rect x="${cellX}" y="${cellY}" width="${cellSize}" height="${cellSize}" fill="${fillRef}"/>`;
        }
      }
    }
  }

  // SVG Finder Patterns
  const eyeOuter = template.eyeOuterColor || template.foregroundColor;
  const eyeInner = template.eyeInnerColor || template.foregroundColor;

  const drawSVGEye = (x: number, y: number) => {
    const eyeSize = cellSize * 7;
    const innerSize = cellSize * 3;
    const innerOffset = cellSize * 2;

    return `
      <rect x="${x}" y="${y}" width="${eyeSize}" height="${eyeSize}" rx="${cellSize * 1.5}" fill="${eyeOuter}"/>
      <rect x="${x + cellSize}" y="${y + cellSize}" width="${cellSize * 5}" height="${cellSize * 5}" rx="${cellSize}" fill="${template.backgroundColor}"/>
      <rect x="${x + innerOffset}" y="${y + innerOffset}" width="${innerSize}" height="${innerSize}" rx="${cellSize * 0.8}" fill="${eyeInner}"/>
    `;
  };

  svgElements += drawSVGEye(qrX, qrY);
  svgElements += drawSVGEye(qrX + (matrixSize - 7) * cellSize, qrY);
  svgElements += drawSVGEye(qrX, qrY + (matrixSize - 7) * cellSize);

  // Frame Text
  if (hasFrameText && template.frameText) {
    const text = template.frameText.toUpperCase();
    const badgeH = Math.round(size * 0.08);
    const badgeW = Math.round(qrPixelSize * 0.8);
    const badgeX = (size - badgeW) / 2;
    const badgeY = qrY + qrPixelSize + 16;

    svgElements += `
      <rect x="${badgeX}" y="${badgeY}" width="${badgeW}" height="${badgeH}" rx="${badgeH / 2}" fill="${
        template.frameColor || template.foregroundColor
      }"/>
      <text x="${size / 2}" y="${badgeY + badgeH / 2 + 5}" font-family="system-ui, sans-serif" font-weight="bold" font-size="${
        badgeH * 0.42
      }" fill="${template.frameTextColor || "#FFFFFF"}" text-anchor="middle">${text}</text>
    `;
  }

  return `<?xml version="1.0" standalone="no"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  ${svgElements}
</svg>`;
}

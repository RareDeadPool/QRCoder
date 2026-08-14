import QRCode from "qrcode";

export interface QRCodeOptions {
  width?: number;
  margin?: number;
  color?: {
    dark: string;
    light: string;
  };
  errorCorrectionLevel?: "L" | "M" | "Q" | "H";
}

const DEFAULT_OPTIONS: QRCodeOptions = {
  width: 1024, // High-res for ultra crisp export
  margin: 2,
  color: {
    dark: "#000000",
    light: "#FFFFFF",
  },
  errorCorrectionLevel: "H", // High error resilience
};

/**
 * Generates a Data URL (PNG) from the provided text/URL.
 */
export async function generateQRDataUrl(
  text: string,
  options?: Partial<QRCodeOptions>
): Promise<string> {
  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };
  return QRCode.toDataURL(text, {
    width: mergedOptions.width,
    margin: mergedOptions.margin,
    color: mergedOptions.color,
    errorCorrectionLevel: mergedOptions.errorCorrectionLevel,
  });
}

/**
 * Generates an SVG string from the provided text/URL.
 */
export async function generateQRSVG(
  text: string,
  options?: Partial<QRCodeOptions>
): Promise<string> {
  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };
  return QRCode.toString(text, {
    type: "svg",
    width: mergedOptions.width,
    margin: mergedOptions.margin,
    color: mergedOptions.color,
    errorCorrectionLevel: mergedOptions.errorCorrectionLevel,
  });
}

/**
 * Downloads a data URL as a file in the user's browser.
 */
export function downloadDataUrl(dataUrl: string, filename: string = "qrcoder-code.png") {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Downloads an SVG string as a vector file.
 */
export function downloadSVG(svgString: string, filename: string = "qrcoder-code.svg") {
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Copies the QR PNG image directly to clipboard if supported by browser.
 */
export async function copyQRImageToClipboard(dataUrl: string): Promise<boolean> {
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    if (navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([
        new ClipboardItem({
          "image/png": blob,
        }),
      ]);
      return true;
    }
    return false;
  } catch (err) {
    console.error("Clipboard write error:", err);
    return false;
  }
}

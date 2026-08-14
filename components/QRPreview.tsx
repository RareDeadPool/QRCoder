"use client";

import React, { useState } from "react";
import Image from "next/image";
import { 
  Download, 
  RotateCcw, 
  Copy, 
  Check, 
  ExternalLink, 
  QrCode, 
  FileCode, 
  Share2,
  Sparkles,
  Layers
} from "lucide-react";
import confetti from "canvas-confetti";
import { downloadDataUrl, downloadSVG, copyQRImageToClipboard } from "@/lib/qr-helper";
import { truncateUrl } from "@/lib/utils";

interface QRPreviewProps {
  qrDataUrl: string | null;
  qrSvgString: string | null;
  targetUrl: string;
  isGenerating: boolean;
  onReset: () => void;
}

export const QRPreview: React.FC<QRPreviewProps> = ({
  qrDataUrl,
  qrSvgString,
  targetUrl,
  isGenerating,
  onReset,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<"png" | "svg">("png");

  // Handle Download with celebratory confetti effect
  const handleDownload = () => {
    if (!qrDataUrl) return;

    if (downloadFormat === "png") {
      const hostname = targetUrl.replace(/^https?:\/\//i, "").split("/")[0].replace(/[^a-zA-Z0-9]/g, "-") || "qr";
      downloadDataUrl(qrDataUrl, `qrcoder-${hostname}.png`);
    } else if (downloadFormat === "svg" && qrSvgString) {
      const hostname = targetUrl.replace(/^https?:\/\//i, "").split("/")[0].replace(/[^a-zA-Z0-9]/g, "-") || "qr";
      downloadSVG(qrSvgString, `qrcoder-${hostname}.svg`);
    }

    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.75 },
        colors: ["#7C3AED", "#6366F1", "#A855F7", "#38BDF8"],
      });
    } catch {
      // safe fallback if confetti fails in some contexts
    }
  };

  // Handle Copy Link
  const handleCopyLink = async () => {
    if (!targetUrl) return;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  // Handle Copy Image
  const handleCopyImage = async () => {
    if (!qrDataUrl) return;
    const success = await copyQRImageToClipboard(qrDataUrl);
    if (success) {
      setCopiedImage(true);
      setTimeout(() => setCopiedImage(false), 2000);
    } else {
      // Fallback: download instead
      handleDownload();
    }
  };

  return (
    <div className="relative rounded-2xl glass-panel p-6 sm:p-7 flex flex-col justify-between h-full min-h-[440px] border border-white/[0.08] shadow-2xl transition-all duration-300">
      {/* Glow Accent */}
      <div className="absolute top-0 right-0 -z-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
          <h2 className="text-sm font-semibold text-slate-200 tracking-wide uppercase">
            Your QR Code
          </h2>
        </div>
        {qrDataUrl && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
            <Check className="w-3 h-3" /> Ready
          </span>
        )}
      </div>

      {/* Middle State Area */}
      <div className="my-auto py-6 flex flex-col items-center justify-center text-center">
        {qrDataUrl ? (
          <div className="w-full flex flex-col items-center animate-in fade-in zoom-in-95 duration-300">
            {/* White Canvas Frame */}
            <div className="relative p-4 sm:p-5 bg-white rounded-2xl shadow-xl shadow-black/40 border-4 border-white/90 group transition-transform hover:scale-[1.02]">
              <img
                src={qrDataUrl}
                alt="Generated QR Code"
                className="w-48 h-48 sm:w-56 sm:h-56 object-contain rounded-lg block"
              />
              <div className="absolute inset-0 rounded-xl ring-1 ring-black/10 pointer-events-none" />
            </div>

            {/* URL Destination & Copy */}
            <div className="mt-5 w-full max-w-sm">
              <div className="text-[11px] font-medium text-slate-400 mb-1.5 flex items-center justify-center gap-1">
                <span>Scans the URL:</span>
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-slate-300">
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate text-slate-300 hover:text-purple-300 transition-colors flex items-center gap-1.5 font-mono text-[11.5px]"
                  title={targetUrl}
                >
                  <ExternalLink className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span className="truncate">{truncateUrl(targetUrl, 32)}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-white/[0.08] transition-colors shrink-0"
                  title="Copy destination link"
                  aria-label="Copy destination link"
                >
                  {copiedLink ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-white/[0.08] rounded-2xl w-full max-w-xs mx-auto text-slate-500 bg-white/[0.01]">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4 text-purple-400/60">
              <QrCode className="w-8 h-8 stroke-[1.5]" />
            </div>
            <h3 className="text-sm font-semibold text-slate-300 mb-1">
              Your QR code will appear here
            </h3>
            <p className="text-xs text-slate-500 max-w-[200px]">
              Enter a URL on the left to generate your custom QR code.
            </p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {qrDataUrl ? (
        <div className="pt-4 border-t border-white/[0.06] flex flex-col gap-2.5">
          {/* Format selector tabs */}
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="font-medium">Format:</span>
            <div className="flex items-center gap-1 bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setDownloadFormat("png")}
                className={`px-2.5 py-0.5 rounded-md text-xs font-semibold transition-all ${
                  downloadFormat === "png"
                    ? "bg-purple-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                PNG
              </button>
              <button
                type="button"
                onClick={() => setDownloadFormat("svg")}
                className={`px-2.5 py-0.5 rounded-md text-xs font-semibold transition-all ${
                  downloadFormat === "svg"
                    ? "bg-purple-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                SVG
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {/* Download PNG Button */}
            <button
              type="button"
              onClick={handleDownload}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white glow-button cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download {downloadFormat.toUpperCase()}</span>
            </button>

            {/* Generate New / Reset */}
            <button
              type="button"
              onClick={onReset}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-slate-400" />
              <span>Generate New</span>
            </button>
          </div>

          {/* Quick Copy image clipboard secondary link */}
          <div className="flex items-center justify-center gap-3 pt-1 text-[11px] text-slate-400">
            <button
              type="button"
              onClick={handleCopyImage}
              className="hover:text-purple-300 flex items-center gap-1 transition-colors"
            >
              {copiedImage ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" /> Image copied!
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" /> Copy image to clipboard
                </>
              )}
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="hover:text-purple-300 flex items-center gap-1 transition-colors"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" /> Link copied!
                </>
              ) : (
                <>
                  <Share2 className="w-3 h-3" /> Copy link
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="pt-4 border-t border-white/[0.06] text-center text-xs text-slate-500">
          Ready to generate 100% vector-crisp QR codes
        </div>
      )}
    </div>
  );
};

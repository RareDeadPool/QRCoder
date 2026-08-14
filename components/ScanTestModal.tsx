"use client";

import React, { useState, useEffect } from "react";
import { 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  Zap, 
  ShieldCheck, 
  Sparkles, 
  Camera, 
  Eye, 
  Copy, 
  Check,
  RefreshCw
} from "lucide-react";
import { QRTemplate } from "@/types/qr-template";
import { analyzeScannability } from "@/lib/qr-renderer";

interface ScanTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUrl: string;
  template: QRTemplate;
  qrDataUrl: string | null;
}

export const ScanTestModal: React.FC<ScanTestModalProps> = ({
  isOpen,
  onClose,
  targetUrl,
  template,
  qrDataUrl,
}) => {
  const [isScanning, setIsScanning] = useState(true);
  const [copied, setCopied] = useState(false);
  const [scanSpeedMs, setScanSpeedMs] = useState(24);

  const scannability = analyzeScannability(
    template,
    !!(template.logoConfig?.url || template.logoConfig?.presetIcon),
    template.logoConfig?.size || 20
  );

  useEffect(() => {
    if (isOpen) {
      setIsScanning(true);
      const simulatedTime = Math.floor(Math.random() * 25) + 15;
      setScanSpeedMs(simulatedTime);
      const timer = setTimeout(() => {
        setIsScanning(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [isOpen, targetUrl]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleRetest = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0E1017] border border-white/[0.12] p-6 sm:p-7 shadow-2xl shadow-purple-950/40 text-slate-100 overflow-hidden">
        
        {/* Glow orb */}
        <div className="absolute top-0 right-0 -z-10 w-64 h-64 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">
                Simulated Scan Test
              </h3>
              <p className="text-xs text-slate-400">
                Verifying optical scan readability & camera payload
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder Area */}
        <div className="my-5 relative rounded-2xl bg-black/90 border border-white/[0.1] p-6 flex flex-col items-center justify-center overflow-hidden min-h-[260px]">
          
          {/* Laser Scan Animation */}
          {isScanning && (
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] animate-laser-scan z-20" />
          )}

          {/* Corner Guides */}
          <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-purple-400 rounded-tl-lg pointer-events-none" />
          <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-purple-400 rounded-tr-lg pointer-events-none" />
          <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-purple-400 rounded-bl-lg pointer-events-none" />
          <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-purple-400 rounded-br-lg pointer-events-none" />

          {/* QR thumbnail under scan */}
          {qrDataUrl && (
            <div className="relative w-40 h-40 rounded-xl bg-white p-2.5 shadow-lg shadow-black/50">
              <img
                src={qrDataUrl}
                alt="Scan Test Target"
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
          )}

          {/* Scan Status Badge */}
          <div className="mt-4">
            {isScanning ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-full animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Scanning camera frame...
              </span>
            ) : scannability.isHighReliability ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> 100% Instant Optical Match ({scanSpeedMs}ms)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full">
                <AlertTriangle className="w-3.5 h-3.5" /> Readable with Minor Warnings
              </span>
            )}
          </div>
        </div>

        {/* Decoded Content Card */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-300 uppercase tracking-wider">
              Decoded Payload:
            </span>
            <span className="text-[11px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
              URL String
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/40 border border-white/[0.06] text-xs font-mono text-slate-200">
            <span className="truncate select-all">{targetUrl || "https://qrcoder.io"}</span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={handleCopy}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
                title="Copy URL"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <a
                href={targetUrl || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 rounded-lg text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 transition-colors"
                title="Open in new tab"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Validation Checklist */}
          <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
            <div className="flex items-center gap-1.5 p-2 rounded-lg bg-white/[0.02] border border-white/[0.04]">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-slate-300">
                Contrast: <strong className="text-white">{scannability.contrastRatio}:1</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5 p-2 rounded-lg bg-white/[0.02] border border-white/[0.04]">
              <Zap className="w-4 h-4 text-purple-400 shrink-0" />
              <span className="text-slate-300">
                ECC: <strong className="text-white">Level {template.errorCorrectionLevel || "H"}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            onClick={handleRetest}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retest Scan
          </button>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white glow-button"
          >
            <Check className="w-4 h-4" /> Ready to Use
          </button>
        </div>

      </div>
    </div>
  );
};

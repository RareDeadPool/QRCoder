"use client";

import React, { useState, useRef, useEffect } from "react";
import { 
  Download, 
  Copy, 
  Check, 
  Sparkles, 
  Layers, 
  Palette, 
  Shapes, 
  Square, 
  Type, 
  Image as ImageIcon, 
  Sliders, 
  AlertTriangle, 
  RefreshCw, 
  Eye, 
  Upload, 
  Trash2, 
  ChevronRight,
  Camera,
  ExternalLink,
  ShieldCheck,
  Maximize2,
  Share2
} from "lucide-react";
import confetti from "canvas-confetti";
import { QRTemplate, QRDotStyle, QREyeStyle, QRFrameStyle, QRCategory } from "@/types/qr-template";
import { QR_TEMPLATES } from "@/lib/templates-data";
import { renderQRToCanvas, renderQRToSVG, analyzeScannability } from "@/lib/qr-renderer";
import { downloadDataUrl, downloadSVG, copyQRImageToClipboard } from "@/lib/qr-helper";
import { ScanTestModal } from "./ScanTestModal";

interface CustomizationStudioProps {
  targetUrl: string;
  activeTemplate: QRTemplate;
  onChangeTemplate: (template: QRTemplate) => void;
  onOpenTemplateLibrary?: () => void;
}

// Preset color palettes
const COLOR_PALETTES = [
  { name: "Obsidian Pro", fg: "#0F172A", bg: "#FFFFFF", cat: "Mono" },
  { name: "Cyber Violet", fg: "#7C3AED", bg: "#FFFFFF", grad: "#4F46E5" },
  { name: "Tokyo Cyan", fg: "#06B6D4", bg: "#0F172A", grad: "#3B82F6" },
  { name: "Royal Gold", fg: "#D4AF37", bg: "#0A0A0C", grad: "#F59E0B" },
  { name: "Sunset Coral", fg: "#E11D48", bg: "#FFF1F2", grad: "#F59E0B" },
  { name: "Neo Mint", fg: "#059669", bg: "#ECFDF5", grad: "#10B981" },
  { name: "Sapphire Trust", fg: "#1D4ED8", bg: "#EFF6FF", grad: "#3B82F6" },
  { name: "Magma Ember", fg: "#DC2626", bg: "#FEF2F2", grad: "#EA580C" },
  { name: "Velvet Plum", fg: "#831843", bg: "#FDF2F8", grad: "#9D174D" },
  { name: "Deep Forest", fg: "#14532D", bg: "#F0FDF4", grad: "#166534" },
  { name: "Midnight OLED", fg: "#FFFFFF", bg: "#000000" },
  { name: "Warm Terracotta", fg: "#9A3412", bg: "#FFF7ED", grad: "#C2410C" },
];

// Preset brand/utility SVG icons
const PRESET_ICONS = [
  { id: "globe", label: "Website", icon: "🌐" },
  { id: "wifi", label: "WiFi", icon: "📶" },
  { id: "instagram", label: "Instagram", icon: "📸" },
  { id: "linkedin", label: "LinkedIn", icon: "💼" },
  { id: "github", label: "GitHub", icon: "🐙" },
  { id: "youtube", label: "YouTube", icon: "▶️" },
  { id: "spotify", label: "Spotify", icon: "🎧" },
  { id: "cart", label: "Shop", icon: "🛍️" },
  { id: "coffee", label: "Menu", icon: "☕" },
  { id: "phone", label: "Phone", icon: "📞" },
  { id: "star", label: "Star", icon: "⭐" },
  { id: "heart", label: "Love", icon: "❤️" },
];

export const CustomizationStudio: React.FC<CustomizationStudioProps> = ({
  targetUrl,
  activeTemplate,
  onChangeTemplate,
  onOpenTemplateLibrary,
}) => {
  // Current working custom template state
  const [config, setConfig] = useState<QRTemplate>(activeTemplate);
  const [activeTab, setActiveTab] = useState<"template" | "colors" | "style" | "frame" | "logo" | "text" | "background">("colors");
  const [exportRes, setExportRes] = useState<512 | 1024 | 2048 | 4096>(1024);
  const [exportFormat, setExportFormat] = useState<"png" | "svg" | "jpg">("png");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copiedImage, setCopiedImage] = useState(false);
  const [copiedSvg, setCopiedSvg] = useState(false);
  const [isScanTestOpen, setIsScanTestOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync when activeTemplate prop changes from outside
  useEffect(() => {
    setConfig(activeTemplate);
  }, [activeTemplate]);

  // Scannability analyzer check
  const scannability = analyzeScannability(
    config,
    !!(config.logoConfig?.url || config.logoConfig?.presetIcon),
    config.logoConfig?.size || 20
  );

  // Re-render live canvas on any state change
  useEffect(() => {
    if (canvasRef.current) {
      renderQRToCanvas(canvasRef.current, targetUrl || "https://qrcoder.io", config, {
        width: 1024,
      }).then(() => {
        if (canvasRef.current) {
          setQrDataUrl(canvasRef.current.toDataURL("image/png"));
        }
      });
    }
  }, [config, targetUrl]);

  // Handle Export Downloads
  const handleDownload = async () => {
    const urlClean = (targetUrl || "qr").replace(/^https?:\/\//i, "").split("/")[0].replace(/[^a-zA-Z0-9]/g, "-") || "qr";
    const filename = `qrcoder-${config.name.toLowerCase().replace(/\s+/g, "-")}-${urlClean}`;

    if (exportFormat === "svg") {
      const svg = await renderQRToSVG(targetUrl || "https://qrcoder.io", config, { width: exportRes });
      downloadSVG(svg, `${filename}.svg`);
    } else {
      // Generate off-screen canvas at requested export resolution
      const exportCanvas = document.createElement("canvas");
      await renderQRToCanvas(exportCanvas, targetUrl || "https://qrcoder.io", config, {
        width: exportRes,
      });

      const mimeType = exportFormat === "jpg" ? "image/jpeg" : "image/png";
      const dataUrl = exportCanvas.toDataURL(mimeType, 0.95);
      downloadDataUrl(dataUrl, `${filename}.${exportFormat}`);
    }

    try {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.7 },
        colors: ["#7C3AED", "#6366F1", "#A855F7", "#38BDF8", "#10B981"],
      });
    } catch {
      // safe fallback
    }
  };

  // Copy PNG image to clipboard
  const handleCopyImage = async () => {
    if (!canvasRef.current) return;
    const exportCanvas = document.createElement("canvas");
    await renderQRToCanvas(exportCanvas, targetUrl || "https://qrcoder.io", config, { width: 1024 });
    const success = await copyQRImageToClipboard(exportCanvas.toDataURL("image/png"));
    if (success) {
      setCopiedImage(true);
      setTimeout(() => setCopiedImage(false), 2000);
    } else {
      handleDownload();
    }
  };

  // Upload Logo
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        setConfig((prev) => ({
          ...prev,
          errorCorrectionLevel: "H", // Auto upgrade to High error resilience
          logoConfig: {
            url,
            size: prev.logoConfig?.size || 22,
            padding: prev.logoConfig?.padding || 6,
            bgColor: "#FFFFFF",
            borderRadius: 16,
          },
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove Logo
  const handleRemoveLogo = () => {
    setConfig((prev) => ({
      ...prev,
      logoConfig: undefined,
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <section id="studio" className="py-10 px-4 max-w-7xl mx-auto w-full">
      
      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-white/[0.08]">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-purple-400 uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Design Studio</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Customize QR Code
          </h2>
        </div>

        {/* Quick Template Switcher CTA */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenTemplateLibrary}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] transition-all"
          >
            <Layers className="w-4 h-4 text-purple-400" />
            <span>Change Template ({config.name})</span>
          </button>
        </div>
      </div>

      {/* Main Split-Screen Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ================= LEFT COLUMN: Live Preview (Sticky on Desktop) ================= */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-3xl bg-[#0E1017] border border-white/[0.1] p-6 sm:p-7 shadow-2xl shadow-purple-950/20 relative overflow-hidden">
            
            {/* Ambient background glow */}
            <div className="absolute top-0 right-0 -z-10 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header with Scannability Badge & Scan Test button */}
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-5">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${scannability.isHighReliability ? "bg-emerald-400" : "bg-amber-400"} animate-pulse`} />
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Live Preview
                </span>
              </div>

              {/* Scan Test Button */}
              <button
                type="button"
                onClick={() => setIsScanTestOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-purple-300 bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 transition-all cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Scan Test</span>
              </button>
            </div>

            {/* Main Interactive Canvas Display */}
            <div className="relative aspect-square w-full max-w-sm mx-auto rounded-2xl bg-[#08090E] p-4 sm:p-5 flex items-center justify-center shadow-inner border border-white/[0.06]">
              <canvas
                ref={canvasRef}
                className="w-full h-full object-contain rounded-xl shadow-xl block"
              />
            </div>

            {/* Scannability Warning / Alert box if score is moderate */}
            {!scannability.isHighReliability && scannability.warnings.length > 0 && (
              <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Scan Reliability Warning:</span>
                </div>
                <p className="text-[11px] text-amber-200/90 pl-5">
                  {scannability.warnings[0]}
                </p>
              </div>
            )}

            {/* Destination URL strip */}
            <div className="mt-4 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-slate-300">
              <span className="truncate font-mono text-[11px] text-slate-400">
                {targetUrl || "https://qrcoder.io"}
              </span>
              <a
                href={targetUrl || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-400 hover:text-purple-300 shrink-0"
                title="Test destination link"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Export Toolbar */}
            <div className="mt-6 pt-5 border-t border-white/[0.06] space-y-4">
              
              {/* Format & Resolution row */}
              <div className="flex items-center justify-between text-xs text-slate-400 gap-2 flex-wrap">
                
                {/* Format Selector */}
                <div className="flex items-center gap-1 bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.08]">
                  {(["png", "svg", "jpg"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setExportFormat(fmt)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold uppercase transition-all ${
                        exportFormat === fmt
                          ? "bg-purple-600 text-white shadow-sm"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>

                {/* Resolution Selector */}
                {exportFormat !== "svg" && (
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-medium text-slate-400">Size:</span>
                    <select
                      value={exportRes}
                      onChange={(e) => setExportRes(Number(e.target.value) as any)}
                      className="bg-white/[0.04] border border-white/[0.08] text-slate-200 text-xs rounded-lg px-2 py-1 outline-none cursor-pointer"
                    >
                      <option value={512} className="bg-[#0E1017]">512 × 512</option>
                      <option value={1024} className="bg-[#0E1017]">1024 × 1024 (HD)</option>
                      <option value={2048} className="bg-[#0E1017]">2048 × 2048 (2K)</option>
                      <option value={4096} className="bg-[#0E1017]">4096 × 4096 (4K Ultra)</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Primary Download & Copy Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white glow-button cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download {exportFormat.toUpperCase()}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyImage}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-medium text-slate-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] transition-all cursor-pointer"
                >
                  {copiedImage ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-400" />
                      <span>Copy Image</span>
                    </>
                  )}
                </button>
              </div>

            </div>

          </div>
        </div>

        {/* ================= RIGHT COLUMN: Customization Controls (7 Cols) ================= */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Navigation Control Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-white/[0.02] p-1.5 rounded-2xl border border-white/[0.06] no-scrollbar">
            {[
              { id: "colors", label: "Colors & Gradient", icon: Palette },
              { id: "style", label: "Dot & Eyes", icon: Shapes },
              { id: "frame", label: "Frames & CTA", icon: Square },
              { id: "logo", label: "Logo & Icons", icon: ImageIcon },
              { id: "text", label: "Text & Font", icon: Type },
              { id: "background", label: "Effects & Margin", icon: Sliders },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
                      : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Panel Content Box */}
          <div className="rounded-3xl bg-[#0E1017] border border-white/[0.08] p-6 sm:p-7 space-y-6 shadow-xl">
            
            {/* ================= 1. COLORS & GRADIENT ================= */}
            {activeTab === "colors" && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">
                    Color Settings & Palettes
                  </h3>
                  <p className="text-xs text-slate-400">
                    Customize foreground, background, and smooth module gradients.
                  </p>
                </div>

                {/* Curated Color Palettes */}
                <div>
                  <span className="block text-xs font-semibold text-slate-300 mb-2.5">
                    Curated Designer Palettes:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {COLOR_PALETTES.map((pal) => (
                      <button
                        key={pal.name}
                        type="button"
                        onClick={() => {
                          setConfig((prev) => ({
                            ...prev,
                            foregroundColor: pal.fg,
                            backgroundColor: pal.bg,
                            gradient: pal.grad
                              ? { enabled: true, type: "linear", startColor: pal.fg, endColor: pal.grad, angle: 135 }
                              : { enabled: false, type: "linear", startColor: pal.fg, endColor: pal.fg },
                            eyeOuterColor: pal.fg,
                            eyeInnerColor: pal.grad || pal.fg,
                          }));
                        }}
                        className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.06] hover:border-purple-500/40 text-left transition-all"
                      >
                        <div className="flex items-center -space-x-1 shrink-0">
                          <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: pal.fg }} />
                          {pal.grad && (
                            <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: pal.grad }} />
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-slate-300 truncate">
                          {pal.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Color Pickers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
                    <label className="block text-xs font-semibold text-slate-300">
                      QR Foreground Color
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={config.foregroundColor}
                        onChange={(e) => setConfig((prev) => ({ ...prev, foregroundColor: e.target.value }))}
                        className="w-10 h-10 rounded-xl bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={config.foregroundColor}
                        onChange={(e) => setConfig((prev) => ({ ...prev, foregroundColor: e.target.value }))}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/[0.08] text-xs font-mono text-slate-200 uppercase"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
                    <label className="block text-xs font-semibold text-slate-300">
                      Background Color
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={config.backgroundColor}
                        onChange={(e) => setConfig((prev) => ({ ...prev, backgroundColor: e.target.value }))}
                        className="w-10 h-10 rounded-xl bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={config.backgroundColor}
                        onChange={(e) => setConfig((prev) => ({ ...prev, backgroundColor: e.target.value }))}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/[0.08] text-xs font-mono text-slate-200 uppercase"
                      />
                    </div>
                  </div>
                </div>

                {/* Gradient Controls */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-slate-200">Module Gradient</span>
                      <p className="text-[11px] text-slate-400">Smooth color blend across QR modules</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.gradient.enabled}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          gradient: { ...prev.gradient, enabled: e.target.checked },
                        }))
                      }
                      className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                    />
                  </div>

                  {config.gradient.enabled && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Start Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={config.gradient.startColor}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                gradient: { ...prev.gradient, startColor: e.target.value },
                              }))
                            }
                            className="w-8 h-8 rounded-lg cursor-pointer"
                          />
                          <span className="text-xs font-mono uppercase text-slate-300">
                            {config.gradient.startColor}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">End Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={config.gradient.endColor}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                gradient: { ...prev.gradient, endColor: e.target.value },
                              }))
                            }
                            className="w-8 h-8 rounded-lg cursor-pointer"
                          />
                          <span className="text-xs font-mono uppercase text-slate-300">
                            {config.gradient.endColor}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Gradient Type</label>
                        <select
                          value={config.gradient.type}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              gradient: { ...prev.gradient, type: e.target.value as any },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/[0.08] text-xs text-slate-200"
                        >
                          <option value="linear">Linear (Diagonal)</option>
                          <option value="radial">Radial (Centered)</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* Finder Eye Custom Colors */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-3">
                  <span className="text-xs font-semibold text-slate-200">
                    Corner Eye Specific Colors:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.eyeOuterColor || config.foregroundColor}
                        onChange={(e) => setConfig((prev) => ({ ...prev, eyeOuterColor: e.target.value }))}
                        className="w-8 h-8 rounded-lg cursor-pointer"
                      />
                      <span className="text-xs text-slate-300">Outer Eye Ring</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.eyeInnerColor || config.foregroundColor}
                        onChange={(e) => setConfig((prev) => ({ ...prev, eyeInnerColor: e.target.value }))}
                        className="w-8 h-8 rounded-lg cursor-pointer"
                      />
                      <span className="text-xs text-slate-300">Inner Eye Dot</span>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* ================= 2. DOT & EYE STYLE ================= */}
            {activeTab === "style" && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">
                    Module Dots & Corner Eyes
                  </h3>
                  <p className="text-xs text-slate-400">
                    Select custom QR module patterns and corner finder styles.
                  </p>
                </div>

                {/* Dot Pattern Selection */}
                <div>
                  <span className="block text-xs font-semibold text-slate-300 mb-3">
                    QR Dot Pattern:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: "square", label: "Square", desc: "Classic crisp" },
                      { id: "rounded", label: "Rounded", desc: "Soft curves" },
                      { id: "dots", label: "Dots", desc: "Circular matrix" },
                      { id: "extra-rounded", label: "Extra Rounded", desc: "Pill smooth" },
                      { id: "classy", label: "Classy", desc: "Diamond angle" },
                      { id: "classy-rounded", label: "Classy Rounded", desc: "Fluid modern" },
                    ].map((dot) => (
                      <button
                        key={dot.id}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, dotStyle: dot.id as QRDotStyle }))}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          config.dotStyle === dot.id
                            ? "bg-purple-600/20 border-purple-500 text-white shadow-lg shadow-purple-950/40"
                            : "bg-white/[0.02] border-white/[0.06] hover:border-purple-500/40 text-slate-300 hover:text-white"
                        }`}
                      >
                        <div className="text-xs font-bold">{dot.label}</div>
                        <div className="text-[10px] text-slate-400">{dot.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Eye Style Selection */}
                <div>
                  <span className="block text-xs font-semibold text-slate-300 mb-3">
                    Corner Eye / Finder Shape:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { id: "square", label: "Square" },
                      { id: "rounded", label: "Rounded" },
                      { id: "circle", label: "Circle" },
                      { id: "leaf", label: "Leaf Petal" },
                      { id: "shield", label: "Shield" },
                      { id: "diamond", label: "Diamond" },
                      { id: "flower", label: "Flower" },
                    ].map((eye) => (
                      <button
                        key={eye.id}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, eyeStyle: eye.id as QREyeStyle }))}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          config.eyeStyle === eye.id
                            ? "bg-purple-600/20 border-purple-500 text-white shadow-md"
                            : "bg-white/[0.02] border-white/[0.06] hover:border-purple-500/40 text-slate-300 hover:text-white"
                        }`}
                      >
                        <span className="text-xs font-bold block">{eye.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* ================= 3. FRAME & CTA ================= */}
            {activeTab === "frame" && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">
                    Frame & Call-to-Action Badges
                  </h3>
                  <p className="text-xs text-slate-400">
                    Add high-converting CTA badges and borders around the QR code.
                  </p>
                </div>

                {/* Frame Style Grid */}
                <div>
                  <span className="block text-xs font-semibold text-slate-300 mb-3">
                    Frame Design:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: "none", label: "None (Pure QR)" },
                      { id: "simple", label: "Simple Border" },
                      { id: "modern", label: "Modern Card" },
                      { id: "badge", label: "Pill Badge" },
                      { id: "scan-me", label: "Scan Me Banner" },
                      { id: "bold", label: "Bold Marquee" },
                      { id: "polaroid", label: "Polaroid Photo" },
                      { id: "ticket", label: "Event Ticket" },
                      { id: "speech-bubble", label: "Speech Bubble" },
                    ].map((frame) => (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, frameStyle: frame.id as QRFrameStyle }))}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          config.frameStyle === frame.id
                            ? "bg-purple-600/20 border-purple-500 text-white shadow-md"
                            : "bg-white/[0.02] border-white/[0.06] hover:border-purple-500/40 text-slate-300 hover:text-white"
                        }`}
                      >
                        <span className="text-xs font-bold">{frame.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Frame Text & Color Settings */}
                {config.frameStyle !== "none" && (
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Call-to-Action Text
                      </label>
                      <input
                        type="text"
                        value={config.frameText || ""}
                        onChange={(e) => setConfig((prev) => ({ ...prev, frameText: e.target.value }))}
                        placeholder="SCAN ME, VISIT MENU, CONNECT..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/[0.08] text-xs font-bold tracking-wide text-white uppercase outline-none focus:border-purple-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Frame / Badge Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={config.frameColor || config.foregroundColor}
                            onChange={(e) => setConfig((prev) => ({ ...prev, frameColor: e.target.value }))}
                            className="w-8 h-8 rounded-lg cursor-pointer"
                          />
                          <span className="text-xs font-mono uppercase text-slate-300">
                            {config.frameColor || config.foregroundColor}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Text Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={config.frameTextColor || "#FFFFFF"}
                            onChange={(e) => setConfig((prev) => ({ ...prev, frameTextColor: e.target.value }))}
                            className="w-8 h-8 rounded-lg cursor-pointer"
                          />
                          <span className="text-xs font-mono uppercase text-slate-300">
                            {config.frameTextColor || "#FFFFFF"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* ================= 4. LOGO & ICONS ================= */}
            {activeTab === "logo" && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">
                    Center Logo & Preset Icons
                  </h3>
                  <p className="text-xs text-slate-400">
                    Upload your own brand logo or pick a popular preset icon.
                  </p>
                </div>

                {/* Upload Section */}
                <div className="p-5 rounded-2xl bg-white/[0.02] border border-dashed border-white/[0.12] flex flex-col items-center justify-center text-center space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                    id="logo-file-input"
                  />
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <label
                      htmlFor="logo-file-input"
                      className="text-xs font-bold text-purple-400 hover:text-purple-300 cursor-pointer underline underline-offset-4"
                    >
                      Click to upload logo image
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      PNG, SVG, or JPG (Transparent background recommended)
                    </p>
                  </div>

                  {config.logoConfig?.url && (
                    <div className="flex items-center gap-3 pt-2">
                      <div className="w-10 h-10 rounded-xl bg-white p-1 shadow">
                        <img
                          src={config.logoConfig.url}
                          alt="Uploaded Logo"
                          className="w-full h-full object-contain rounded-lg"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove logo
                      </button>
                    </div>
                  )}
                </div>

                {/* Logo Size & Padding Sliders */}
                {config.logoConfig?.url && (
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
                        <span>Logo Size: {config.logoConfig.size || 22}%</span>
                        {(config.logoConfig.size || 22) > 28 && (
                          <span className="text-amber-400 font-semibold flex items-center gap-1 text-[10px]">
                            <AlertTriangle className="w-3 h-3" /> Large size may impact scan
                          </span>
                        )}
                      </div>
                      <input
                        type="range"
                        min="12"
                        max="32"
                        value={config.logoConfig.size || 22}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            logoConfig: {
                              ...prev.logoConfig!,
                              size: Number(e.target.value),
                            },
                          }))
                        }
                        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
                        <span>Logo Background Padding: {config.logoConfig.padding || 6}px</span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="14"
                        value={config.logoConfig.padding || 6}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            logoConfig: {
                              ...prev.logoConfig!,
                              padding: Number(e.target.value),
                            },
                          }))
                        }
                        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* ================= 5. TEXT & FONT ================= */}
            {activeTab === "text" && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">
                    Typography & Labels
                  </h3>
                  <p className="text-xs text-slate-400">
                    Customize typography options and frame text sizing.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Frame Banner Text
                    </label>
                    <input
                      type="text"
                      value={config.frameText || ""}
                      onChange={(e) => setConfig((prev) => ({ ...prev, frameText: e.target.value }))}
                      placeholder="e.g. SCAN ME, FOLLOW US, VISIT WEBSITE"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/[0.08] text-xs font-bold text-white uppercase"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Error Correction Level</label>
                      <select
                        value={config.errorCorrectionLevel}
                        onChange={(e) => setConfig((prev) => ({ ...prev, errorCorrectionLevel: e.target.value as any }))}
                        className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-slate-200"
                      >
                        <option value="L">L - Low (7% recovery)</option>
                        <option value="M">M - Medium (15% recovery)</option>
                        <option value="Q">Q - Quartile (25% recovery)</option>
                        <option value="H">H - High (30% recovery - Best for logos)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Quiet Zone Margin</label>
                      <select
                        value={config.margin}
                        onChange={(e) => setConfig((prev) => ({ ...prev, margin: Number(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.08] text-xs text-slate-200"
                      >
                        <option value={1}>1 Block (Compact)</option>
                        <option value={2}>2 Blocks (Standard Recommended)</option>
                        <option value={3}>3 Blocks (Spacious)</option>
                        <option value={4}>4 Blocks (Wide)</option>
                      </select>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* ================= 6. EFFECTS & BACKGROUND ================= */}
            {activeTab === "background" && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">
                    Effects, Margins & Background
                  </h3>
                  <p className="text-xs text-slate-400">
                    Transparent background exports and quiet zone padding.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-2">
                      Background Fill Type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "solid", label: "Solid Color" },
                        { id: "gradient", label: "Gradient Fill" },
                        { id: "transparent", label: "Transparent PNG" },
                      ].map((bg) => (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({
                              ...prev,
                              backgroundConfig: { ...prev.backgroundConfig, type: bg.id as any },
                            }))
                          }
                          className={`p-2.5 rounded-xl border text-xs font-semibold text-center transition-all ${
                            config.backgroundConfig.type === bg.id
                              ? "bg-purple-600/20 border-purple-500 text-white"
                              : "bg-white/[0.02] border-white/[0.06] text-slate-400 hover:text-white"
                          }`}
                        >
                          {bg.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>

      </div>

      {/* Simulated Scan Test Modal */}
      <ScanTestModal
        isOpen={isScanTestOpen}
        onClose={() => setIsScanTestOpen(false)}
        targetUrl={targetUrl}
        template={config}
        qrDataUrl={qrDataUrl}
      />

    </section>
  );
};

"use client";

import React, { useState, useRef } from "react";
import { 
  Link2, 
  Sparkles, 
  AlertCircle, 
  Clipboard, 
  X, 
  Layers, 
  ArrowRight,
  Sliders
} from "lucide-react";
import { validateAndNormalizeUrl } from "@/lib/utils";
import { QRTemplate } from "@/types/qr-template";
import { QR_TEMPLATES } from "@/lib/templates-data";
import { CustomizationStudio } from "./CustomizationStudio";
import { TemplateLibrary } from "./TemplateLibrary";

// Preset URLs for fast testing
const PRESET_URLS = [
  { label: "Google", url: "https://google.com" },
  { label: "GitHub", url: "https://github.com" },
  { label: "Instagram", url: "https://instagram.com" },
  { label: "ProductHunt", url: "https://producthunt.com" },
];

export const QRGenerator = () => {
  const [inputUrl, setInputUrl] = useState("https://qrcoder.io");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeUrl, setActiveUrl] = useState<string>("https://qrcoder.io");
  const [selectedTemplate, setSelectedTemplate] = useState<QRTemplate>(QR_TEMPLATES[0]);

  const inputRef = useRef<HTMLInputElement>(null);

  // Handle URL change & submission
  const handleApplyUrl = (urlToUse?: string) => {
    const raw = urlToUse !== undefined ? urlToUse : inputUrl;
    const { isValid, normalizedUrl, errorMessage: err } = validateAndNormalizeUrl(raw);

    if (!isValid) {
      setErrorMessage(err || "Please enter a valid URL such as https://example.com");
      return;
    }

    setErrorMessage(null);
    setActiveUrl(normalizedUrl);

    // Smooth scroll to studio
    const studio = document.getElementById("studio");
    if (studio) {
      studio.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleApplyUrl();
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputUrl(text);
        setErrorMessage(null);
        handleApplyUrl(text);
      }
    } catch (err) {
      console.error("Clipboard access error:", err);
    }
  };

  const handleClear = () => {
    setInputUrl("");
    setErrorMessage(null);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  // When a template is chosen from the template library
  const handleSelectTemplate = (tpl: QRTemplate) => {
    setSelectedTemplate(tpl);
  };

  const handleOpenTemplateLibrary = () => {
    const el = document.getElementById("templates");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Top URL Input Card */}
      <section id="generator" className="pt-6 pb-2 px-4 max-w-5xl mx-auto w-full">
        <div className="rounded-3xl p-1 bg-gradient-to-b from-white/[0.12] via-purple-500/10 to-transparent shadow-2xl">
          <div className="rounded-[22px] bg-[#0E1017]/95 backdrop-blur-xl p-6 sm:p-8 border border-white/[0.06]">
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="url-input"
                  className="block text-sm font-bold text-slate-200 uppercase tracking-wide"
                >
                  1. Enter Your Destination URL
                </label>
                <span className="text-xs text-purple-400 font-medium">
                  Instant Live Sync
                </span>
              </div>

              {/* Input Wrapper */}
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-purple-400 transition-colors">
                  <Link2 className="w-5 h-5" />
                </div>

                <input
                  ref={inputRef}
                  id="url-input"
                  type="text"
                  value={inputUrl}
                  onChange={(e) => {
                    setInputUrl(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                    // auto live sync if valid
                    const res = validateAndNormalizeUrl(e.target.value);
                    if (res.isValid) {
                      setActiveUrl(res.normalizedUrl);
                    }
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="https://example.com"
                  className={`w-full pl-12 pr-28 py-4 rounded-2xl bg-white/[0.04] border text-slate-100 placeholder-slate-500 text-base transition-all duration-200 outline-none focus:ring-2 ${
                    errorMessage
                      ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/20"
                      : "border-white/[0.1] focus:border-purple-500 focus:ring-purple-500/20 group-hover:border-white/[0.2]"
                  }`}
                />

                {/* Quick Clear or Paste */}
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-1.5">
                  {inputUrl ? (
                    <button
                      type="button"
                      onClick={handleClear}
                      className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/[0.08] transition-colors"
                      title="Clear input"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePaste}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] rounded-xl transition-colors"
                    >
                      <Clipboard className="w-3.5 h-3.5" />
                      <span>Paste</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div
                  className="flex items-center gap-1.5 text-xs font-medium text-red-400 animate-in fade-in duration-150"
                  role="alert"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Preset Examples */}
              <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-slate-400">Quick Try:</span>
                  {PRESET_URLS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setInputUrl(item.url);
                        handleApplyUrl(item.url);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] transition-all hover:border-purple-500/40 hover:text-white"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyUrl()}
                  className="flex items-center gap-1.5 text-xs font-bold text-purple-300 hover:text-purple-200 transition-colors"
                >
                  <span>Customize & Design</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Split Screen Customization Studio */}
      <CustomizationStudio
        targetUrl={activeUrl}
        activeTemplate={selectedTemplate}
        onChangeTemplate={handleSelectTemplate}
        onOpenTemplateLibrary={handleOpenTemplateLibrary}
      />

      {/* 100+ Template Library Section */}
      <TemplateLibrary
        onSelectTemplate={handleSelectTemplate}
        activeTemplateId={selectedTemplate.id}
        sampleUrl={activeUrl}
      />
    </div>
  );
};

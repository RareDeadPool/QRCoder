"use client";

import React from "react";
import { Sparkles, ShieldCheck, Zap, DownloadCloud } from "lucide-react";

export const Hero = () => {
  return (
    <section className="pt-12 pb-8 sm:pt-16 sm:pb-12 text-center px-4 max-w-4xl mx-auto">
      {/* Small Badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-6 shadow-sm shadow-purple-500/10 animate-fade-in">
        <Sparkles className="w-3.5 h-3.5 text-purple-400" />
        <span>Free QR Code Generator</span>
      </div>

      {/* Main Heading */}
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-5 leading-[1.12]">
        Turn any link into a{" "}
        <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-purple-300 bg-clip-text text-fill-transparent text-transparent">
          QR code.
        </span>
      </h1>

      {/* Supporting Text */}
      <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed mb-6">
        Generate, customize, and export stunning QR codes with <strong className="text-slate-200">100+ premade designer templates</strong>, custom dot styles, gradients, logos, and real-time scannability verification.
      </p>

      {/* Hero Quick Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
        <button
          onClick={() => {
            const el = document.getElementById("generator");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }}
          className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white glow-button"
        >
          Create Custom QR Code
        </button>
        <button
          onClick={() => {
            const el = document.getElementById("templates");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }}
          className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] transition-all"
        >
          Browse 100+ Templates ✨
        </button>
      </div>

      {/* Value Badges / Trust markers */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-medium text-slate-400">
        <div className="flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-purple-400" />
          <span>100+ Designer Templates</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-slate-700 hidden sm:block" />
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Optical Scan Test Verified</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-slate-700 hidden sm:block" />
        <div className="flex items-center gap-1.5">
          <DownloadCloud className="w-4 h-4 text-blue-400" />
          <span>PNG, SVG & 4K Ultra HD</span>
        </div>
      </div>
    </section>
  );
};

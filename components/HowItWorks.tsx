"use client";

import React from "react";
import { Link, QrCode, DownloadCloud, ArrowRight } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Paste your link",
    description: "Enter any valid URL or web link into the input field above. Fast paste with one click.",
    icon: Link,
    accent: "text-purple-400 border-purple-500/20 bg-purple-500/10",
  },
  {
    step: "02",
    title: "Generate",
    description: "QRCoder instantly creates your high-res QR code right in your browser with zero latency.",
    icon: QrCode,
    accent: "text-indigo-400 border-indigo-500/20 bg-indigo-500/10",
  },
  {
    step: "03",
    title: "Download",
    description: "Download your crisp PNG or SVG vector code and use it on print materials, posters, or digital displays.",
    icon: DownloadCloud,
    accent: "text-cyan-400 border-cyan-500/20 bg-cyan-500/10",
  },
];

export const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-16 sm:py-24 px-4 max-w-6xl mx-auto border-t border-white/[0.06]">
      <div className="text-center max-w-2xl mx-auto mb-14">
        <span className="text-xs font-semibold text-purple-400 uppercase tracking-widest bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
          How It Works
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 mb-4 tracking-tight">
          Three simple steps to your QR code
        </h2>
        <p className="text-slate-400 text-sm sm:text-base">
          No complicated setup or registration. Start generating in under three seconds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
        {STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="glass-panel-interactive rounded-2xl p-7 relative border border-white/[0.08] flex flex-col justify-between"
            >
              {/* Step indicator tag */}
              <div className="flex items-center justify-between mb-6">
                <span className="font-mono text-2xl font-black text-white/20 tracking-wider">
                  {item.step}
                </span>
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${item.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Progress arrow indicator on tablet+ */}
              {idx < 2 && (
                <div className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 z-20 text-white/20">
                  <ArrowRight className="w-6 h-6" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

"use client";

import React from "react";
import { Zap, Infinity as InfinityIcon, Download, ShieldCheck } from "lucide-react";

const FEATURES = [
  {
    icon: Zap,
    title: "Instant Generation",
    description: "Generate QR codes instantly without waiting for a server. Zero latency, instant canvas rendering.",
    color: "from-amber-500/20 to-orange-500/10 text-amber-400",
    border: "group-hover:border-amber-500/30",
  },
  {
    icon: InfinityIcon,
    title: "Completely Free",
    description: "Create unlimited QR codes without subscriptions, credit cards, or pesky signup requirements.",
    color: "from-purple-500/20 to-indigo-500/10 text-purple-400",
    border: "group-hover:border-purple-500/30",
  },
  {
    icon: Download,
    title: "Download Anywhere",
    description: "Download your QR code as a high-quality PNG or vector SVG ready for websites, packaging, and print.",
    color: "from-blue-500/20 to-cyan-500/10 text-blue-400",
    border: "group-hover:border-blue-500/30",
  },
  {
    icon: ShieldCheck,
    title: "Privacy Friendly",
    description: "Your URL is processed directly in your browser. We never log your data, track your links, or store your queries.",
    color: "from-emerald-500/20 to-teal-500/10 text-emerald-400",
    border: "group-hover:border-emerald-500/30",
  },
];

export const Features = () => {
  return (
    <section id="features" className="py-16 sm:py-24 px-4 max-w-6xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
        <span className="text-xs font-semibold text-purple-400 uppercase tracking-widest bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
          Features
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 mb-4 tracking-tight">
          Everything you need to create QR codes.
        </h2>
        <p className="text-slate-400 text-sm sm:text-base">
          Built for developers, creators, marketers, and businesses seeking fast, uncompromised QR code generation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {FEATURES.map((feature, idx) => {
          const Icon = feature.icon;
          return (
            <div
              key={idx}
              className={`group glass-panel-interactive rounded-2xl p-6 relative overflow-hidden transition-all duration-300 ${feature.border}`}
            >
              {/* Subtle gradient blob on hover */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-colors pointer-events-none" />

              {/* Icon Container */}
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} border border-white/[0.08] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform duration-200`}>
                <Icon className="w-6 h-6" />
              </div>

              {/* Title & Description */}
              <h3 className="text-lg font-semibold text-white mb-2 tracking-tight group-hover:text-purple-300 transition-colors">
                {feature.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

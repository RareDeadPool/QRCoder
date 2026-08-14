"use client";

import React from "react";
import { QrCode, Heart, Github, Twitter } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="w-full border-t border-white/[0.08] bg-[#07080C] mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-white/[0.06]">
          {/* Logo & Tagline */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-500 p-[1px]">
                <div className="w-full h-full bg-[#0E1017] rounded-[7px] flex items-center justify-center">
                  <QrCode className="w-4 h-4 text-purple-400" />
                </div>
              </div>
              <span className="text-base font-bold text-white tracking-tight">
                QR<span className="text-purple-400">Coder</span>
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Simple. Fast. Free QR codes.
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-xs text-slate-400 font-medium">
            <a
              href="#privacy"
              onClick={(e) => { e.preventDefault(); alert("QRCoder runs 100% locally on your device. We do not store, track, or share any of your inputs."); }}
              className="hover:text-purple-400 transition-colors"
            >
              Privacy
            </a>
            <a
              href="#terms"
              onClick={(e) => { e.preventDefault(); alert("QRCoder is free for both personal and commercial use."); }}
              className="hover:text-purple-400 transition-colors"
            >
              Terms
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-purple-400 transition-colors flex items-center gap-1"
            >
              <Github className="w-3.5 h-3.5" />
              GitHub
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-3">
          <p>© 2026 QRCoder. All rights reserved.</p>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Built with precision for the modern web</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

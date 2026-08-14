"use client";

import React, { useState } from "react";
import { QrCode, Sparkles, Github, Menu, X, ArrowUpRight } from "lucide-react";

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-[#08090E]/80 backdrop-blur-md transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <a
          href="#"
          className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-lg p-1"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-purple-400 p-[1px] shadow-lg shadow-purple-600/20 group-hover:shadow-purple-600/40 transition-shadow">
            <div className="w-full h-full bg-[#0E1017] rounded-[11px] flex items-center justify-center">
              <QrCode className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform duration-200" />
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-bold tracking-tight text-white font-sans">
              QR<span className="text-purple-400">Coder</span>
            </span>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20">
              v1.0
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <button
            onClick={() => scrollToSection("generator")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Generator
          </button>
          <button
            onClick={() => scrollToSection("studio")}
            className="hover:text-purple-300 transition-colors cursor-pointer"
          >
            Studio
          </button>
          <button
            onClick={() => scrollToSection("templates")}
            className="hover:text-purple-300 transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>Templates</span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
              100+
            </span>
          </button>
          <button
            onClick={() => scrollToSection("features")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Features
          </button>
          <button
            onClick={() => scrollToSection("how-it-works")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            How It Works
          </button>
          <button
            onClick={() => scrollToSection("faq")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            FAQ
          </button>
        </nav>

        {/* Right CTA */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-lg transition-all"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub</span>
            <ArrowUpRight className="w-3 h-3 opacity-60" />
          </a>
          <button
            onClick={() => scrollToSection("generator")}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-purple-600 hover:bg-purple-500 rounded-lg shadow-sm shadow-purple-600/30 transition-all hover:scale-[1.02]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create QR</span>
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-slate-400 hover:text-white focus:outline-none"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-white/[0.08] bg-[#0E1017]/95 backdrop-blur-xl px-4 py-4 space-y-3 animate-in fade-in slide-in-from-top-4 duration-200">
          <button
            onClick={() => scrollToSection("generator")}
            className="block w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-purple-400"
          >
            Generator
          </button>
          <button
            onClick={() => scrollToSection("studio")}
            className="block w-full text-left py-2 text-sm font-medium text-purple-400 hover:text-purple-300"
          >
            Design Studio
          </button>
          <button
            onClick={() => scrollToSection("templates")}
            className="block w-full text-left py-2 text-sm font-medium text-purple-400 hover:text-purple-300"
          >
            100+ QR Templates
          </button>
          <button
            onClick={() => scrollToSection("features")}
            className="block w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-purple-400"
          >
            Features
          </button>
          <button
            onClick={() => scrollToSection("how-it-works")}
            className="block w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-purple-400"
          >
            How It Works
          </button>
          <button
            onClick={() => scrollToSection("faq")}
            className="block w-full text-left py-2 text-sm font-medium text-slate-200 hover:text-purple-400"
          >
            FAQ
          </button>
          <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
            >
              <Github className="w-4 h-4" /> GitHub Repo
            </a>
            <button
              onClick={() => scrollToSection("generator")}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 rounded-lg"
            >
              Create QR Code
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

"use client";

import React from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { QRGenerator } from "@/components/QRGenerator";
import { Features } from "@/components/Features";
import { HowItWorks } from "@/components/HowItWorks";
import { FAQ } from "@/components/FAQ";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Sticky Header Navigation */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="flex-1 flex flex-col items-center w-full">
        <Hero />
        <QRGenerator />
        <Features />
        <HowItWorks />
        <FAQ />
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}

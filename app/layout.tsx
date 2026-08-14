import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QRCoder — Free Instant QR Code Generator",
  description: "Turn any link into a crisp, high-resolution QR code instantly. Free client-side QR generator with no signup, no tracking, and high-speed PNG/SVG downloads.",
  keywords: ["QR code generator", "free QR code", "URL to QR", "instant QR code", "client side QR", "developer tools"],
  authors: [{ name: "QRCoder" }],
  openGraph: {
    title: "QRCoder — Turn Any Link Into A QR Code",
    description: "Generate high-quality QR codes in your browser instantly. Free, private, and customizable.",
    type: "website",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#08090E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="bg-[#08090E] text-slate-100 antialiased selection:bg-purple-600 selection:text-white min-h-screen flex flex-col justify-between relative overflow-x-hidden">
        {/* Subtle Ambient Background Gradients */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-purple-600/15 rounded-full blur-[120px] animate-pulse-glow" />
          <div className="absolute top-[600px] -right-40 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px]" />
          <div className="absolute bottom-10 -left-40 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[140px]" />
          <div className="absolute inset-0 bg-grid-pattern opacity-50" />
        </div>

        {/* Main Content Area */}
        <div className="relative z-10 flex flex-col flex-1">
          {children}
        </div>
      </body>
    </html>
  );
}

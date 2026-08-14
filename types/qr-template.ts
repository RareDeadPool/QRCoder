export type QRCategory =
  | "All"
  | "Minimal"
  | "Modern"
  | "Business"
  | "Professional"
  | "Restaurant"
  | "Events"
  | "Wedding"
  | "Social Media"
  | "Marketing"
  | "E-commerce"
  | "Portfolio"
  | "Creative"
  | "Neon"
  | "Luxury"
  | "Dark"
  | "Gradient"
  | "Nature"
  | "Technology"
  | "Gaming"
  | "Travel";

export type QRDotStyle =
  | "square"
  | "rounded"
  | "dots"
  | "extra-rounded"
  | "classy"
  | "classy-rounded";

export type QREyeStyle =
  | "square"
  | "rounded"
  | "circle"
  | "leaf"
  | "shield"
  | "diamond"
  | "flower";

export type QRFrameStyle =
  | "none"
  | "simple"
  | "rounded"
  | "bold"
  | "modern"
  | "badge"
  | "scan-me"
  | "phone"
  | "polaroid"
  | "ticket"
  | "speech-bubble"
  | "ribbon";

export interface QRGradientConfig {
  enabled: boolean;
  type: "linear" | "radial";
  startColor: string;
  endColor: string;
  angle?: number; // degrees, e.g. 135
}

export interface QRLogoConfig {
  url?: string;
  presetIcon?: string; // e.g. 'wifi', 'instagram', 'github', 'globe', etc.
  size: number; // percentage (10 to 35)
  padding: number; // in pixels
  bgColor: string;
  borderRadius: number; // in px or percentage
  borderWidth?: number;
  borderColor?: string;
}

export interface QRTextConfig {
  topText?: string;
  bottomText?: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: "400" | "500" | "600" | "700" | "800" | "900";
  color: string;
  letterSpacing?: number;
}

export interface QRBackgroundConfig {
  type: "solid" | "gradient" | "transparent";
  color: string;
  gradientStart?: string;
  gradientEnd?: string;
  gradientAngle?: number;
  borderRadius?: number;
  shadow?: "none" | "subtle" | "medium" | "glow" | "colored";
}

export interface QRTemplate {
  id: string;
  name: string;
  category: QRCategory;
  description: string;
  tags: string[];
  isPopular?: boolean;
  isNew?: boolean;

  // Visual Properties
  foregroundColor: string;
  backgroundColor: string;
  gradient: QRGradientConfig;
  dotStyle: QRDotStyle;
  eyeStyle: QREyeStyle;
  eyeOuterColor?: string;
  eyeInnerColor?: string;

  // Frame & CTA
  frameStyle: QRFrameStyle;
  frameText?: string;
  frameColor?: string;
  frameTextColor?: string;

  // Text & Typography
  textConfig?: QRTextConfig;

  // Logo Settings
  logoConfig?: QRLogoConfig;

  // Background & Padding
  backgroundConfig: QRBackgroundConfig;
  margin: number; // quiet zone in module blocks (1 to 4)
  errorCorrectionLevel: "L" | "M" | "Q" | "H";
}

export interface ScannabilityResult {
  score: number; // 0 to 100
  contrastRatio: number;
  isHighReliability: boolean;
  warnings: string[];
  tips: string[];
}

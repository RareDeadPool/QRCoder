import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Validates whether the given string is a valid URL or web address.
 * Automatically handles missing protocol (e.g. example.com -> https://example.com)
 */
export function validateAndNormalizeUrl(rawUrl: string): {
  isValid: boolean;
  normalizedUrl: string;
  errorMessage?: string;
} {
  const trimmed = rawUrl.trim();

  if (!trimmed) {
    return {
      isValid: false,
      normalizedUrl: "",
      errorMessage: "Please enter a URL.",
    };
  }

  // Check if string contains spaces or invalid characters
  if (/\s/.test(trimmed)) {
    return {
      isValid: false,
      normalizedUrl: "",
      errorMessage: "URLs cannot contain spaces. Please check your link.",
    };
  }

  let testUrl = trimmed;
  // If no protocol is specified, prepend https:// for validation and usage
  if (!/^https?:\/\//i.test(testUrl)) {
    testUrl = `https://${testUrl}`;
  }

  try {
    const parsed = new URL(testUrl);

    // Basic domain validation (must contain a dot in the hostname, or be localhost)
    const hostname = parsed.hostname;
    const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";
    const hasValidDomain = hostname.includes(".") && hostname.split(".").every((part) => part.length > 0);

    if (!isLocalhost && !hasValidDomain) {
      return {
        isValid: false,
        normalizedUrl: "",
        errorMessage: "Please enter a valid URL such as https://example.com",
      };
    }

    // Minimum TLD length check
    if (!isLocalhost) {
      const parts = hostname.split(".");
      const tld = parts[parts.length - 1];
      if (tld.length < 2) {
        return {
          isValid: false,
          normalizedUrl: "",
          errorMessage: "Please enter a valid URL with a valid domain extension (e.g. .com, .org, .io)",
        };
      }
    }

    return {
      isValid: true,
      normalizedUrl: testUrl,
    };
  } catch {
    return {
      isValid: false,
      normalizedUrl: "",
      errorMessage: "Please enter a valid URL such as https://example.com",
    };
  }
}

/**
 * Formats a long URL into a human-readable truncated string
 */
export function truncateUrl(url: string, maxLength: number = 42): string {
  if (!url) return "";
  const displayUrl = url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
  if (displayUrl.length <= maxLength) return displayUrl;
  return displayUrl.slice(0, maxLength - 3) + "...";
}

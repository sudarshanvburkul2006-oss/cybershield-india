import { api } from "encore.dev/api";

interface AnalyzeUrlRequest {
  url: string;
}

interface UrlDetails {
  domain: string;
  isHttps: boolean;
  hasIpAddress: boolean;
  isShortenedUrl: boolean;
  suspiciousTld: boolean;
  hasMisspelling: boolean;
}

interface AnalyzeUrlResponse {
  riskScore: number;
  riskLevel: string;
  indicators: string[];
  explanation: string;
  recommendation: string;
  urlDetails: UrlDetails;
}

const SHORTENED_SERVICES = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "tiny.cc", "is.gd", "buff.ly"];
const SUSPICIOUS_TLDS = [".xyz", ".tk", ".ml", ".ga", ".cf", ".gq", ".top", ".click", ".work", ".link"];
const LEGITIMATE_BRANDS = ["sbi", "hdfc", "icici", "axis", "kotak", "paytm", "google", "amazon", "flipkart", "irctc", "uidai", "npci", "rbi", "sebi", "incometax", "passport", "digilocker"];

function detectMisspelling(domain: string): boolean {
  for (const brand of LEGITIMATE_BRANDS) {
    if (domain.includes(brand)) return false;
    for (let i = 0; i < brand.length; i++) {
      const typo = brand.substring(0, i) + brand.substring(i + 1);
      if (typo.length >= 3 && domain.includes(typo) && !domain.includes(brand)) return true;
    }
    const substitutions: Record<string, string> = { a: "@", o: "0", i: "1", e: "3", s: "5" };
    let obfuscated = brand;
    for (const [char, sub] of Object.entries(substitutions)) {
      obfuscated = obfuscated.replace(new RegExp(char, "g"), sub);
    }
    if (domain.includes(obfuscated)) return true;
  }
  return false;
}

function getRiskLevel(score: number): string {
  if (score >= 80) return "Critical Risk";
  if (score >= 60) return "High Risk";
  if (score >= 30) return "Suspicious";
  return "Low Apparent Risk";
}

// Analyzes a URL for phishing and scam signals.
export const analyzeUrl = api<AnalyzeUrlRequest, AnalyzeUrlResponse>(
  { expose: true, method: "POST", path: "/detection/url" },
  async ({ url }) => {
    let riskScore = 0;
    const indicators: string[] = [];
    const explanationParts: string[] = [];

    let parsedDomain = "";
    let isHttps = false;
    let hasIpAddress = false;
    let isShortenedUrl = false;
    let suspiciousTld = false;
    let hasMisspelling = false;

    try {
      const normalizedUrl = url.startsWith("http") ? url : `http://${url}`;
      const urlObj = new URL(normalizedUrl);
      parsedDomain = urlObj.hostname;
      isHttps = urlObj.protocol === "https:";

      if (!isHttps) {
        riskScore += 15;
        indicators.push("Not using HTTPS (insecure connection)");
        explanationParts.push("Insecure Protocol");
      }

      hasIpAddress = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(parsedDomain);
      if (hasIpAddress) {
        riskScore += 25;
        indicators.push(`IP address used instead of domain: ${parsedDomain}`);
        explanationParts.push("IP Address URL");
      }

      isShortenedUrl = SHORTENED_SERVICES.some(s => parsedDomain.includes(s));
      if (isShortenedUrl) {
        riskScore += 20;
        indicators.push(`URL shortening service detected: ${parsedDomain}`);
        explanationParts.push("Shortened URL");
      }

      suspiciousTld = SUSPICIOUS_TLDS.some(tld => parsedDomain.endsWith(tld));
      if (suspiciousTld) {
        riskScore += 15;
        const tld = SUSPICIOUS_TLDS.find(t => parsedDomain.endsWith(t)) ?? "";
        indicators.push(`Suspicious TLD: ${tld}`);
        explanationParts.push("Suspicious Domain Extension");
      }

      hasMisspelling = detectMisspelling(parsedDomain);
      if (hasMisspelling) {
        riskScore += 25;
        indicators.push(`Possible brand misspelling in domain: ${parsedDomain}`);
        explanationParts.push("Brand Impersonation");
      }

      const subdomainParts = parsedDomain.split(".");
      if (subdomainParts.length > 4) {
        riskScore += 10;
        indicators.push("Excessive number of subdomains");
        explanationParts.push("Suspicious Structure");
      }

      const suspiciousPathKeywords = ["verify", "login", "secure", "update", "confirm", "account", "banking", "otp"];
      for (const kw of suspiciousPathKeywords) {
        if (urlObj.pathname.toLowerCase().includes(kw)) {
          riskScore += 8;
          indicators.push(`Suspicious path keyword: "${kw}"`);
        }
      }

      if (/\d{4,}/.test(parsedDomain)) {
        riskScore += 10;
        indicators.push("Domain contains suspicious number sequence");
        explanationParts.push("Suspicious Domain Pattern");
      }
    } catch {
      riskScore += 20;
      indicators.push("URL could not be parsed — malformed or suspicious");
    }

    riskScore = Math.min(100, riskScore);
    const riskLevel = getRiskLevel(riskScore);
    const explanation = explanationParts.length > 0
      ? `URL analysis found ${explanationParts.length} concern(s): ${explanationParts.join(", ")}.`
      : "No major phishing indicators found in this URL.";

    const recommendation = riskScore >= 80
      ? "⛔ CRITICAL: Do NOT visit this URL. This shows strong signs of phishing. Report to cybercrime.gov.in."
      : riskScore >= 60
        ? "🚨 HIGH RISK: Avoid this URL. Verify through official channels only."
        : riskScore >= 30
          ? "⚠️ SUSPICIOUS: Be cautious. Only proceed if you're certain about the source."
          : "✅ This URL appears relatively safe, but always verify before entering credentials.";

    return {
      riskScore,
      riskLevel,
      indicators,
      explanation,
      recommendation,
      urlDetails: { domain: parsedDomain, isHttps, hasIpAddress, isShortenedUrl, suspiciousTld, hasMisspelling },
    };
  }
);

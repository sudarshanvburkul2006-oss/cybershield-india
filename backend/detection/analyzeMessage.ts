import { api } from "encore.dev/api";
import { db } from "../db";

interface AnalyzeMessageRequest {
  text: string;
  userId?: string;
}

interface AnalyzeMessageResponse {
  riskScore: number;
  riskLevel: string;
  indicators: string[];
  explanation: string;
  recommendation: string;
  detectedPatterns: string[];
}

const CRITICAL_KEYWORDS: { term: string; weight: number; category: string }[] = [
  { term: "kyc", weight: 15, category: "Identity Fraud" },
  { term: "aadhar", weight: 15, category: "Identity Fraud" },
  { term: "pan card", weight: 15, category: "Identity Fraud" },
  { term: "verify account", weight: 15, category: "Account Fraud" },
  { term: "account blocked", weight: 15, category: "Account Fraud" },
  { term: "account suspended", weight: 15, category: "Account Fraud" },
  { term: "share your otp", weight: 25, category: "OTP Theft" },
  { term: "enter otp", weight: 20, category: "OTP Theft" },
  { term: "otp", weight: 12, category: "OTP Theft" },
  { term: "share your pin", weight: 25, category: "PIN Theft" },
  { term: "cvv", weight: 20, category: "Card Fraud" },
  { term: "digital arrest", weight: 20, category: "Impersonation Scam" },
  { term: "cyber police", weight: 18, category: "Impersonation Scam" },
  { term: "cbi officer", weight: 20, category: "Impersonation Scam" },
  { term: "ed officer", weight: 20, category: "Impersonation Scam" },
  { term: "income tax officer", weight: 18, category: "Impersonation Scam" },
  { term: "you have won", weight: 18, category: "Lottery Scam" },
  { term: "won prize", weight: 18, category: "Lottery Scam" },
  { term: "lottery", weight: 15, category: "Lottery Scam" },
  { term: "congratulations you have", weight: 15, category: "Lottery Scam" },
  { term: "within 24 hours", weight: 12, category: "Urgency Tactic" },
  { term: "immediately", weight: 10, category: "Urgency Tactic" },
  { term: "urgent", weight: 10, category: "Urgency Tactic" },
  { term: "action required", weight: 10, category: "Urgency Tactic" },
  { term: "last chance", weight: 10, category: "Urgency Tactic" },
  { term: "click here", weight: 12, category: "Phishing" },
  { term: "download app", weight: 15, category: "Malware" },
  { term: "install apk", weight: 20, category: "Malware" },
  { term: "download apk", weight: 20, category: "Malware" },
  { term: "free money", weight: 15, category: "Financial Fraud" },
  { term: "cashback offer", weight: 10, category: "Financial Fraud" },
  { term: "guaranteed returns", weight: 20, category: "Investment Fraud" },
  { term: "double your money", weight: 20, category: "Investment Fraud" },
  { term: "loan approved", weight: 15, category: "Loan Fraud" },
  { term: "pre-approved loan", weight: 15, category: "Loan Fraud" },
  { term: "provide your", weight: 18, category: "Data Theft" },
  { term: "share your", weight: 18, category: "Data Theft" },
  { term: "send your", weight: 18, category: "Data Theft" },
  { term: "customer care number", weight: 15, category: "Fake Support" },
  { term: "helpline number", weight: 12, category: "Fake Support" },
  { term: "toll free", weight: 10, category: "Fake Support" },
  { term: "refund", weight: 10, category: "Refund Scam" },
  { term: "investment opportunity", weight: 15, category: "Investment Fraud" },
  { term: "upi", weight: 8, category: "UPI Fraud" },
];

const SUSPICIOUS_URL_PATTERNS = [
  { pattern: /bit\.ly/i, weight: 20 },
  { pattern: /tinyurl\.com/i, weight: 20 },
  { pattern: /t\.co/i, weight: 15 },
  { pattern: /goo\.gl/i, weight: 15 },
  { pattern: /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/i, weight: 25 },
  { pattern: /\.xyz($|\/)/i, weight: 15 },
  { pattern: /\.tk($|\/)/i, weight: 15 },
  { pattern: /\.ml($|\/)/i, weight: 15 },
  { pattern: /\.ga($|\/)/i, weight: 15 },
  { pattern: /\.cf($|\/)/i, weight: 12 },
];

function extractIndicators(text: string): { phones: string[]; upis: string[]; urls: string[]; amounts: string[] } {
  const phones = [...new Set((text.match(/(?:\+91|0)?[6-9]\d{9}/g) || []))];
  const upis = [...new Set((text.match(/[\w.\-]+@(?:okaxis|oksbi|okicici|okhdfcbank|ybl|ibl|axl|paytm|apl|waicici|waxis|wahdfcbank|oksbi|upi)/gi) || []))];
  const urls = [...new Set((text.match(/https?:\/\/[^\s]+|www\.[^\s]+/gi) || []))];
  const amounts = [...new Set((text.match(/(?:rs\.?|inr|₹)\s*[\d,]+(?:\.\d+)?/gi) || []))];
  return { phones, upis, urls, amounts };
}

function getRiskLevel(score: number): string {
  if (score >= 80) return "Critical Risk";
  if (score >= 60) return "High Risk";
  if (score >= 30) return "Suspicious";
  return "Low Apparent Risk";
}

function getRecommendation(score: number): string {
  if (score >= 80) return "⛔ CRITICAL: This message is almost certainly a scam. Do NOT respond, click links, or share any information. Report immediately at cybercrime.gov.in and call 1930.";
  if (score >= 60) return "🚨 HIGH RISK: This message shows strong scam indicators. Exercise extreme caution. Do not share personal or financial information. Consider reporting to cybercrime.gov.in.";
  if (score >= 30) return "⚠️ SUSPICIOUS: This message contains suspicious elements. Verify the sender through official channels before taking any action. Do not click links or share OTP/PIN.";
  return "✅ LOW RISK: This message appears relatively safe, but always exercise caution. Never share OTP, PIN, or personal details with anyone.";
}

// Analyzes a text message for scam patterns using rule-based detection.
export const analyzeMessage = api<AnalyzeMessageRequest, AnalyzeMessageResponse>(
  { expose: true, method: "POST", path: "/detection/message" },
  async ({ text, userId }) => {
    const lowerText = text.toLowerCase();
    let riskScore = 0;
    const detectedPatterns: string[] = [];
    const indicators: string[] = [];
    const explanationParts: string[] = [];

    for (const kw of CRITICAL_KEYWORDS) {
      if (lowerText.includes(kw.term)) {
        riskScore += kw.weight;
        detectedPatterns.push(`${kw.category}: "${kw.term}"`);
        if (!explanationParts.includes(kw.category)) {
          explanationParts.push(kw.category);
        }
      }
    }

    for (const urlPattern of SUSPICIOUS_URL_PATTERNS) {
      if (urlPattern.pattern.test(text)) {
        riskScore += urlPattern.weight;
        detectedPatterns.push(`Suspicious URL pattern detected`);
        indicators.push("Suspicious URL");
      }
    }

    const extracted = extractIndicators(text);
    extracted.phones.forEach(p => indicators.push(`Phone: ${p}`));
    extracted.upis.forEach(u => indicators.push(`UPI: ${u}`));
    extracted.urls.forEach(u => indicators.push(`URL: ${u}`));
    extracted.amounts.forEach(a => indicators.push(`Amount: ${a}`));

    riskScore = Math.min(100, riskScore);
    const riskLevel = getRiskLevel(riskScore);
    const explanation = explanationParts.length > 0
      ? `Detected ${explanationParts.length} threat categor${explanationParts.length > 1 ? 'ies' : 'y'}: ${explanationParts.join(", ")}.`
      : "No major scam patterns detected in this message.";

    try {
      await db.exec`
        INSERT INTO detection_history (user_id, detection_type, input_text, risk_score, risk_level, indicators_found, explanation)
        VALUES (${userId ?? null}, 'message', ${text.substring(0, 500)}, ${riskScore}, ${riskLevel}, ${JSON.stringify(indicators)}, ${explanation})
      `;
    } catch {}

    return {
      riskScore,
      riskLevel,
      indicators,
      explanation,
      recommendation: getRecommendation(riskScore),
      detectedPatterns,
    };
  }
);

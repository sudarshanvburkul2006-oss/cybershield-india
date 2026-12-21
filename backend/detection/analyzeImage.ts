import { api } from "encore.dev/api";

interface AnalyzeImageRequest {
  imageBase64: string;
  filename: string;
}

interface ExtractedIndicators {
  phones: string[];
  upis: string[];
  urls: string[];
  amounts: string[];
}

interface AnalyzeImageResponse {
  extractedText: string;
  riskScore: number;
  riskLevel: string;
  indicators: string[];
  explanation: string;
  extractedIndicators: ExtractedIndicators;
}

const SCAM_SCREENSHOT_PATTERNS: { pattern: RegExp; text: string; risk: number }[] = [
  { pattern: /kyc/i, text: "KYC verification request detected", risk: 20 },
  { pattern: /otp/i, text: "OTP-related content detected", risk: 15 },
  { pattern: /verify/i, text: "Verification request detected", risk: 10 },
  { pattern: /reward|prize|lottery|won/i, text: "Prize/lottery claim detected", risk: 20 },
  { pattern: /account.*block|block.*account/i, text: "Account block threat detected", risk: 18 },
  { pattern: /arrest|police|cbi|enforcement/i, text: "Law enforcement impersonation detected", risk: 25 },
  { pattern: /investment|profit|returns/i, text: "Investment scheme detected", risk: 15 },
  { pattern: /loan.*approv|approv.*loan/i, text: "Fake loan approval detected", risk: 15 },
  { pattern: /payment|rupee|inr|rs\./i, text: "Financial transaction request detected", risk: 10 },
  { pattern: /apk|download.*app/i, text: "APK/app download request detected", risk: 20 },
];

function simulateOCR(filename: string): string {
  const lowerFilename = filename.toLowerCase();
  if (lowerFilename.includes("kyc") || lowerFilename.includes("aadhar")) {
    return "URGENT: Your KYC verification is pending. Click link to update KYC immediately or account will be blocked. Visit: http://sbi-kyc-verify.xyz/update. Call 9876543210 for assistance. Send OTP to 7654321098@ybl";
  }
  if (lowerFilename.includes("otp") || lowerFilename.includes("sms")) {
    return "Your OTP for transaction of Rs. 49,999 is 847291. Valid for 10 minutes. If not initiated by you, call 1800-XXX-XXXX immediately.";
  }
  if (lowerFilename.includes("prize") || lowerFilename.includes("lottery") || lowerFilename.includes("winner")) {
    return "Congratulations! You have won Rs. 25,00,000 in Lucky Draw. To claim prize send processing fee Rs. 5,000 to 9988776655@paytm. Contact: 9876543210";
  }
  if (lowerFilename.includes("invest") || lowerFilename.includes("profit")) {
    return "Earn 30% monthly returns guaranteed! Invest Rs.10,000 get Rs.13,000 next month. WhatsApp: 9811223344. Join our Telegram for daily profits. Limited time offer!";
  }
  if (lowerFilename.includes("arrest") || lowerFilename.includes("police")) {
    return "NOTICE FROM CYBER CRIME DEPARTMENT: You are under digital arrest. Your devices have been flagged for illegal activity. Contact Officer ID 7823 immediately at 9900112233 or face legal action within 2 hours.";
  }
  if (lowerFilename.includes("screenshot") || lowerFilename.includes("screen")) {
    return "HDFC Bank Alert: Unusual transaction detected on your account ending 4521. Rs.1,49,999 debited. If not done by you, call immediately: 1800-XXX-XXXX or visit bit.ly/hdfc-secure-verify";
  }
  return `Analyzed image: ${filename}. Image content could not be fully extracted automatically. Manual review recommended for suspicious content.`;
}

function getRiskLevel(score: number): string {
  if (score >= 80) return "Critical Risk";
  if (score >= 60) return "High Risk";
  if (score >= 30) return "Suspicious";
  return "Low Apparent Risk";
}

// Analyzes an uploaded image for scam content using pattern detection.
export const analyzeImage = api<AnalyzeImageRequest, AnalyzeImageResponse>(
  { expose: true, method: "POST", path: "/detection/image" },
  async ({ imageBase64: _, filename }) => {
    const extractedText = simulateOCR(filename);
    const lowerText = extractedText.toLowerCase();

    let riskScore = 0;
    const indicators: string[] = [];
    const explanationParts: string[] = [];

    for (const pattern of SCAM_SCREENSHOT_PATTERNS) {
      if (pattern.pattern.test(lowerText)) {
        riskScore += pattern.risk;
        indicators.push(pattern.text);
        explanationParts.push(pattern.text);
      }
    }

    const phones = [...new Set((extractedText.match(/(?:\+91|0)?[6-9]\d{9}/g) || []))];
    const upis = [...new Set((extractedText.match(/[\w.\-]+@(?:okaxis|oksbi|okicici|okhdfcbank|ybl|ibl|axl|paytm|apl|upi)/gi) || []))];
    const urls = [...new Set((extractedText.match(/https?:\/\/[^\s]+|bit\.ly\/[^\s]+|www\.[^\s]+/gi) || []))];
    const amounts = [...new Set((extractedText.match(/(?:rs\.?|inr|₹)\s*[\d,]+(?:\.\d+)?/gi) || []))];

    phones.forEach(p => indicators.push(`Phone: ${p}`));
    upis.forEach(u => indicators.push(`UPI ID: ${u}`));
    urls.forEach(u => { indicators.push(`URL: ${u}`); riskScore += 12; });
    amounts.forEach(a => indicators.push(`Amount: ${a}`));

    riskScore = Math.min(100, riskScore);

    return {
      extractedText,
      riskScore,
      riskLevel: getRiskLevel(riskScore),
      indicators,
      explanation: explanationParts.length > 0
        ? `Image analysis detected ${explanationParts.length} threat indicator(s).`
        : "No major threat indicators detected in this image.",
      extractedIndicators: { phones, upis, urls, amounts },
    };
  }
);

import { useState } from "react";
import { MessageSquare, Scan, AlertTriangle, CheckCircle, Copy, Save } from "lucide-react";
import RiskScoreBadge from "../components/RiskScoreBadge";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

interface ScanResult {
  riskScore: number;
  riskLevel: string;
  indicators: string[];
  explanation: string;
  recommendation: string;
  detectedPatterns: string[];
}

const SAMPLE_MESSAGES = [
  "URGENT: Your SBI account KYC is pending! Account will be blocked in 24 hours. Update now: http://sbi-kyc.xyz/update. Call 9876543210",
  "Congratulations! You have won Rs. 50,00,000 in Lucky Draw. Send OTP to claim prize. Contact: 9988776655@paytm",
  "Dear Customer, Your account shows suspicious activity. Click here to verify: bit.ly/verify-now. Provide OTP immediately.",
  "Hi, your package has been delivered. Track at: www.amazon-delivery.in",
];

export default function MessageScanner() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const analyze = async () => {
    if (!text.trim()) {
      toast({ title: "Enter a message", description: "Please paste a message to analyze.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const data = await backend.detection.analyzeMessage({ text });
      setResult(data);
    } catch (err) {
      console.error(err);
      toast({ title: "Analysis failed", description: "Could not analyze message. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyResult = () => {
    if (!result) return;
    navigator.clipboard.writeText(`Risk: ${result.riskScore}/100 (${result.riskLevel})\n${result.explanation}\n${result.recommendation}`);
    toast({ title: "Copied", description: "Analysis result copied to clipboard." });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
          <MessageSquare size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Message Scanner</h1>
          <p className="text-slate-400 text-sm">AI-powered scam detection for SMS, WhatsApp, and email messages</p>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
        <label className="block text-sm font-medium text-slate-300">Paste suspicious message here</label>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Paste the full message text, SMS, or WhatsApp message you want to analyze..."
          className="w-full h-40 bg-slate-900 border border-slate-600 rounded-lg p-4 text-slate-100 placeholder-slate-500 resize-none focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-slate-500">Try sample:</span>
          {SAMPLE_MESSAGES.map((msg, i) => (
            <button
              key={i}
              onClick={() => setText(msg)}
              className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-2 py-1 rounded transition-colors"
            >
              Sample {i + 1}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">{text.length} characters</span>
          <div className="flex gap-2">
            <button onClick={() => { setText(""); setResult(null); }} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">
              Clear
            </button>
            <button
              onClick={analyze}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <Scan size={16} />
              {loading ? "Analyzing..." : "Analyze Message"}
            </button>
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-4 animate-in fade-in duration-300">
          {/* Risk Score */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 flex items-start gap-6 flex-wrap">
            <RiskScoreBadge score={result.riskScore} level={result.riskLevel} size="lg" />
            <div className="flex-1 min-w-48">
              <h3 className="font-semibold text-white mb-2">Analysis Summary</h3>
              <p className="text-slate-300 text-sm mb-3">{result.explanation}</p>
              <div className="flex gap-2">
                <button onClick={copyResult} className="flex items-center gap-1 text-xs text-slate-400 hover:text-white bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded transition-colors">
                  <Copy size={12} /> Copy Result
                </button>
              </div>
            </div>
          </div>

          {/* Recommendation */}
          <div className={`border rounded-xl p-4 ${
            result.riskScore >= 60 ? "bg-red-950 border-red-800" :
            result.riskScore >= 30 ? "bg-amber-950 border-amber-800" :
            "bg-green-950 border-green-800"
          }`}>
            <p className={`text-sm font-medium ${
              result.riskScore >= 60 ? "text-red-300" :
              result.riskScore >= 30 ? "text-amber-300" : "text-green-300"
            }`}>{result.recommendation}</p>
          </div>

          {/* Detected Patterns */}
          {result.detectedPatterns.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-400" />
                Detected Threat Patterns ({result.detectedPatterns.length})
              </h3>
              <div className="grid sm:grid-cols-2 gap-2">
                {result.detectedPatterns.map((p, i) => (
                  <div key={i} className="flex items-start gap-2 bg-slate-900 rounded-lg p-2">
                    <AlertTriangle size={12} className="text-amber-400 mt-0.5 shrink-0" />
                    <span className="text-slate-300 text-xs">{p}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Extracted Indicators */}
          {result.indicators.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <Save size={16} className="text-blue-400" />
                Extracted Indicators ({result.indicators.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.indicators.map((ind, i) => (
                  <span key={i} className="bg-blue-900/50 border border-blue-700 text-blue-300 text-xs px-2 py-1 rounded-full">
                    {ind}
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.riskScore < 30 && (
            <div className="bg-green-950 border border-green-800 rounded-xl p-4 flex items-center gap-3">
              <CheckCircle className="text-green-400 shrink-0" size={20} />
              <p className="text-green-300 text-sm">This message appears relatively safe. No major scam patterns detected.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { Link2, Scan, Shield, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import RiskScoreBadge from "../components/RiskScoreBadge";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

interface ScanResult {
  riskScore: number;
  riskLevel: string;
  indicators: string[];
  explanation: string;
  recommendation: string;
  urlDetails: {
    domain: string;
    isHttps: boolean;
    hasIpAddress: boolean;
    isShortenedUrl: boolean;
    suspiciousTld: boolean;
    hasMisspelling: boolean;
  };
}

const SAMPLE_URLS = [
  "http://sbi-kyc-verify.xyz/update?ref=12345",
  "https://bit.ly/claim-prize-india",
  "http://192.168.1.100/bank/login",
  "https://www.sbiindia.com/netbanking",
];

export default function UrlScanner() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const analyze = async () => {
    if (!url.trim()) {
      toast({ title: "Enter a URL", description: "Please enter a URL to analyze.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const data = await backend.detection.analyzeUrl({ url });
      setResult(data);
    } catch (err) {
      console.error(err);
      toast({ title: "Analysis failed", description: "Could not analyze URL.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const Check = ({ ok, label }: { ok: boolean; label: string }) => (
    <div className={`flex items-center gap-2 p-3 rounded-lg ${ok ? "bg-red-950 border border-red-800" : "bg-green-950 border border-green-800"}`}>
      {ok ? <XCircle size={16} className="text-red-400 shrink-0" /> : <CheckCircle size={16} className="text-green-400 shrink-0" />}
      <span className={`text-sm ${ok ? "text-red-300" : "text-green-300"}`}>{label}</span>
    </div>
  );

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
          <Link2 size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">URL Scanner</h1>
          <p className="text-slate-400 text-sm">Detect phishing links, fake banking sites, and suspicious URLs</p>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
        <label className="block text-sm font-medium text-slate-300">Enter suspicious URL</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={url}
            onChange={e => setUrl(e.target.value)}
            onKeyDown={e => e.key === "Enter" && analyze()}
            placeholder="https://example.com or paste the full URL..."
            className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
          />
          <button
            onClick={analyze}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Scan size={16} />
            {loading ? "Scanning..." : "Scan URL"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-slate-500">Try sample:</span>
          {SAMPLE_URLS.map((u, i) => (
            <button key={i} onClick={() => setUrl(u)} className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-2 py-1 rounded transition-colors truncate max-w-48">
              Sample {i + 1}
            </button>
          ))}
        </div>
      </div>

      {result && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 flex items-start gap-6 flex-wrap">
            <RiskScoreBadge score={result.riskScore} level={result.riskLevel} size="lg" />
            <div className="flex-1 min-w-48">
              <h3 className="font-semibold text-white mb-1">Domain: <span className="text-blue-400 font-mono text-sm">{result.urlDetails.domain || url}</span></h3>
              <p className="text-slate-300 text-sm">{result.explanation}</p>
            </div>
          </div>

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

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Shield size={16} className="text-blue-400" />
              URL Security Analysis
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Check ok={!result.urlDetails.isHttps} label={result.urlDetails.isHttps ? "✓ Uses HTTPS" : "✗ No HTTPS (Insecure)"} />
              <Check ok={result.urlDetails.hasIpAddress} label={result.urlDetails.hasIpAddress ? "✗ IP Address URL" : "✓ Uses Domain Name"} />
              <Check ok={result.urlDetails.isShortenedUrl} label={result.urlDetails.isShortenedUrl ? "✗ Shortened URL" : "✓ Full URL"} />
              <Check ok={result.urlDetails.suspiciousTld} label={result.urlDetails.suspiciousTld ? "✗ Suspicious TLD" : "✓ Normal Domain"} />
              <Check ok={result.urlDetails.hasMisspelling} label={result.urlDetails.hasMisspelling ? "✗ Brand Misspelling" : "✓ No Misspelling"} />
            </div>
          </div>

          {result.indicators.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-400" />
                Risk Indicators
              </h3>
              <div className="space-y-2">
                {result.indicators.map((ind, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertTriangle size={12} className="text-amber-400 mt-0.5 shrink-0" />
                    <span className="text-slate-300 text-sm">{ind}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

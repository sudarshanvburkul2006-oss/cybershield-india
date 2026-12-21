import { useState, useRef, useCallback } from "react";
import { Image, Upload, Scan, AlertTriangle, Phone, CreditCard, Link2, IndianRupee } from "lucide-react";
import RiskScoreBadge from "../components/RiskScoreBadge";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

interface ScanResult {
  extractedText: string;
  riskScore: number;
  riskLevel: string;
  indicators: string[];
  explanation: string;
  extractedIndicators: { phones: string[]; upis: string[]; urls: string[]; amounts: string[] };
}

export default function ImageScanner() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFile = (f: File) => {
    if (!f.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please select an image file.", variant: "destructive" });
      return;
    }
    setFile(f);
    setResult(null);
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const analyze = async () => {
    if (!file || !preview) {
      toast({ title: "No image", description: "Please upload an image first.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const base64 = preview.split(",")[1] ?? "";
      const data = await backend.detection.analyzeImage({ imageBase64: base64, filename: file.name });
      setResult(data);
    } catch (err) {
      console.error(err);
      toast({ title: "Analysis failed", description: "Could not analyze the image.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
          <Image size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Image Scanner</h1>
          <p className="text-slate-400 text-sm">Analyze screenshots of scam messages, fake apps, and fraudulent communications</p>
        </div>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
          dragging ? "border-indigo-500 bg-indigo-950/30" : "border-slate-700 hover:border-slate-500 bg-slate-800/50"
        }`}
      >
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        {preview ? (
          <div className="space-y-3">
            <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded-lg object-contain" />
            <p className="text-slate-400 text-sm">{file?.name} · {((file?.size ?? 0) / 1024).toFixed(1)} KB</p>
            <p className="text-xs text-slate-500">Click to change image</p>
          </div>
        ) : (
          <>
            <Upload size={40} className="text-slate-500 mx-auto mb-4" />
            <p className="text-slate-300 font-medium">Drop screenshot here or click to upload</p>
            <p className="text-slate-500 text-sm mt-2">Supports JPG, PNG, WebP — Analyze scam screenshots, fake notices</p>
          </>
        )}
      </div>

      {file && (
        <div className="flex justify-end">
          <button
            onClick={analyze}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-8 py-3 rounded-lg font-medium flex items-center gap-2 transition-colors"
          >
            <Scan size={16} />
            {loading ? "Analyzing Image..." : "Analyze Image"}
          </button>
        </div>
      )}

      {result && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 flex items-start gap-6 flex-wrap">
            <RiskScoreBadge score={result.riskScore} level={result.riskLevel} size="lg" />
            <div className="flex-1 min-w-48">
              <h3 className="font-semibold text-white mb-2">Scan Result</h3>
              <p className="text-slate-300 text-sm">{result.explanation}</p>
            </div>
          </div>

          {result.extractedText && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-3">Extracted Text Content</h3>
              <p className="text-slate-300 text-sm font-mono bg-slate-900 p-4 rounded-lg leading-relaxed">{result.extractedText}</p>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: "Phone Numbers", items: result.extractedIndicators.phones, icon: Phone, color: "text-blue-400", bg: "bg-blue-900/30 border-blue-800" },
              { label: "UPI IDs", items: result.extractedIndicators.upis, icon: CreditCard, color: "text-purple-400", bg: "bg-purple-900/30 border-purple-800" },
              { label: "URLs", items: result.extractedIndicators.urls, icon: Link2, color: "text-red-400", bg: "bg-red-900/30 border-red-800" },
              { label: "Amounts", items: result.extractedIndicators.amounts, icon: IndianRupee, color: "text-green-400", bg: "bg-green-900/30 border-green-800" },
            ].filter(g => g.items.length > 0).map(({ label, items, icon: Icon, color, bg }) => (
              <div key={label} className={`border rounded-xl p-4 ${bg}`}>
                <h4 className={`font-medium mb-2 flex items-center gap-2 ${color}`}>
                  <Icon size={14} /> {label} ({items.length})
                </h4>
                <div className="space-y-1">
                  {items.map((item, i) => (
                    <span key={i} className="block text-slate-300 text-sm font-mono">{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {result.indicators.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-400" />
                Threat Indicators
              </h3>
              <div className="space-y-2">
                {result.indicators.map((ind, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <AlertTriangle size={12} className="text-amber-400 mt-0.5 shrink-0" />
                    {ind}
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

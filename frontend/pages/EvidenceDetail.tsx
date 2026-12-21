import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Hash, Shield, CheckCircle, XCircle, ArrowLeft, FileText } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

interface Evidence {
  id: number;
  filename: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  sha256Hash: string;
  uploadedAt: string;
  extractedText: string;
  extractedIndicators: unknown[];
  incidentId: number | null;
}

interface VerifyResult {
  originalHash: string;
  currentHash: string;
  isValid: boolean;
  verifiedAt: string;
  filename: string;
}

export default function EvidenceDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (!id) return;
    backend.evidence.getEvidence({ id: parseInt(id) })
      .then(setEvidence)
      .catch(err => {
        console.error(err);
        toast({ title: "Evidence not found", variant: "destructive" });
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (searchParams.get("verify") === "true" && evidence && !verifyResult) {
      handleVerify();
    }
  }, [evidence]);

  const handleVerify = async () => {
    if (!id) return;
    setVerifying(true);
    try {
      const data = await backend.evidence.verifyEvidence({ id: parseInt(id) });
      setVerifyResult(data);
    } catch (err) {
      console.error(err);
      toast({ title: "Verification failed", variant: "destructive" });
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading evidence...</div>;
  if (!evidence) return <div className="p-8 text-center text-slate-500">Evidence not found.</div>;

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <button onClick={() => navigate("/evidence")} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
        <ArrowLeft size={16} /> Back to Evidence Locker
      </button>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center">
          <FileText size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white truncate">{evidence.originalFilename}</h1>
          <p className="text-slate-400 text-sm">Evidence ID: #{evidence.id}</p>
        </div>
      </div>

      {/* File Details */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-3">
        <h2 className="font-semibold text-white mb-4">File Information</h2>
        {[
          { label: "Original Filename", value: evidence.originalFilename },
          { label: "Stored As", value: evidence.filename },
          { label: "MIME Type", value: evidence.mimeType },
          { label: "File Size", value: `${(evidence.fileSize / 1024).toFixed(2)} KB` },
          { label: "Linked Incident", value: evidence.incidentId ? `#${evidence.incidentId}` : "None" },
          { label: "Uploaded At", value: new Date(evidence.uploadedAt).toLocaleString("en-IN") },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between py-2 border-b border-slate-700 last:border-0">
            <span className="text-slate-400 text-sm">{label}</span>
            <span className="text-slate-200 text-sm font-medium">{value}</span>
          </div>
        ))}
      </div>

      {/* SHA-256 Hash */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <h2 className="font-semibold text-white mb-3 flex items-center gap-2">
          <Hash size={16} className="text-teal-400" />
          Integrity Hash
        </h2>
        <div className="bg-slate-900 rounded-lg p-4">
          <p className="text-xs text-slate-500 mb-1">SHA-256 Hash (stored at upload)</p>
          <code className="text-teal-400 text-xs font-mono break-all">{evidence.sha256Hash}</code>
        </div>
      </div>

      {/* Integrity Verification */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Shield size={16} className="text-blue-400" />
            Integrity Verification
          </h2>
          <button
            onClick={handleVerify}
            disabled={verifying}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {verifying ? "Verifying..." : "Verify Now"}
          </button>
        </div>

        {verifyResult ? (
          <div className="space-y-4">
            <div className={`flex items-center gap-3 p-4 rounded-xl border ${
              verifyResult.isValid ? "bg-green-950 border-green-700" : "bg-red-950 border-red-700"
            }`}>
              {verifyResult.isValid
                ? <CheckCircle size={24} className="text-green-400 shrink-0" />
                : <XCircle size={24} className="text-red-400 shrink-0" />
              }
              <div>
                <p className={`font-semibold ${verifyResult.isValid ? "text-green-300" : "text-red-300"}`}>
                  {verifyResult.isValid ? "✓ Evidence Integrity Verified" : "✗ Evidence Integrity FAILED"}
                </p>
                <p className={`text-sm ${verifyResult.isValid ? "text-green-400" : "text-red-400"}`}>
                  {verifyResult.isValid
                    ? "The file has not been tampered with since upload."
                    : "WARNING: The file has been modified since upload. Evidence may be compromised."
                  }
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-slate-900 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-1">Original Hash (at upload)</p>
                <code className="text-green-400 text-xs font-mono break-all">{verifyResult.originalHash}</code>
              </div>
              <div className="bg-slate-900 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-1">Current Hash (recalculated now)</p>
                <code className={`text-xs font-mono break-all ${verifyResult.isValid ? "text-blue-400" : "text-red-400"}`}>
                  {verifyResult.currentHash}
                </code>
              </div>
              <p className="text-slate-500 text-xs">Verified at: {new Date(verifyResult.verifiedAt).toLocaleString("en-IN")}</p>
            </div>
          </div>
        ) : (
          <p className="text-slate-500 text-sm">Click "Verify Now" to check file integrity against the stored SHA-256 hash.</p>
        )}
      </div>

      {/* Extracted Indicators */}
      {(evidence.extractedIndicators as unknown[]).length > 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h2 className="font-semibold text-white mb-3">Extracted Indicators</h2>
          <div className="flex flex-wrap gap-2">
            {(evidence.extractedIndicators as Array<{ type: string; value: string }>).map((ind, i) => (
              <span key={i} className="bg-blue-900/50 border border-blue-700 text-blue-300 text-xs px-2 py-1 rounded-full">
                {ind.type}: {ind.value}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

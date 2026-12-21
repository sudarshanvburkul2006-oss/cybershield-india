import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderLock, Upload, Shield, Eye, FileText, CheckCircle, Hash } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

interface EvidenceItem {
  id: number;
  filename: string;
  sha256Hash: string;
  uploadedAt: string;
  incidentId: number | null;
  mimeType: string;
  fileSize: number;
}

export default function EvidenceLocker() {
  const navigate = useNavigate();
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    backend.evidence.listEvidence({})
      .then(data => setEvidence(data.evidence))
      .catch(err => {
        console.error(err);
        toast({ title: "Failed to load evidence", variant: "destructive" });
      })
      .finally(() => setLoading(false));
  }, []);

  const getMimeIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) return "🖼️";
    if (mimeType.includes("pdf")) return "📄";
    if (mimeType.startsWith("text/")) return "📝";
    return "📁";
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center">
            <FolderLock size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Evidence Locker</h1>
            <p className="text-slate-400 text-sm">Tamper-proof evidence storage with SHA-256 integrity verification</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/evidence/upload")}
          className="bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <Upload size={16} /> Upload Evidence
        </button>
      </div>

      {/* Security notice */}
      <div className="bg-teal-950 border border-teal-800 rounded-xl p-4 flex items-center gap-3">
        <Shield className="text-teal-400 shrink-0" size={20} />
        <p className="text-teal-300 text-sm">
          All evidence is stored with SHA-256 cryptographic hashes. Any tampering will be immediately detected during verification.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Loading evidence...</div>
      ) : evidence.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-16 text-center">
          <FolderLock size={48} className="text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg font-medium">No Evidence Uploaded</p>
          <p className="text-slate-500 text-sm mt-2 mb-6">Upload screenshots, documents, and other evidence related to cyber fraud cases.</p>
          <button
            onClick={() => navigate("/evidence/upload")}
            className="bg-teal-600 hover:bg-teal-500 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Upload First Evidence
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {evidence.map(e => (
            <div key={e.id} className="bg-slate-800 border border-slate-700 hover:border-slate-600 rounded-xl p-5 flex items-start gap-4 transition-colors">
              <div className="text-3xl">{getMimeIcon(e.mimeType)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <p className="font-medium text-white truncate">{e.filename}</p>
                  {e.incidentId && (
                    <span className="text-xs bg-blue-900/50 border border-blue-700 text-blue-300 px-2 py-0.5 rounded-full whitespace-nowrap">
                      Incident #{e.incidentId}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Hash size={10} className="text-slate-500" />
                  <code className="text-xs text-slate-500 font-mono">{e.sha256Hash.substring(0, 32)}...</code>
                </div>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                  <span>{(e.fileSize / 1024).toFixed(1)} KB</span>
                  <span>•</span>
                  <span>{new Date(e.uploadedAt).toLocaleString("en-IN")}</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => navigate(`/evidence/${e.id}`)}
                  className="flex items-center gap-1 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded transition-colors"
                >
                  <Eye size={12} /> View
                </button>
                <button
                  onClick={() => navigate(`/evidence/${e.id}?verify=true`)}
                  className="flex items-center gap-1 text-xs bg-green-900/50 hover:bg-green-900 border border-green-700 text-green-400 px-3 py-1.5 rounded transition-colors"
                >
                  <CheckCircle size={12} /> Verify
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

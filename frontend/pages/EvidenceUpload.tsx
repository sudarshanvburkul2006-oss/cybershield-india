import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FolderLock, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

export default function EvidenceUpload() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [incidentId, setIncidentId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState<{ id: number; sha256Hash: string; filename: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    setFile(f);
    setUploaded(null);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const upload = async () => {
    if (!file) {
      toast({ title: "No file selected", description: "Please select a file to upload.", variant: "destructive" });
      return;
    }
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const fileData = (e.target?.result as string) ?? "";
          const result = await backend.evidence.uploadEvidence({
            filename: file.name,
            mimeType: file.type || "application/octet-stream",
            fileData,
            incidentId: incidentId ? parseInt(incidentId) : undefined,
            userId: "demo_user",
          });
          setUploaded(result);
          toast({ title: "Evidence uploaded", description: "File secured with SHA-256 hash verification." });
        } catch (err) {
          console.error(err);
          toast({ title: "Upload failed", description: "Could not upload evidence.", variant: "destructive" });
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setUploading(false);
      toast({ title: "Upload failed", variant: "destructive" });
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center">
          <Upload size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Upload Evidence</h1>
          <p className="text-slate-400 text-sm">Securely store evidence with tamper-proof SHA-256 hashing</p>
        </div>
      </div>

      {uploaded ? (
        <div className="bg-green-950 border border-green-700 rounded-xl p-8 text-center space-y-4">
          <CheckCircle size={48} className="text-green-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Evidence Secured!</h2>
          <div className="bg-slate-900 rounded-lg p-4 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Evidence ID:</span>
              <span className="text-white font-mono">#{uploaded.id}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Filename:</span>
              <span className="text-white truncate max-w-48">{uploaded.filename}</span>
            </div>
            <div>
              <span className="text-slate-400 text-sm">SHA-256 Hash:</span>
              <p className="text-green-400 text-xs font-mono break-all mt-1">{uploaded.sha256Hash}</p>
            </div>
          </div>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate(`/evidence/${uploaded.id}`)} className="bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-lg text-sm transition-colors">
              View Evidence
            </button>
            <button onClick={() => { setFile(null); setUploaded(null); }} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm transition-colors">
              Upload Another
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
              dragging ? "border-teal-500 bg-teal-950/30" : "border-slate-700 hover:border-slate-500 bg-slate-800/50"
            }`}
          >
            <input ref={fileRef} type="file" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
            {file ? (
              <div className="space-y-2">
                <div className="text-4xl">📁</div>
                <p className="text-white font-medium">{file.name}</p>
                <p className="text-slate-400 text-sm">{(file.size / 1024).toFixed(1)} KB · {file.type || "Unknown type"}</p>
                <p className="text-xs text-slate-500">Click to change file</p>
              </div>
            ) : (
              <>
                <Upload size={40} className="text-slate-500 mx-auto mb-4" />
                <p className="text-slate-300 font-medium">Drop evidence file here or click to browse</p>
                <p className="text-slate-500 text-sm mt-2">Supports images, PDFs, text files, and more</p>
              </>
            )}
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Link to Incident (optional)</label>
              <input
                type="number"
                value={incidentId}
                onChange={e => setIncidentId(e.target.value)}
                placeholder="Enter incident ID..."
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div className="bg-blue-950 border border-blue-800 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle size={16} className="text-blue-400 mt-0.5 shrink-0" />
            <p className="text-blue-300 text-sm">
              Evidence is immediately hashed with SHA-256 upon upload. Any subsequent modification will be detected during verification.
            </p>
          </div>

          <button
            onClick={upload}
            disabled={!file || uploading}
            className="w-full bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <FolderLock size={18} />
            {uploading ? "Securing Evidence..." : "Upload & Secure Evidence"}
          </button>
        </>
      )}
    </div>
  );
}

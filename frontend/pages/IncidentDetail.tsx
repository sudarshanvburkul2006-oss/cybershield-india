import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, IndianRupee, Download, Shield } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

interface Incident {
  id: number; title: string; description: string; incidentDate: string;
  financialLoss: number; paymentMethod: string; transactionRef: string;
  bankName: string; suspiciousPhone: string; suspiciousUpi: string;
  suspiciousUrl: string; status: string; createdAt: string; updatedAt: string;
}

interface ReportData {
  reportId: string;
  incidentId: number;
  generatedAt: string;
  reportData: {
    caseId: string;
    recommendations: string[];
    evidence: unknown[];
    indicators: unknown[];
  };
}

const STATUS_COLORS: Record<string, string> = {
  open: "text-amber-400 bg-amber-900/30 border-amber-700",
  investigating: "text-blue-400 bg-blue-900/30 border-blue-700",
  resolved: "text-green-400 bg-green-900/30 border-green-700",
  closed: "text-slate-400 bg-slate-700 border-slate-600",
};

export default function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [incident, setIncident] = useState<Incident | null>(null);
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!id) return;
    backend.incidents.getIncident({ id: parseInt(id) })
      .then(setIncident)
      .catch(err => {
        console.error(err);
        toast({ title: "Incident not found", variant: "destructive" });
      })
      .finally(() => setLoading(false));
  }, [id]);

  const generateReport = async () => {
    if (!id) return;
    setGenerating(true);
    try {
      const data = await backend.reports.generateReport({ incidentId: parseInt(id), userId: "demo_user" });
      setReport(data);
      toast({ title: "Report generated", description: `Case ID: ${data.reportData.caseId}` });
    } catch (err) {
      console.error(err);
      toast({ title: "Failed to generate report", variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading incident...</div>;
  if (!incident) return <div className="p-8 text-center text-slate-500">Incident not found.</div>;

  const statusColor = STATUS_COLORS[incident.status] ?? STATUS_COLORS.open;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate("/incidents")} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
        <ArrowLeft size={16} /> Back to Incidents
      </button>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-slate-500 text-sm">#{incident.id}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${statusColor}`}>{incident.status}</span>
          </div>
          <h1 className="text-2xl font-bold text-white">{incident.title}</h1>
        </div>
        <button
          onClick={generateReport}
          disabled={generating}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <Download size={16} />
          {generating ? "Generating..." : "Generate Report"}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-white">Incident Details</h2>
          {incident.description && <p className="text-slate-300 text-sm">{incident.description}</p>}
          {[
            { label: "Incident Date", value: incident.incidentDate ? new Date(incident.incidentDate).toLocaleString("en-IN") : "Not specified" },
            { label: "Reported On", value: new Date(incident.createdAt).toLocaleString("en-IN") },
            { label: "Last Updated", value: new Date(incident.updatedAt).toLocaleString("en-IN") },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between py-2 border-b border-slate-700 last:border-0">
              <span className="text-slate-400 text-sm">{label}</span>
              <span className="text-slate-200 text-sm">{value}</span>
            </div>
          ))}
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <IndianRupee size={16} className="text-red-400" />
            Financial Information
          </h2>
          {[
            { label: "Financial Loss", value: incident.financialLoss > 0 ? `₹${incident.financialLoss.toLocaleString("en-IN")}` : "Not specified", urgent: incident.financialLoss > 0 },
            { label: "Payment Method", value: incident.paymentMethod || "Not specified" },
            { label: "Transaction Ref", value: incident.transactionRef || "Not specified" },
            { label: "Bank Name", value: incident.bankName || "Not specified" },
          ].map(({ label, value, urgent }) => (
            <div key={label} className="flex justify-between py-2 border-b border-slate-700 last:border-0">
              <span className="text-slate-400 text-sm">{label}</span>
              <span className={`text-sm font-medium ${urgent ? "text-red-400" : "text-slate-200"}`}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Suspicious Indicators */}
      {(incident.suspiciousPhone || incident.suspiciousUpi || incident.suspiciousUrl) && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Shield size={16} className="text-amber-400" />
            Suspicious Indicators
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {incident.suspiciousPhone && (
              <div className="bg-slate-900 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-1">Phone Number</p>
                <p className="text-amber-400 font-mono text-sm">{incident.suspiciousPhone}</p>
              </div>
            )}
            {incident.suspiciousUpi && (
              <div className="bg-slate-900 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-1">UPI ID</p>
                <p className="text-amber-400 font-mono text-sm">{incident.suspiciousUpi}</p>
              </div>
            )}
            {incident.suspiciousUrl && (
              <div className="bg-slate-900 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-1">Suspicious URL</p>
                <p className="text-red-400 font-mono text-sm break-all">{incident.suspiciousUrl}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Generated Report */}
      {report && (
        <div className="bg-slate-800 border border-green-700 rounded-xl p-5">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <FileText size={16} className="text-green-400" />
            Official Report — Case ID: {report.reportData.caseId}
          </h2>
          <p className="text-slate-400 text-sm mb-4">Generated at: {new Date(report.generatedAt).toLocaleString("en-IN")}</p>
          <div>
            <p className="text-sm font-medium text-slate-300 mb-2">Recommendations:</p>
            <ol className="space-y-2">
              {report.reportData.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <span className="bg-blue-900 text-blue-300 w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5">{i + 1}</span>
                  {rec}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

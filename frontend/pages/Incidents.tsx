import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Plus, AlertTriangle, CheckCircle, Clock, IndianRupee } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

interface Incident {
  id: number;
  title: string;
  status: string;
  financialLoss: number;
  createdAt: string;
  suspiciousPhone: string;
  suspiciousUpi: string;
}

const STATUS_CONFIG: Record<string, { label: string; icon: React.ComponentType<{ size?: number; className?: string }>; color: string; bg: string }> = {
  open: { label: "Open", icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-900/30 border-amber-700" },
  investigating: { label: "Investigating", icon: Clock, color: "text-blue-400", bg: "bg-blue-900/30 border-blue-700" },
  resolved: { label: "Resolved", icon: CheckCircle, color: "text-green-400", bg: "bg-green-900/30 border-green-700" },
  closed: { label: "Closed", icon: CheckCircle, color: "text-slate-400", bg: "bg-slate-700 border-slate-600" },
};

export default function Incidents() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    backend.incidents.listIncidents({})
      .then(data => setIncidents(data.incidents))
      .catch(err => {
        console.error(err);
        toast({ title: "Failed to load incidents", variant: "destructive" });
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = filterStatus === "all" ? incidents : incidents.filter(i => i.status === filterStatus);
  const totalLoss = incidents.reduce((sum, i) => sum + (i.financialLoss || 0), 0);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center">
            <FileText size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Cyber Incidents</h1>
            <p className="text-slate-400 text-sm">Track and manage reported cyber fraud cases</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/incidents/new")}
          className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <Plus size={16} /> Report Incident
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Incidents", value: incidents.length, color: "text-blue-400" },
          { label: "Open Cases", value: incidents.filter(i => i.status === "open").length, color: "text-amber-400" },
          { label: "Resolved", value: incidents.filter(i => i.status === "resolved").length, color: "text-green-400" },
          { label: "Total Loss", value: `₹${totalLoss.toLocaleString("en-IN")}`, color: "text-red-400" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
            <div className={`text-2xl font-bold ${color}`}>{loading ? "—" : value}</div>
            <div className="text-slate-400 text-sm mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {["all", "open", "investigating", "resolved", "closed"].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-colors ${
              filterStatus === s ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Loading incidents...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-16 text-center">
          <FileText size={48} className="text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg font-medium">No Incidents Found</p>
          <p className="text-slate-500 text-sm mt-2 mb-6">Report a cyber fraud incident to start tracking your case.</p>
          <button onClick={() => navigate("/incidents/new")} className="bg-orange-600 hover:bg-orange-500 text-white px-6 py-2 rounded-lg font-medium transition-colors">
            Report First Incident
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(incident => {
            const statusCfg = STATUS_CONFIG[incident.status] ?? STATUS_CONFIG.open;
            const StatusIcon = statusCfg.icon;
            return (
              <div
                key={incident.id}
                onClick={() => navigate(`/incidents/${incident.id}`)}
                className="bg-slate-800 border border-slate-700 hover:border-slate-600 rounded-xl p-5 cursor-pointer transition-all hover:translate-y-[-1px]"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-slate-500">#{incident.id}</span>
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${statusCfg.bg} ${statusCfg.color}`}>
                        <StatusIcon size={10} /> {statusCfg.label}
                      </span>
                    </div>
                    <p className="font-semibold text-white">{incident.title}</p>
                    <div className="flex flex-wrap gap-4 mt-2 text-xs text-slate-500">
                      {incident.suspiciousPhone && <span>📞 {incident.suspiciousPhone}</span>}
                      {incident.suspiciousUpi && <span>💳 {incident.suspiciousUpi}</span>}
                      <span>🕒 {new Date(incident.createdAt).toLocaleDateString("en-IN")}</span>
                    </div>
                  </div>
                  {incident.financialLoss > 0 && (
                    <div className="text-right shrink-0">
                      <div className="flex items-center gap-1 text-red-400 font-bold">
                        <IndianRupee size={14} />
                        {incident.financialLoss.toLocaleString("en-IN")}
                      </div>
                      <div className="text-xs text-slate-500">Financial Loss</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

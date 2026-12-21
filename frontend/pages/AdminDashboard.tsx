import { useState, useEffect } from "react";
import { Settings, Users, FileText, FolderLock, AlertTriangle, TrendingUp, Shield } from "lucide-react";
import backend from "~backend/client";

interface DashboardData {
  totalUsers: number;
  totalIncidents: number;
  totalEvidence: number;
  totalDetections: number;
  recentIncidents: Array<{ id: number; title: string; status: string; financialLoss: number; createdAt: string }>;
  topRiskyIndicators: Array<{ type: string; value: string; reportCount: number }>;
  detectionStats: { messages: number; urls: number; images: number };
}

function MiniBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-slate-700 rounded-full h-2">
        <div className={`h-2 rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-slate-400 text-xs w-8 text-right">{value}</span>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    backend.admin.getDashboard().then(d => setData(d as DashboardData)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className="text-slate-500">Loading admin dashboard...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className="text-red-400">Failed to load dashboard data.</div>
      </div>
    );
  }

  const statCards = [
    { label: "Total Users", value: data.totalUsers, icon: Users, color: "text-blue-400", bg: "bg-blue-950/50 border-blue-800/50" },
    { label: "Total Incidents", value: data.totalIncidents, icon: FileText, color: "text-red-400", bg: "bg-red-950/50 border-red-800/50" },
    { label: "Evidence Files", value: data.totalEvidence, icon: FolderLock, color: "text-green-400", bg: "bg-green-950/50 border-green-800/50" },
    { label: "Threat Detections", value: data.totalDetections, icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-950/50 border-amber-800/50" },
  ];

  const maxDetection = Math.max(data.detectionStats.messages, data.detectionStats.urls, data.detectionStats.images, 1);

  const statusColor = (status: string) => {
    switch (status) {
      case "open": return "bg-red-900 text-red-300";
      case "in_progress": return "bg-amber-900 text-amber-300";
      case "resolved": return "bg-green-900 text-green-300";
      default: return "bg-slate-700 text-slate-300";
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="text-slate-400" size={28} />
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Intelligence Dashboard</h1>
          <p className="text-slate-400 text-sm">Platform-wide statistics and monitoring</p>
        </div>
      </div>

      <div className="bg-amber-950/50 border border-amber-800/50 rounded-xl p-4 flex items-center gap-3">
        <Shield size={18} className="text-amber-400" />
        <p className="text-amber-300 text-sm">
          Admin access is logged. Only authorized personnel should access this dashboard.
          Sensitive user data is protected and not displayed here.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`border rounded-xl p-5 ${bg}`}>
            <div className="flex items-center justify-between mb-3">
              <Icon size={20} className={color} />
              <TrendingUp size={14} className="text-slate-600" />
            </div>
            <div className={`text-3xl font-bold ${color}`}>{value}</div>
            <div className="text-slate-400 text-sm mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Detection Activity Breakdown</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-400">Message Scans</span>
              </div>
              <MiniBar value={data.detectionStats.messages} max={maxDetection} color="bg-blue-500" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-400">URL Scans</span>
              </div>
              <MiniBar value={data.detectionStats.urls} max={maxDetection} color="bg-purple-500" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-400">Image Scans</span>
              </div>
              <MiniBar value={data.detectionStats.images} max={maxDetection} color="bg-indigo-500" />
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Top Reported Indicators</h3>
          {data.topRiskyIndicators.length === 0 ? (
            <p className="text-slate-500 text-sm">No indicators reported yet.</p>
          ) : (
            <div className="space-y-2">
              {data.topRiskyIndicators.map((ind, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-900 rounded-lg">
                  <div>
                    <span className="text-xs text-purple-400 uppercase font-medium mr-2">{ind.type}</span>
                    <span className="text-slate-200 text-sm font-mono">{ind.value}</span>
                  </div>
                  <span className="bg-red-900 text-red-300 text-xs px-2 py-0.5 rounded-full">{ind.reportCount}x</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4">Recent Incidents</h3>
        {data.recentIncidents.length === 0 ? (
          <p className="text-slate-500 text-sm">No incidents filed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 border-b border-slate-700">
                  <th className="text-left pb-3 pr-4">ID</th>
                  <th className="text-left pb-3 pr-4">Title</th>
                  <th className="text-left pb-3 pr-4">Status</th>
                  <th className="text-right pb-3 pr-4">Loss</th>
                  <th className="text-left pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {data.recentIncidents.map(inc => (
                  <tr key={inc.id} className="hover:bg-slate-750">
                    <td className="py-3 pr-4 text-slate-500">#{inc.id}</td>
                    <td className="py-3 pr-4 text-slate-200">{inc.title}</td>
                    <td className="py-3 pr-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${statusColor(inc.status)}`}>
                        {inc.status.replace("_", " ").toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-right text-red-400">
                      {inc.financialLoss > 0 ? `₹${inc.financialLoss.toLocaleString("en-IN")}` : "—"}
                    </td>
                    <td className="py-3 text-slate-500 text-xs">
                      {new Date(inc.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

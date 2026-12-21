import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Shield, MessageSquare, Link2, Image, FolderLock,
  FileText, Network, BookOpen, TrendingUp, AlertTriangle,
  CheckCircle, Zap, ExternalLink, Activity
} from "lucide-react";
import backend from "~backend/client";

const quickActions = [
  { label: "Scan Message", desc: "Detect scam SMS/WhatsApp", path: "/scan/message", icon: MessageSquare, color: "bg-blue-600" },
  { label: "Scan URL", desc: "Check suspicious links", path: "/scan/url", icon: Link2, color: "bg-purple-600" },
  { label: "Scan Image", desc: "Analyze screenshots", path: "/scan/image", icon: Image, color: "bg-indigo-600" },
  { label: "Evidence Locker", desc: "Secure evidence storage", path: "/evidence", icon: FolderLock, color: "bg-teal-600" },
  { label: "Report Incident", desc: "File cyber fraud case", path: "/incidents/new", icon: FileText, color: "bg-orange-600" },
  { label: "ScamTrace Intel", desc: "Track fraud networks", path: "/scamtrace", icon: Network, color: "bg-pink-600" },
];

const safetyTips = [
  "🔒 Never share OTP with anyone — not even bank employees.",
  "🚫 You NEVER need to enter PIN to receive money on UPI.",
  "🔍 Real government agencies never conduct 'Digital Arrests'.",
  "📱 Only download apps from official Play Store or App Store.",
  "🌐 Always type bank/government URLs manually — never click links.",
  "📞 Call 1930 immediately if you are defrauded.",
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalIncidents: 0, totalEvidence: 0, totalDetections: 0, totalIndicators: 0 });
  const [recentActivity, setRecentActivity] = useState<Array<{ type: string; description: string; createdAt: string }>>([]);
  const [tipIndex, setTipIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => setTipIndex(i => (i + 1) % safetyTips.length), 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    backend.graph.getStats().then(data => {
      setStats({
        totalIncidents: data.totalIncidents,
        totalEvidence: data.totalEvidence,
        totalDetections: data.totalDetections,
        totalIndicators: data.totalIndicators,
      });
      setRecentActivity(data.recentActivity ?? []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "Incidents Filed", value: stats.totalIncidents, icon: FileText, color: "text-blue-400" },
    { label: "Evidence Secured", value: stats.totalEvidence, icon: FolderLock, color: "text-green-400" },
    { label: "Threat Detections", value: stats.totalDetections, icon: AlertTriangle, color: "text-amber-400" },
    { label: "Tracked Indicators", value: stats.totalIndicators, icon: Network, color: "text-purple-400" },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-8">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Shield className="text-blue-500" size={32} />
              <h1 className="text-3xl font-bold text-white">CyberShield India</h1>
            </div>
            <p className="text-slate-300 text-lg">AI-Powered Cyber Fraud Prevention Platform</p>
            <p className="text-slate-400 text-sm mt-1">Protecting Indian citizens from digital fraud</p>
          </div>
          <button
            onClick={() => navigate("/golden-hour")}
            className="bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-6 rounded-xl transition-all transform hover:scale-105 flex items-center gap-2 shadow-lg shadow-red-900/50"
          >
            <Zap size={18} />
            Emergency Response
          </button>
        </div>
      </div>

      {/* Safety Tip Carousel */}
      <div className="bg-blue-950 border border-blue-800 rounded-xl p-4 flex items-center gap-3">
        <Shield className="text-blue-400 shrink-0" size={20} />
        <p className="text-blue-200 text-sm font-medium transition-all">{safetyTips[tipIndex]}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <Icon size={20} className={color} />
              <TrendingUp size={14} className="text-slate-600" />
            </div>
            <div className={`text-3xl font-bold ${color}`}>{loading ? "—" : value}</div>
            <div className="text-slate-400 text-sm mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Activity size={20} className="text-blue-400" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map(({ label, desc, path, icon: Icon, color }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 rounded-xl p-5 text-left transition-all group hover:translate-y-[-2px]"
            >
              <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <Icon size={20} className="text-white" />
              </div>
              <div className="font-semibold text-white">{label}</div>
              <div className="text-slate-400 text-sm mt-1">{desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="font-semibold text-white mb-4">Recent Platform Activity</h3>
          {recentActivity.length === 0 ? (
            <p className="text-slate-500 text-sm">No recent activity. Start by scanning a message or URL.</p>
          ) : (
            <div className="space-y-3">
              {recentActivity.slice(0, 6).map((a, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${a.type === "incident" ? "bg-red-400" : "bg-blue-400"}`} />
                  <div>
                    <p className="text-slate-300 text-sm">{a.description}</p>
                    <p className="text-slate-600 text-xs">{new Date(a.createdAt).toLocaleString("en-IN")}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Emergency Resources */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-400" />
            Emergency Resources
          </h3>
          <div className="space-y-3">
            {[
              { label: "National Cyber Crime Helpline", value: "1930", action: "tel:1930", type: "call" },
              { label: "Report Online at", value: "cybercrime.gov.in", action: "https://cybercrime.gov.in", type: "link" },
              { label: "CERT-In (Cyber Emergency)", value: "cert-in.org.in", action: "https://cert-in.org.in", type: "link" },
              { label: "RBI Helpline (Bank Fraud)", value: "14440", action: "tel:14440", type: "call" },
            ].map(({ label, value, action, type }) => (
              <a
                key={label}
                href={action}
                target={type === "link" ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 bg-slate-900 rounded-lg hover:bg-slate-700 transition-colors group"
              >
                <div>
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="text-blue-400 font-medium text-sm">{value}</p>
                </div>
                {type === "link"
                  ? <ExternalLink size={14} className="text-slate-500 group-hover:text-blue-400 transition-colors" />
                  : <CheckCircle size={14} className="text-green-500" />
                }
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Awareness Banner */}
      <div
        className="bg-slate-800 border border-slate-700 rounded-xl p-5 flex items-center justify-between flex-wrap gap-4 cursor-pointer hover:border-blue-700 transition-colors"
        onClick={() => navigate("/awareness")}
      >
        <div className="flex items-center gap-4">
          <BookOpen className="text-blue-400" size={24} />
          <div>
            <p className="text-white font-semibold">Cyber Awareness Hub</p>
            <p className="text-slate-400 text-sm">Learn about 8 major cyber fraud types affecting Indians</p>
          </div>
        </div>
        <button className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          Start Learning →
        </button>
      </div>
    </div>
  );
}

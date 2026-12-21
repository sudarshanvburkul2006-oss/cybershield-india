import { useState, useEffect } from "react";
import { User, Shield, LogOut, Mail, Calendar, Award } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import backend from "~backend/client";

interface Stats {
  totalIncidents: number;
  totalEvidence: number;
  totalDetections: number;
}

export default function Profile() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({ totalIncidents: 0, totalEvidence: 0, totalDetections: 0 });

  useEffect(() => {
    backend.graph.getStats().then(data => {
      setStats({
        totalIncidents: data.totalIncidents,
        totalEvidence: data.totalEvidence,
        totalDetections: data.totalDetections,
      });
    }).catch(console.error);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) {
    navigate("/login");
    return null;
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <User className="text-blue-400" size={28} />
        <h1 className="text-2xl font-bold text-white">My Profile</h1>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <div className="flex items-center gap-5 mb-6">
          <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold text-white">
            {user.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user.fullName}</h2>
            <div className="flex items-center gap-2 mt-1">
              <Mail size={14} className="text-slate-500" />
              <span className="text-slate-400 text-sm">{user.email}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Award size={14} className="text-slate-500" />
              <span className={`text-sm px-2 py-0.5 rounded-full ${
                user.role === "admin" ? "bg-purple-900 text-purple-300" : "bg-blue-900 text-blue-300"
              }`}>
                {user.role.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 py-4 border-t border-slate-700">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">{stats.totalIncidents}</div>
            <div className="text-slate-500 text-xs mt-1">Incidents Filed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">{stats.totalEvidence}</div>
            <div className="text-slate-500 text-xs mt-1">Evidence Secured</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-amber-400">{stats.totalDetections}</div>
            <div className="text-slate-500 text-xs mt-1">Scans Performed</div>
          </div>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-3">
        <h3 className="text-white font-semibold">Account Security</h3>
        <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg">
          <div className="flex items-center gap-3">
            <Shield size={16} className="text-green-400" />
            <span className="text-slate-300 text-sm">Password Protection</span>
          </div>
          <span className="text-green-400 text-xs">Active</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg">
          <div className="flex items-center gap-3">
            <Calendar size={16} className="text-blue-400" />
            <span className="text-slate-300 text-sm">Session Token</span>
          </div>
          <span className="text-blue-400 text-xs font-mono">{token?.substring(0, 8)}…</span>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-3">Emergency Resources</h3>
        <div className="space-y-2">
          <a href="tel:1930" className="flex items-center gap-3 p-3 bg-red-950/50 border border-red-800/50 rounded-lg hover:bg-red-950 transition-colors">
            <span className="text-red-400 text-sm font-semibold">📞 Cyber Crime Helpline</span>
            <span className="text-red-300 font-bold ml-auto">1930</span>
          </a>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg hover:bg-slate-700 transition-colors">
            <span className="text-blue-400 text-sm">🌐 Report Online</span>
            <span className="text-slate-500 text-xs ml-auto">cybercrime.gov.in</span>
          </a>
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-red-950 border border-slate-700 hover:border-red-800 text-slate-300 hover:text-red-300 py-3 rounded-xl transition-all"
      >
        <LogOut size={16} />
        Sign Out
      </button>
    </div>
  );
}

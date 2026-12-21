import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import {
  Shield, LayoutDashboard, MessageSquare, Link2, Image, FolderLock,
  FileText, AlertTriangle, Network, BookOpen, Settings, Menu, X,
  ChevronRight, User, Zap
} from "lucide-react";
import EmergencyBanner from "./EmergencyBanner";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Message Scanner", path: "/scan/message", icon: MessageSquare },
  { label: "URL Scanner", path: "/scan/url", icon: Link2 },
  { label: "Image Scanner", path: "/scan/image", icon: Image },
  { label: "Evidence Locker", path: "/evidence", icon: FolderLock },
  { label: "Incidents", path: "/incidents", icon: FileText },
  { label: "ScamTrace", path: "/scamtrace", icon: Network },
  { label: "Awareness", path: "/awareness", icon: BookOpen },
  { label: "Admin Panel", path: "/admin", icon: Settings },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800 h-14 flex items-center px-4 gap-4 sticky top-0 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden text-slate-400 hover:text-white"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className="flex items-center gap-2 mr-auto">
          <Shield className="text-blue-500" size={22} />
          <span className="font-bold text-white text-lg hidden sm:block">
            Cyber<span className="text-blue-500">Shield</span> India
          </span>
        </div>

        <EmergencyBanner compact onClick={() => navigate("/golden-hour")} />

        <button
          onClick={() => navigate("/profile")}
          className="flex items-center gap-2 text-slate-400 hover:text-white"
        >
          <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
            {user?.fullName?.charAt(0).toUpperCase() ?? "U"}
          </div>
          <span className="hidden sm:block text-sm">{user?.fullName?.split(" ")[0]}</span>
        </button>
      </header>

      <div className="flex flex-1">
        <aside
          className={`
            fixed lg:static inset-y-14 left-0 z-40 w-60 bg-slate-900 border-r border-slate-800
            transform transition-transform duration-200 flex flex-col
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          `}
        >
          <nav className="flex-1 py-4 overflow-y-auto">
            {navItems.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm transition-all group
                   ${isActive
                    ? "bg-blue-600 text-white font-medium"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={16} />
                <span>{label}</span>
                <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-800 space-y-2">
            <div
              className="flex items-center gap-2 px-3 py-2 bg-red-600/20 border border-red-600/40 rounded-lg cursor-pointer hover:bg-red-600/30 transition-colors"
              onClick={() => { navigate("/golden-hour"); setSidebarOpen(false); }}
            >
              <AlertTriangle size={14} className="text-red-400" />
              <span className="text-xs text-red-300 font-semibold">Emergency Response</span>
            </div>
            <div
              className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/30 rounded-lg cursor-pointer hover:bg-amber-500/20 transition-colors"
              onClick={() => { navigate("/golden-hour"); setSidebarOpen(false); }}
            >
              <Zap size={14} className="text-amber-400" />
              <span className="text-xs text-amber-400 font-medium">Golden Hour Assist</span>
            </div>
          </div>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

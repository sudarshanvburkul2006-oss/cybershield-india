import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MessageScanner from "./pages/MessageScanner";
import UrlScanner from "./pages/UrlScanner";
import ImageScanner from "./pages/ImageScanner";
import EvidenceLocker from "./pages/EvidenceLocker";
import EvidenceUpload from "./pages/EvidenceUpload";
import EvidenceDetail from "./pages/EvidenceDetail";
import Incidents from "./pages/Incidents";
import CreateIncident from "./pages/CreateIncident";
import IncidentDetail from "./pages/IncidentDetail";
import GoldenHour from "./pages/GoldenHour";
import ScamTrace from "./pages/ScamTrace";
import Awareness from "./pages/Awareness";
import AdminDashboard from "./pages/AdminDashboard";
import Profile from "./pages/Profile";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppInner() {
  const { isAuthenticated } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="scan/message" element={<MessageScanner />} />
          <Route path="scan/url" element={<UrlScanner />} />
          <Route path="scan/image" element={<ImageScanner />} />
          <Route path="evidence" element={<EvidenceLocker />} />
          <Route path="evidence/upload" element={<EvidenceUpload />} />
          <Route path="evidence/:id" element={<EvidenceDetail />} />
          <Route path="incidents" element={<Incidents />} />
          <Route path="incidents/new" element={<CreateIncident />} />
          <Route path="incidents/:id" element={<IncidentDetail />} />
          <Route path="golden-hour" element={<GoldenHour />} />
          <Route path="scamtrace" element={<ScamTrace />} />
          <Route path="awareness" element={<Awareness />} />
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <Toaster />
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <div className="dark">
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </div>
  );
}

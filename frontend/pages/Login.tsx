import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shield, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import backend from "~backend/client";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await backend.auth.login({ email, password });
      login(res.token, res.user);
      navigate("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed. Please check your credentials.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setEmail("demo@cybershield.in");
    setPassword("demo1234");
    setError("");
    setLoading(true);
    try {
      const res = await backend.auth.login({ email: "demo@cybershield.in", password: "demo1234" });
      login(res.token, res.user);
      navigate("/dashboard");
    } catch {
      try {
        const res = await backend.auth.register({ email: "demo@cybershield.in", password: "demo1234", fullName: "Demo User" });
        login(res.token, res.user);
        navigate("/dashboard");
      } catch (err2: unknown) {
        setError(err2 instanceof Error ? err2.message : "Demo login failed.");
        console.error(err2);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="text-blue-500" size={40} />
            <h1 className="text-3xl font-bold text-white">
              Cyber<span className="text-blue-500">Shield</span>
            </h1>
          </div>
          <p className="text-slate-400">AI-Powered Cyber Fraud Prevention</p>
          <p className="text-slate-500 text-sm mt-1">Detect. Protect. Preserve. Respond.</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <h2 className="text-xl font-semibold text-white mb-6">Sign In</h2>

          {error && (
            <div className="flex items-center gap-2 bg-red-950 border border-red-800 text-red-300 rounded-lg p-3 mb-4 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-slate-400 text-sm mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Your password"
                  required
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-3 pr-10 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-4">
            <button
              onClick={handleDemo}
              disabled={loading}
              className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium py-3 rounded-lg transition-colors text-sm"
            >
              Continue with Demo Account
            </button>
          </div>

          <p className="text-center text-slate-500 text-sm mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-blue-400 hover:text-blue-300">
              Sign up
            </Link>
          </p>
        </div>

        <div className="mt-6 bg-amber-950/50 border border-amber-800/50 rounded-xl p-4 text-center">
          <p className="text-amber-300 text-sm font-semibold">🚨 Scammed? Call 1930 Immediately</p>
          <a href="tel:1930" className="text-amber-400 text-xs hover:underline">
            National Cyber Crime Helpline — Available 24/7
          </a>
        </div>
      </div>
    </div>
  );
}

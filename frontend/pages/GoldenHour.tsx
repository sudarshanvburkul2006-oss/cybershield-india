import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  PhoneCall, ExternalLink, AlertTriangle, CheckCircle, Circle,
  Timer, Shield, FileText, Zap, Clock
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "../context/AuthContext";
import backend from "~backend/client";

const EMERGENCY_STEPS = [
  {
    id: 1,
    title: "Call National Cyber Crime Helpline",
    description: "Call 1930 immediately. Available 24/7. Get a complaint reference number. This is the most important step.",
    action: { label: "📞 Call 1930 NOW", href: "tel:1930", type: "call" as const },
    critical: true,
  },
  {
    id: 2,
    title: "File Online Complaint",
    description: "Register at the official National Cyber Crime Reporting Portal for formal documentation.",
    action: { label: "🌐 Open cybercrime.gov.in", href: "https://cybercrime.gov.in", type: "link" as const },
    critical: true,
  },
  {
    id: 3,
    title: "Contact Your Bank Immediately",
    description: "Call your bank's fraud helpline to block transactions and freeze your account. RBI helpline: 14440.",
    action: { label: "📞 RBI Helpline 14440", href: "tel:14440", type: "call" as const },
    critical: true,
  },
  {
    id: 4,
    title: "Preserve All Evidence",
    description: "Take screenshots of all messages, calls, transactions, and scammer profiles. Do NOT delete any evidence.",
    action: null,
    critical: false,
  },
  {
    id: 5,
    title: "Do NOT Share OTP or PIN",
    description: "No matter what anyone tells you — never share OTP, PIN, password, or CVV with anyone over call or message.",
    action: null,
    critical: true,
  },
  {
    id: 6,
    title: "Save Official Acknowledgement",
    description: "Save your complaint number, reference IDs, and any official communication from authorities.",
    action: null,
    critical: false,
  },
  {
    id: 7,
    title: "Upload Evidence to Evidence Locker",
    description: "Securely preserve all digital evidence with SHA-256 integrity verification for future reference.",
    action: { label: "🔒 Open Evidence Locker", href: "/evidence/upload", type: "internal" as const },
    critical: false,
  },
];

function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  return `${mins}m ${secs}s`;
}

export default function GoldenHour() {
  const [activated, setActivated] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [showIncidentForm, setShowIncidentForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [incidentCreated, setIncidentCreated] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [form, setForm] = useState({
    title: "",
    description: "",
    financialLoss: "",
    paymentMethod: "",
    transactionRef: "",
    bankName: "",
    suspiciousPhone: "",
    suspiciousUpi: "",
    suspiciousUrl: "",
  });

  useEffect(() => {
    if (activated) {
      intervalRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [activated]);

  const activateEmergency = () => {
    setActivated(true);
    setElapsed(0);
  };

  const toggleStep = (id: number) => {
    setCompletedSteps(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmitIncident = async () => {
    if (!form.title.trim()) {
      toast({ title: "Title required", description: "Please provide a brief incident title.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await backend.incidents.createIncident({
        userId: String(user?.id ?? 0),
        title: form.title,
        description: form.description || undefined,
        financialLoss: form.financialLoss ? parseFloat(form.financialLoss) : undefined,
        paymentMethod: form.paymentMethod || undefined,
        transactionRef: form.transactionRef || undefined,
        bankName: form.bankName || undefined,
        suspiciousPhone: form.suspiciousPhone || undefined,
        suspiciousUpi: form.suspiciousUpi || undefined,
        suspiciousUrl: form.suspiciousUrl || undefined,
      });
      setIncidentCreated(res.id);
      toast({ title: "Incident created", description: `Case #${res.id} has been filed.` });
    } catch (err: unknown) {
      toast({ title: "Failed to create incident", description: err instanceof Error ? err.message : "Please try again.", variant: "destructive" });
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const urgency = elapsed < 1800 ? "critical" : elapsed < 3600 ? "high" : "moderate";
  const urgencyColor = urgency === "critical" ? "text-red-400" : urgency === "high" ? "text-amber-400" : "text-green-400";

  if (!activated) {
    return (
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Zap className="text-amber-400" size={28} />
            <h1 className="text-2xl font-bold text-white">Golden Hour Emergency Response</h1>
          </div>
          <p className="text-slate-400">The first hour after fraud is critical for fund recovery</p>
        </div>

        <div className="bg-red-950 border-2 border-red-700 rounded-2xl p-10 text-center shadow-2xl shadow-red-950">
          <AlertTriangle className="text-red-400 mx-auto mb-4" size={48} />
          <p className="text-red-200 text-lg mb-2">If you have been defrauded online</p>
          <p className="text-red-300 text-sm mb-8">Act now. Every second increases the risk of permanent fund loss.</p>

          <button
            onClick={activateEmergency}
            className="bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-black py-6 px-12 rounded-2xl text-2xl transition-all transform hover:scale-105 shadow-lg shadow-red-900 border-2 border-red-400"
          >
            🚨 I HAVE BEEN SCAMMED
          </button>

          <p className="text-red-400 text-xs mt-6">
            Pressing this button will start your emergency response timer and show you step-by-step actions.
            <br />This does NOT automatically submit any complaint or contact authorities.
          </p>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
            <Shield size={16} className="text-blue-400" />
            Important Disclaimer
          </h3>
          <p className="text-slate-400 text-sm">
            CyberShield India provides guidance and emergency checklists to help you take the right steps.
            Reporting within the first hour improves recovery chances but does not guarantee fund recovery.
            Only official authorities can take legal action on your behalf.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <a href="tel:1930" className="bg-slate-800 border border-slate-700 hover:border-red-700 rounded-xl p-4 text-center transition-colors">
            <PhoneCall className="text-red-400 mx-auto mb-2" size={24} />
            <p className="text-white font-semibold">Call 1930</p>
            <p className="text-slate-500 text-xs">Cyber Crime Helpline</p>
          </a>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="bg-slate-800 border border-slate-700 hover:border-blue-700 rounded-xl p-4 text-center transition-colors">
            <ExternalLink className="text-blue-400 mx-auto mb-2" size={24} />
            <p className="text-white font-semibold">Report Online</p>
            <p className="text-slate-500 text-xs">cybercrime.gov.in</p>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="bg-red-950 border-2 border-red-700 rounded-xl p-5">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="animate-pulse">
              <AlertTriangle className="text-red-400" size={28} />
            </div>
            <div>
              <p className="text-red-200 font-bold text-lg">EMERGENCY MODE ACTIVE</p>
              <p className="text-red-400 text-sm">Follow all steps below immediately</p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 justify-end">
              <Clock size={16} className={urgencyColor} />
              <span className={`font-mono text-2xl font-bold ${urgencyColor}`}>{formatTime(elapsed)}</span>
            </div>
            <p className="text-slate-500 text-xs">Time elapsed since activation</p>
          </div>
        </div>
        <div className="mt-3 bg-red-900/50 rounded-lg p-3">
          <p className="text-red-300 text-xs">
            ⚠️ Acting quickly improves recovery chances. Reporting within the first hour gives authorities
            the best opportunity to freeze fraudulent transactions. No recovery is guaranteed.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-white font-semibold flex items-center gap-2">
          <Timer size={18} className="text-amber-400" />
          Emergency Checklist ({completedSteps.size}/{EMERGENCY_STEPS.length} completed)
        </h2>

        <div className="w-full bg-slate-700 rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all"
            style={{ width: `${(completedSteps.size / EMERGENCY_STEPS.length) * 100}%` }}
          />
        </div>

        {EMERGENCY_STEPS.map((step) => {
          const done = completedSteps.has(step.id);
          return (
            <div
              key={step.id}
              className={`border rounded-xl p-4 transition-all ${
                done
                  ? "bg-green-950/50 border-green-800"
                  : step.critical
                    ? "bg-red-950/30 border-red-800/60"
                    : "bg-slate-800 border-slate-700"
              }`}
            >
              <div className="flex items-start gap-3">
                <button onClick={() => toggleStep(step.id)} className="shrink-0 mt-0.5">
                  {done
                    ? <CheckCircle size={22} className="text-green-400" />
                    : <Circle size={22} className={step.critical ? "text-red-400" : "text-slate-500"} />
                  }
                </button>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      step.critical ? "bg-red-900 text-red-300" : "bg-slate-700 text-slate-400"
                    }`}>
                      Step {step.id}
                    </span>
                    {step.critical && <span className="text-xs text-red-400 font-semibold">CRITICAL</span>}
                  </div>
                  <p className={`font-semibold mt-1 ${done ? "line-through text-slate-500" : "text-white"}`}>
                    {step.title}
                  </p>
                  <p className="text-slate-400 text-sm mt-1">{step.description}</p>
                  {step.action && !done && (
                    <div className="mt-3">
                      {step.action.type === "internal" ? (
                        <button
                          onClick={() => navigate(step.action!.href)}
                          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2"
                        >
                          {step.action.label}
                        </button>
                      ) : (
                        <a
                          href={step.action.href}
                          target={step.action.type === "link" ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          onClick={() => toggleStep(step.id)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                            step.action.type === "call"
                              ? "bg-red-600 hover:bg-red-500 text-white"
                              : "bg-blue-600 hover:bg-blue-500 text-white"
                          }`}
                        >
                          {step.action.type === "call" ? <PhoneCall size={14} /> : <ExternalLink size={14} />}
                          {step.action.label}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <FileText size={18} className="text-blue-400" />
            Create Incident Report
          </h3>
          <button
            onClick={() => setShowIncidentForm(!showIncidentForm)}
            className="text-sm text-blue-400 hover:text-blue-300"
          >
            {showIncidentForm ? "Hide form" : "Open form"}
          </button>
        </div>

        {incidentCreated && (
          <div className="bg-green-950 border border-green-700 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-2">
              <CheckCircle size={18} className="text-green-400" />
              <div>
                <p className="text-green-300 font-semibold">Incident #CASE-{incidentCreated} created</p>
                <button
                  onClick={() => navigate(`/incidents/${incidentCreated}`)}
                  className="text-green-400 text-sm hover:underline"
                >
                  View incident details →
                </button>
              </div>
            </div>
          </div>
        )}

        {showIncidentForm && !incidentCreated && (
          <div className="space-y-4">
            <p className="text-slate-400 text-sm">
              Fill in what you know. You can save a partial form — do not delay emergency steps to complete this form.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-slate-400 text-xs mb-1">Incident Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. UPI fraud via fake KYC call"
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-400 text-xs mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Describe what happened..."
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Financial Loss (₹)</label>
                <input
                  type="number"
                  value={form.financialLoss}
                  onChange={e => setForm(f => ({ ...f, financialLoss: e.target.value }))}
                  placeholder="e.g. 50000"
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Payment Method</label>
                <select
                  value={form.paymentMethod}
                  onChange={e => setForm(f => ({ ...f, paymentMethod: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select method</option>
                  <option value="UPI">UPI</option>
                  <option value="NEFT/RTGS">NEFT/RTGS</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Crypto">Cryptocurrency</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Transaction Reference</label>
                <input
                  type="text"
                  value={form.transactionRef}
                  onChange={e => setForm(f => ({ ...f, transactionRef: e.target.value }))}
                  placeholder="UTR / Txn ID"
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Bank / Payment Provider</label>
                <input
                  type="text"
                  value={form.bankName}
                  onChange={e => setForm(f => ({ ...f, bankName: e.target.value }))}
                  placeholder="e.g. SBI, HDFC, PhonePe"
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Suspicious Phone Number</label>
                <input
                  type="text"
                  value={form.suspiciousPhone}
                  onChange={e => setForm(f => ({ ...f, suspiciousPhone: e.target.value }))}
                  placeholder="e.g. 9876543210"
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs mb-1">Suspicious UPI ID</label>
                <input
                  type="text"
                  value={form.suspiciousUpi}
                  onChange={e => setForm(f => ({ ...f, suspiciousUpi: e.target.value }))}
                  placeholder="e.g. scammer@paytm"
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-400 text-xs mb-1">Suspicious URL</label>
                <input
                  type="text"
                  value={form.suspiciousUrl}
                  onChange={e => setForm(f => ({ ...f, suspiciousUrl: e.target.value }))}
                  placeholder="e.g. http://fake-kyc.xyz"
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <button
              onClick={handleSubmitIncident}
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              {submitting ? "Filing Incident..." : "File Incident Report"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

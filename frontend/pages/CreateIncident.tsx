import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, ArrowLeft, Save, AlertTriangle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

export default function CreateIncident() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    incidentDate: "",
    financialLoss: "",
    paymentMethod: "",
    transactionRef: "",
    bankName: "",
    suspiciousPhone: "",
    suspiciousUpi: "",
    suspiciousUrl: "",
  });

  const set = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));

  const submit = async () => {
    if (!form.title.trim()) {
      toast({ title: "Title required", description: "Please enter a title for the incident.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const result = await backend.incidents.createIncident({
        userId: "demo_user",
        title: form.title,
        description: form.description || undefined,
        incidentDate: form.incidentDate || undefined,
        financialLoss: form.financialLoss ? parseFloat(form.financialLoss) : undefined,
        paymentMethod: form.paymentMethod || undefined,
        transactionRef: form.transactionRef || undefined,
        bankName: form.bankName || undefined,
        suspiciousPhone: form.suspiciousPhone || undefined,
        suspiciousUpi: form.suspiciousUpi || undefined,
        suspiciousUrl: form.suspiciousUrl || undefined,
      });
      toast({ title: "Incident reported", description: `Incident #${result.id} created successfully.` });
      navigate(`/incidents/${result.id}`);
    } catch (err) {
      console.error(err);
      toast({ title: "Failed to create incident", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const Field = ({ label, field, type = "text", placeholder = "" }: { label: string; field: string; type?: string; placeholder?: string }) => (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">{label}</label>
      <input
        type={type}
        value={(form as Record<string, string>)[field]}
        onChange={e => set(field, e.target.value)}
        placeholder={placeholder}
        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
      />
    </div>
  );

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <button onClick={() => navigate("/incidents")} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
        <ArrowLeft size={16} /> Back to Incidents
      </button>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center">
          <FileText size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Report Cyber Incident</h1>
          <p className="text-slate-400 text-sm">Document all details for official investigation</p>
        </div>
      </div>

      <div className="bg-amber-950 border border-amber-700 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-amber-300 font-medium text-sm">If this is an emergency</p>
          <p className="text-amber-400 text-sm">Call <strong>1930</strong> immediately or visit the <button onClick={() => navigate("/golden-hour")} className="underline">Golden Hour Response</button> page.</p>
        </div>
      </div>

      {/* Basic Info */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
        <h2 className="font-semibold text-white">Incident Details</h2>
        <Field label="Incident Title *" field="title" placeholder="e.g., Fake KYC call, UPI fraud, Phishing website..." />
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
          <textarea
            value={form.description}
            onChange={e => set("description", e.target.value)}
            placeholder="Describe what happened in detail..."
            rows={4}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-slate-100 placeholder-slate-500 resize-none focus:outline-none focus:border-blue-500"
          />
        </div>
        <Field label="Date of Incident" field="incidentDate" type="datetime-local" />
      </div>

      {/* Financial Info */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
        <h2 className="font-semibold text-white">Financial Information</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Financial Loss (₹)" field="financialLoss" type="number" placeholder="Amount lost in rupees" />
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Payment Method</label>
            <select
              value={form.paymentMethod}
              onChange={e => set("paymentMethod", e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-blue-500"
            >
              <option value="">Select method</option>
              <option value="upi">UPI</option>
              <option value="netbanking">Net Banking</option>
              <option value="debit_card">Debit Card</option>
              <option value="credit_card">Credit Card</option>
              <option value="crypto">Cryptocurrency</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="other">Other</option>
            </select>
          </div>
          <Field label="Transaction Reference" field="transactionRef" placeholder="UTR, transaction ID..." />
          <Field label="Bank Name" field="bankName" placeholder="SBI, HDFC, ICICI..." />
        </div>
      </div>

      {/* Suspicious Indicators */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
        <h2 className="font-semibold text-white">Suspicious Indicators</h2>
        <Field label="Suspicious Phone Number" field="suspiciousPhone" placeholder="+91 98765 43210" />
        <Field label="Suspicious UPI ID" field="suspiciousUpi" placeholder="fraudster@upi" />
        <Field label="Suspicious URL/Website" field="suspiciousUrl" placeholder="https://fake-site.xyz" />
      </div>

      <div className="flex gap-3 justify-end">
        <button onClick={() => navigate("/incidents")} className="px-6 py-2 text-slate-400 hover:text-white transition-colors">
          Cancel
        </button>
        <button
          onClick={submit}
          disabled={submitting}
          className="bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white px-8 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <Save size={16} />
          {submitting ? "Submitting..." : "Report Incident"}
        </button>
      </div>
    </div>
  );
}

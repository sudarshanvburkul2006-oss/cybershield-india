import { useState } from "react";
import { Network, Search, AlertTriangle, CheckCircle, Circle, ExternalLink } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import backend from "~backend/client";

type IndicatorType = "phone" | "upi" | "url" | "email";

interface GraphNode {
  id: string;
  label: string;
  type: string;
  x?: number;
  y?: number;
}

interface GraphEdge {
  source: string;
  target: string;
  label: string;
}

interface AnalysisResult {
  indicator: { type: string; value: string; reportCount: number; verified: boolean };
  relatedIncidents: Array<{ id: number; title: string; createdAt: string }>;
  connectedIndicators: Array<{ type: string; value: string; reportCount: number }>;
  riskAssessment: string;
  graphData: { nodes: GraphNode[]; edges: GraphEdge[] };
}

function GraphVisualization({ nodes, edges }: { nodes: GraphNode[]; edges: GraphEdge[] }) {
  const width = 600;
  const height = 300;
  const cx = width / 2;
  const cy = height / 2;

  const positioned = nodes.map((node, i) => {
    if (i === 0) return { ...node, x: cx, y: cy };
    const angle = ((i - 1) / (nodes.length - 1)) * 2 * Math.PI;
    return {
      ...node,
      x: cx + Math.cos(angle) * 120,
      y: cy + Math.sin(angle) * 100,
    };
  });

  const posMap = new Map(positioned.map(n => [n.id, n]));

  const typeColor = (type: string) => {
    switch (type) {
      case "incident": return "#ef4444";
      case "phone": return "#3b82f6";
      case "upi": return "#8b5cf6";
      case "url": return "#f59e0b";
      case "email": return "#10b981";
      default: return "#64748b";
    }
  };

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-64 bg-slate-900 rounded-xl border border-slate-700">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
        </marker>
      </defs>
      {edges.map((edge, i) => {
        const src = posMap.get(edge.source);
        const tgt = posMap.get(edge.target);
        if (!src || !tgt) return null;
        return (
          <g key={i}>
            <line
              x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
              stroke="#475569" strokeWidth={1.5} markerEnd="url(#arrow)"
            />
            <text x={(src.x! + tgt.x!) / 2} y={(src.y! + tgt.y!) / 2 - 4} fill="#94a3b8" fontSize={9} textAnchor="middle">
              {edge.label}
            </text>
          </g>
        );
      })}
      {positioned.map((node) => (
        <g key={node.id}>
          <circle cx={node.x} cy={node.y} r={20} fill={typeColor(node.type)} opacity={0.9} />
          <text x={node.x} y={node.y! + 4} fill="white" fontSize={9} textAnchor="middle" fontWeight="bold">
            {node.type.substring(0, 3).toUpperCase()}
          </text>
          <text x={node.x} y={node.y! + 32} fill="#94a3b8" fontSize={8} textAnchor="middle">
            {node.label.length > 14 ? node.label.substring(0, 14) + "…" : node.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function ScamTrace() {
  const [indicatorType, setIndicatorType] = useState<IndicatorType>("phone");
  const [indicatorValue, setIndicatorValue] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const placeholders: Record<IndicatorType, string> = {
    phone: "e.g. 9876543210",
    upi: "e.g. suspect@paytm",
    url: "e.g. https://fake-kyc.xyz",
    email: "e.g. scammer@gmail.com",
  };

  const analyze = async () => {
    if (!indicatorValue.trim()) {
      toast({ title: "Input required", description: "Please enter an indicator to analyze.", variant: "destructive" });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const data = await backend.graph.analyzeIndicator({ indicatorType, indicatorValue: indicatorValue.trim() });
      setResult(data as AnalysisResult);
    } catch (err: unknown) {
      toast({ title: "Analysis failed", description: err instanceof Error ? err.message : "Could not analyze indicator.", variant: "destructive" });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Network className="text-purple-400" size={28} />
        <div>
          <h1 className="text-2xl font-bold text-white">ScamTrace Intelligence</h1>
          <p className="text-slate-400 text-sm">Graph-based fraud network analysis</p>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
        <div className="grid sm:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-slate-400 text-sm mb-1.5">Indicator Type</label>
            <select
              value={indicatorType}
              onChange={e => setIndicatorType(e.target.value as IndicatorType)}
              className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="phone">Phone Number</option>
              <option value="upi">UPI ID</option>
              <option value="url">URL / Domain</option>
              <option value="email">Email Address</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-400 text-sm mb-1.5">Indicator Value</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={indicatorValue}
                onChange={e => setIndicatorValue(e.target.value)}
                onKeyDown={e => e.key === "Enter" && analyze()}
                placeholder={placeholders[indicatorType]}
                className="flex-1 bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={analyze}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors flex items-center gap-2"
              >
                <Search size={16} />
                {loading ? "Analyzing..." : "Trace"}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 rounded-lg p-3 text-xs text-slate-500">
          ⚠️ Note: Results are based on community reports. Indicators are not verified by law enforcement.
          An indicator appearing in reports does not establish guilt.
        </div>
      </div>

      {result && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <div className="text-slate-400 text-xs mb-1">Report Count</div>
              <div className="text-3xl font-bold text-purple-400">{result.indicator.reportCount}</div>
              <div className="text-slate-500 text-xs mt-1">times reported</div>
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <div className="text-slate-400 text-xs mb-1">Verification Status</div>
              <div className={`flex items-center gap-2 mt-1 ${result.indicator.verified ? "text-green-400" : "text-amber-400"}`}>
                {result.indicator.verified ? <CheckCircle size={20} /> : <Circle size={20} />}
                <span className="font-semibold">{result.indicator.verified ? "Verified" : "Unverified"}</span>
              </div>
              <div className="text-slate-500 text-xs mt-1">community report</div>
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <div className="text-slate-400 text-xs mb-1">Connected Incidents</div>
              <div className="text-3xl font-bold text-red-400">{result.relatedIncidents.length}</div>
              <div className="text-slate-500 text-xs mt-1">incidents linked</div>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-3">Risk Assessment</h3>
            <p className="text-slate-300 text-sm">{result.riskAssessment}</p>
          </div>

          {result.graphData.nodes.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h3 className="text-white font-semibold mb-4">Relationship Graph</h3>
              <GraphVisualization nodes={result.graphData.nodes} edges={result.graphData.edges} />
              <div className="flex flex-wrap gap-3 mt-3">
                {[
                  { color: "bg-red-500", label: "Incident" },
                  { color: "bg-blue-500", label: "Phone" },
                  { color: "bg-purple-500", label: "UPI" },
                  { color: "bg-amber-500", label: "URL" },
                  { color: "bg-green-500", label: "Email" },
                ].map(({ color, label }) => (
                  <div key={label} className="flex items-center gap-1.5 text-xs text-slate-400">
                    <div className={`w-3 h-3 rounded-full ${color}`} />
                    {label}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.relatedIncidents.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h3 className="text-white font-semibold mb-4">Related Incidents</h3>
              <div className="space-y-2">
                {result.relatedIncidents.map(inc => (
                  <div key={inc.id} className="flex items-center justify-between p-3 bg-slate-900 rounded-lg">
                    <div>
                      <p className="text-slate-200 text-sm font-medium">{inc.title}</p>
                      <p className="text-slate-500 text-xs">{new Date(inc.createdAt).toLocaleString("en-IN")}</p>
                    </div>
                    <span className="text-xs text-slate-500">#{inc.id}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.connectedIndicators.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h3 className="text-white font-semibold mb-4">Connected Indicators</h3>
              <div className="space-y-2">
                {result.connectedIndicators.map((ind, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-900 rounded-lg">
                    <div>
                      <span className="text-xs text-purple-400 uppercase font-medium mr-2">{ind.type}</span>
                      <span className="text-slate-200 text-sm font-mono">{ind.value}</span>
                    </div>
                    <span className="text-xs text-amber-400">{ind.reportCount} reports</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!result && !loading && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 text-center">
          <Network size={48} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">Enter a phone number, UPI ID, URL, or email to trace its fraud network connections.</p>
          <p className="text-slate-600 text-sm mt-2">Try: 9876543210 or fake-kyc.xyz</p>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { BookOpen, ChevronDown, ChevronUp, AlertTriangle, Shield, Phone } from "lucide-react";
import backend from "~backend/client";

interface Topic {
  id: string;
  title: string;
  category: string;
  description: string;
  warningSigns: string[];
  example: string;
  howToProtect: string[];
  ifAffected: string[];
}

const categoryColors: Record<string, string> = {
  impersonation: "text-red-400 bg-red-950/50 border-red-800/50",
  financial: "text-amber-400 bg-amber-950/50 border-amber-800/50",
  identity: "text-purple-400 bg-purple-950/50 border-purple-800/50",
  malware: "text-orange-400 bg-orange-950/50 border-orange-800/50",
  phishing: "text-blue-400 bg-blue-950/50 border-blue-800/50",
};

function TopicCard({ topic }: { topic: Topic }) {
  const [expanded, setExpanded] = useState(false);
  const colorClass = categoryColors[topic.category] || "text-slate-400 bg-slate-800 border-slate-700";

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden transition-all">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-5 text-left hover:bg-slate-750 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${colorClass}`}>
              {topic.category.toUpperCase()}
            </span>
            <h3 className="text-white font-semibold">{topic.title}</h3>
          </div>
          {expanded ? (
            <ChevronUp size={18} className="text-slate-400 shrink-0" />
          ) : (
            <ChevronDown size={18} className="text-slate-400 shrink-0" />
          )}
        </div>
        <p className="text-slate-400 text-sm mt-2">{topic.description}</p>
      </button>

      {expanded && (
        <div className="border-t border-slate-700 p-5 space-y-5">
          <div>
            <h4 className="text-amber-400 font-semibold text-sm flex items-center gap-2 mb-3">
              <AlertTriangle size={14} />
              Warning Signs
            </h4>
            <ul className="space-y-1.5">
              {topic.warningSigns.map((sign, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                  <span className="text-amber-500 mt-0.5">•</span>
                  {sign}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-blue-400 font-semibold text-sm mb-2">Real Example</h4>
            <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
              <p className="text-slate-300 text-sm italic">"{topic.example}"</p>
            </div>
          </div>

          <div>
            <h4 className="text-green-400 font-semibold text-sm flex items-center gap-2 mb-3">
              <Shield size={14} />
              How to Stay Protected
            </h4>
            <ul className="space-y-1.5">
              {topic.howToProtect.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                  <span className="text-green-500 mt-0.5">✓</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-red-400 font-semibold text-sm flex items-center gap-2 mb-3">
              <Phone size={14} />
              If You Are Affected
            </h4>
            <ul className="space-y-1.5">
              {topic.ifAffected.map((step, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                  <span className="text-red-400 font-bold mt-0.5">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Awareness() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    backend.awareness.getTopics().then(data => {
      setTopics(data.topics);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <BookOpen className="text-blue-400" size={28} />
        <div>
          <h1 className="text-2xl font-bold text-white">Cyber Awareness Hub</h1>
          <p className="text-slate-400 text-sm">Learn to recognize and avoid cyber fraud in India</p>
        </div>
      </div>

      <div className="bg-blue-950 border border-blue-800 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <Shield className="text-blue-400 shrink-0 mt-0.5" size={20} />
          <div>
            <p className="text-blue-200 font-semibold">Knowledge is your first line of defence</p>
            <p className="text-blue-300 text-sm mt-1">
              Understanding how scammers operate is the most effective way to protect yourself and your family.
              Click any topic below to learn more.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Loading awareness content...</div>
      ) : (
        <div className="space-y-3">
          {topics.map(topic => (
            <TopicCard key={topic.id} topic={topic} />
          ))}
        </div>
      )}

      <div className="bg-red-950 border border-red-800 rounded-xl p-5 text-center">
        <p className="text-red-200 font-semibold text-lg mb-2">If you have been scammed</p>
        <p className="text-red-300 text-sm mb-4">Call the National Cyber Crime Helpline immediately</p>
        <a
          href="tel:1930"
          className="inline-block bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-8 rounded-xl transition-colors text-lg"
        >
          📞 Call 1930
        </a>
        <p className="text-red-400 text-xs mt-3">Available 24/7 • Free of charge</p>
      </div>
    </div>
  );
}

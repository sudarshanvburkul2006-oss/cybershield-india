interface EmergencyBannerProps {
  compact?: boolean;
  onClick?: () => void;
}

export default function EmergencyBanner({ compact = false, onClick }: EmergencyBannerProps) {
  if (compact) {
    return (
      <button
        onClick={onClick}
        className="bg-red-600 hover:bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg animate-pulse transition-colors"
      >
        🚨 SCAMMED?
      </button>
    );
  }

  return (
    <div className="bg-red-950 border border-red-700 rounded-xl p-6 text-center">
      <p className="text-red-300 text-sm mb-3">If you have been scammed, act immediately.</p>
      <button
        onClick={onClick}
        className="bg-red-600 hover:bg-red-500 text-white font-bold py-4 px-10 rounded-xl text-xl transition-all transform hover:scale-105 shadow-lg shadow-red-900"
      >
        🚨 I HAVE BEEN SCAMMED — HELP ME NOW
      </button>
      <p className="text-red-400 text-xs mt-3">Every minute matters. The Golden Hour is critical.</p>
    </div>
  );
}

/**
 * Stat card for summary metrics.
 */
export default function StatCard({ icon: Icon, label, value, trend, trendLabel, color = 'accent' }) {
  const colors = {
    accent: 'text-[#66FCF1] bg-[#66FCF1]/10 border border-[#45A29E]/40',
    emerald: 'text-emerald-300 bg-emerald-500/10 border border-emerald-500/20',
    amber: 'text-amber-300 bg-amber-500/10 border border-amber-500/20',
    rose: 'text-rose-300 bg-rose-500/10 border border-rose-500/20',
    sky: 'text-sky-300 bg-sky-500/10 border border-sky-500/20',
  };

  return (
    <div className="bg-[#1F2833]/50 backdrop-blur-md border border-[var(--border)] hover:border-[#45A29E]/45 rounded-2xl p-5 shadow-xl shadow-black/25 transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-medium ${trend >= 0 ? 'text-[#66FCF1]' : 'text-red-400'}`}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
        <p className="text-sm text-[#C5C6C7] mt-0.5">{label}</p>
      </div>
      {trendLabel && <p className="text-xs text-[#C5C6C7]/60 mt-2">{trendLabel}</p>}
    </div>
  );
}


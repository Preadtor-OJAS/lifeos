/**
 * Stat card for summary metrics.
 */
export default function StatCard({ icon: Icon, label, value, trend, trendLabel, color = 'accent' }) {
  const colors = {
    accent: 'text-accent-400 bg-accent-500/10',
    emerald: 'text-emerald-400 bg-emerald-500/10',
    amber: 'text-amber-400 bg-amber-500/10',
    rose: 'text-rose-400 bg-rose-500/10',
    sky: 'text-sky-400 bg-sky-500/10',
  };

  return (
    <div className="bg-dark-800/60 backdrop-blur-sm border border-dark-700/50 rounded-2xl p-5">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-medium ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold text-gray-50">{value}</p>
        <p className="text-sm text-gray-400 mt-0.5">{label}</p>
      </div>
      {trendLabel && <p className="text-xs text-gray-500 mt-2">{trendLabel}</p>}
    </div>
  );
}


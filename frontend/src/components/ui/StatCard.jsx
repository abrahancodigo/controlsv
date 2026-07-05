import SparkLine from '../charts/SparkLine'

export default function StatCard({ label, value, icon: Icon, color = 'blue', trend, sparklineData = [], subtitle }) {
  const gradients = {
    blue: 'from-blue-500 to-blue-700 shadow-blue-500/25',
    green: 'from-emerald-500 to-emerald-700 shadow-emerald-500/25',
    yellow: 'from-amber-500 to-amber-700 shadow-amber-500/25',
    red: 'from-rose-500 to-rose-700 shadow-rose-500/25',
    purple: 'from-violet-500 to-violet-700 shadow-violet-500/25',
    cyan: 'from-cyan-500 to-cyan-700 shadow-cyan-500/25',
    slate: 'from-slate-500 to-slate-700 shadow-slate-500/25',
  }

  const lightBg = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
    yellow: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
    red: 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400',
    purple: 'bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400',
    cyan: 'bg-cyan-50 dark:bg-cyan-900/20 text-cyan-600 dark:text-cyan-400',
    slate: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
  }

  const trendColor = trend && trend >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
  const trendIcon = trend && trend >= 0 ? '↑' : trend && trend < 0 ? '↓' : null

  return (
    <div className="card group hover:shadow-md dark:hover:shadow-slate-900/50 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1 tracking-tight">{value}</p>
          {subtitle && <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-lg ${gradients[color]}`}>
          {Icon && <Icon size={22} className="text-white" />}
        </div>
      </div>
      <div className="flex items-end justify-between gap-3">
        {trend !== undefined && trend !== null ? (
          <span className={`text-xs font-medium ${trendColor}`}>
            {trendIcon} {Math.abs(trend)}% vs mes anterior
          </span>
        ) : (
          <span />
        )}
        <div className="w-20 h-8">
          <SparkLine data={sparklineData} color={color === 'slate' ? '#64748b' : undefined} />
        </div>
      </div>
    </div>
  )
}

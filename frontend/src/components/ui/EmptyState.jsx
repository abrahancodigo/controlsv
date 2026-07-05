export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="text-center py-16 animate-fadeIn">
      {Icon && (
        <div className="mx-auto w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
          <Icon size={28} className="text-slate-400 dark:text-slate-500" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-1">{title}</h3>
      {message && <p className="text-slate-500 dark:text-slate-400 mb-5 max-w-sm mx-auto">{message}</p>}
      {action}
    </div>
  )
}

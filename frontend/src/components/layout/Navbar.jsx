import { Menu, Building2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCompany } from '../../context/CompanyContext'
import { roleLabel } from '../../utils/format'
import ThemeToggle from '../../components/ui/ThemeToggle'

export default function Navbar({ onMenu }) {
  const { user } = useAuth()
  const { selectedCompanyId, setSelectedCompanyId, companies } = useCompany()
  const isSuperAdmin = user?.role === 'superadmin'

  return (
    <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-20 transition-colors">
      <div className="flex items-center gap-3">
        <button onClick={onMenu} className="md:hidden btn-ghost p-2"><Menu size={20} /></button>
        <div>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Control de Flota</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Bienvenido, {user?.displayName}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        {isSuperAdmin && (
          <div className="hidden sm:flex items-center gap-2 bg-slate-100 dark:bg-slate-800 rounded-xl px-3 py-2">
            <Building2 size={16} className="text-slate-500 dark:text-slate-400" />
            <select
              className="bg-transparent text-sm text-slate-700 dark:text-slate-200 focus:outline-none"
              style={{ width: 200 }}
              value={selectedCompanyId || ''}
              onChange={(e) => setSelectedCompanyId(e.target.value || null)}
            >
              <option value="">— Todas las empresas —</option>
              {companies.filter((c) => c.active !== false).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        )}
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{user?.displayName}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{roleLabel(user?.role)}</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-semibold uppercase shadow-md shadow-brand-500/20">
          {user?.displayName?.[0] || 'U'}
        </div>
      </div>
    </header>
  )
}

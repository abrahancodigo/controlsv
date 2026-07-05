import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Building2, Car, UserSquare, Wrench, Boxes, Fuel, DollarSign, FileText, LogOut, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { section: 'Principal', items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    section: 'Operación',
    items: [
      { to: '/vehicles', label: 'Vehículos', icon: Car },
      { to: '/drivers', label: 'Conductores', icon: UserSquare },
      { to: '/assignments', label: 'Asignaciones', icon: Users },
      { to: '/maintenance', label: 'Mantenimientos', icon: Wrench },
      { to: '/fuel', label: 'Combustible', icon: Fuel },
      { to: '/inventory', label: 'Inventario', icon: Boxes },
      { to: '/costs', label: 'Costos', icon: DollarSign },
    ],
  },
  { section: 'Análisis', items: [{ to: '/reports', label: 'Reportes', icon: FileText }] },
  { section: 'Administración', items: [{ to: '/admin/companies', label: 'Empresas', icon: Building2 }, { to: '/admin/users', label: 'Usuarios', icon: Users }], roles: ['superadmin', 'company_admin'] },
]

export default function Sidebar({ open, onClose, collapsed, onToggleCollapse }) {
  const { user, hasRole, signOut } = useAuth()
  const [hovered, setHovered] = useState(false)

  const isCollapsed = collapsed && !hovered

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden" onClick={onClose} />}
      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`fixed md:static inset-y-0 left-0 z-40 transform ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} transition-all duration-300 ease-in-out flex flex-col bg-slate-900 text-slate-300 border-r border-slate-800 ${isCollapsed ? 'md:w-20' : 'md:w-64'}`}
        style={{ width: isCollapsed ? 80 : 256 }}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="min-w-[2.25rem] h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center font-bold text-white shadow-lg shadow-brand-500/20">C</div>
            {!isCollapsed && (
              <div className="animate-slideIn">
                <h1 className="text-white font-bold text-lg leading-tight whitespace-nowrap">ControlSV</h1>
                <p className="text-xs text-slate-400 whitespace-nowrap">Mantenimiento vehicular</p>
              </div>
            )}
          </div>
          <button
            onClick={onToggleCollapse}
            className="hidden md:flex items-center justify-center w-7 h-7 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {navItems.map((group) => {
            if (group.roles && !hasRole(group.roles)) return null
            return (
              <div key={group.section} className={`${isCollapsed ? 'px-0' : ''}`}>
                {!isCollapsed && (
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-2 px-2 font-semibold">{group.section}</p>
                )}
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm transition-all duration-200 ${
                        isCollapsed ? 'justify-center' : ''
                      } ${
                        isActive
                          ? 'bg-gradient-to-r from-brand-600 to-brand-700 text-white shadow-md shadow-brand-900/20'
                          : 'hover:bg-slate-800 text-slate-400 hover:text-slate-100'
                      }`
                    }
                  >
                    <item.icon size={20} className="min-w-[20px]" />
                    {!isCollapsed && <span className="whitespace-nowrap animate-slideIn">{item.label}</span>}
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>

        <div className={`p-4 border-t border-slate-800 ${isCollapsed ? 'px-2' : ''}`}>
          {!isCollapsed && <div className="text-xs text-slate-400 mb-3 truncate px-1">{user?.email}</div>}
          <button
            onClick={signOut}
            className={`flex items-center gap-2 text-sm text-red-300 hover:text-red-200 hover:bg-red-500/10 rounded-xl px-3 py-2 transition-colors w-full ${isCollapsed ? 'justify-center px-2' : ''}`}
          >
            <LogOut size={18} />
            {!isCollapsed && <span>Cerrar sesión</span>}
          </button>
        </div>
      </aside>
    </>
  )
}

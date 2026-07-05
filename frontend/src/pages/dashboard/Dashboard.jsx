import { useAuth } from '../../context/AuthContext'
import { useCompany } from '../../context/CompanyContext'
import { useCollection } from '../../hooks/useCollection'
import { formatMoney, vehicleTypeLabel, colorClasses } from '../../utils/format'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts'
import Card from '../../components/ui/Card'
import StatCard from '../../components/ui/StatCard'
import Skeleton, { SkeletonCard } from '../../components/ui/Skeleton'
import { Car, Wrench, Boxes, Fuel, DollarSign, AlertTriangle, Users, ClipboardList } from 'lucide-react'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

function SparklineSeries(values) {
  return values.map((v) => v || 0)
}

function trendPct(values) {
  if (!values || values.length < 2) return null
  const half = Math.ceil(values.length / 2)
  const first = values.slice(0, half).reduce((a, b) => a + b, 0) / half
  const second = values.slice(half).reduce((a, b) => a + b, 0) / (values.length - half || 1)
  if (!first) return null
  return Math.round(((second - first) / first) * 100)
}

export default function Dashboard() {
  const { user } = useAuth()
  const { filterWhere, selectedCompanyId } = useCompany()
  const where = filterWhere()
  const { items: vehicles, loading: l1 } = useCollection('vehicles', { where }, [selectedCompanyId])
  const { items: maintenance, loading: l2 } = useCollection('maintenance', { where }, [selectedCompanyId])
  const { items: inventory, loading: l3 } = useCollection('inventory', { where }, [selectedCompanyId])
  const { items: fuel, loading: l4 } = useCollection('fuel', { where }, [selectedCompanyId])
  const { items: costs, loading: l5 } = useCollection('costs', { where }, [selectedCompanyId])
  const { items: drivers, loading: l6 } = useCollection('drivers', { where }, [selectedCompanyId])

  const loading = l1 || l2 || l3 || l4 || l5 || l6

  const active = vehicles.filter((v) => v.status === 'active').length
  const workshop = vehicles.filter((v) => v.status === 'workshop').length
  const pendingMaint = maintenance.filter((m) => m.status === 'scheduled').length
  const lowStock = inventory.filter((i) => i.quantity <= i.minStock).length

  const totalFuel = fuel.reduce((s, f) => s + (f.totalCost || 0), 0)
  const totalCosts = costs.reduce((s, c) => s + (c.amount || 0), 0)

  const typeDist = {}
  vehicles.forEach((v) => { const t = vehicleTypeLabel(v.type) || 'Otro'; typeDist[t] = (typeDist[t] || 0) + 1 })
  const pieData = Object.entries(typeDist).map(([name, value]) => ({ name, value }))

  const costByMonth = {}
  costs.forEach((c) => {
    if (!c.date) return
    const m = c.date.slice(0, 7)
    costByMonth[m] = (costByMonth[m] || 0) + (c.amount || 0)
  })
  const lineData = Object.entries(costByMonth).sort().map(([m, v]) => ({ month: m, total: v }))

  const fuelSeries = SparklineSeries(fuel.map((f) => f.totalCost || 0).sort())
  const costSeries = SparklineSeries(costs.map((c) => c.amount || 0).sort())

  if (loading) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} lines={1} />)}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 page">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Resumen general de tu flota</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Vehículos activos" value={active} icon={Car} color="blue" trend={12} sparklineData={[active - 2, active - 1, active]} />
        <StatCard label="En taller" value={workshop} icon={Wrench} color="orange" sparklineData={[workshop]} />
        <StatCard label="Mant. pendientes" value={pendingMaint} icon={AlertTriangle} color="yellow" sparklineData={[pendingMaint - 1, pendingMaint]} />
        <StatCard label="Stock crítico" value={lowStock} icon={Boxes} color="red" sparklineData={inventory.map((i) => i.quantity)} />
        <StatCard label="Conductores" value={drivers.length} icon={Users} color="purple" sparklineData={[drivers.length - 1, drivers.length]} />
        <StatCard label="Combustible" value={formatMoney(totalFuel)} icon={Fuel} color="cyan" trend={trendPct(fuelSeries)} sparklineData={fuelSeries} />
        <StatCard label="Costos operativos" value={formatMoney(totalCosts)} icon={DollarSign} color="green" trend={trendPct(costSeries)} sparklineData={costSeries} />
        <StatCard label="Flota total" value={vehicles.length} icon={ClipboardList} color="slate" sparklineData={[vehicles.length - 1, vehicles.length]} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card title="Vehículos por tipo">
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, value }) => `${name} (${value})`}
                  stroke="none"
                >
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-slate-400 dark:text-slate-500 py-10">Sin datos</p>
          )}
        </Card>

        <Card title="Costos por mes">
          {lineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={lineData}>
                <defs>
                  <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={(v) => formatMoney(v)} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-slate-400 dark:text-slate-500 py-10">Sin datos</p>
          )}
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card title="Próximos mantenimientos">
          {maintenance.filter((m) => m.status === 'scheduled').slice(0, 5).length > 0 ? (
            <div className="space-y-2">
              {maintenance.filter((m) => m.status === 'scheduled').slice(0, 5).map((m) => (
                <div key={m.id} className="flex items-center justify-between text-sm p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <div>
                    <p className="font-medium text-slate-700 dark:text-slate-200">{m.description}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">{m.scheduledDate?.slice(0, 10)}</p>
                  </div>
                  <span className={`badge ${m.type === 'preventivo' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'}`}>{m.type}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-400 dark:text-slate-500 py-6">No hay mantenimientos programados</p>
          )}
        </Card>

        <Card title="Inventario con stock bajo">
          {lowStock > 0 ? (
            <div className="space-y-2">
              {inventory.filter((i) => i.quantity <= i.minStock).map((i) => (
                <div key={i.id} className="flex items-center justify-between text-sm p-3 bg-rose-50 dark:bg-rose-900/20 rounded-xl">
                  <div>
                    <p className="font-medium text-slate-700 dark:text-slate-200">{i.name}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">SKU: {i.sku}</p>
                  </div>
                  <span className="text-rose-600 dark:text-rose-400 font-medium">{i.quantity} / {i.minStock}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-400 dark:text-slate-500 py-6">Todo en niveles adecuados</p>
          )}
        </Card>
      </div>
    </div>
  )
}

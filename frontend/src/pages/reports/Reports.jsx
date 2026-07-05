import { useState, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { Select } from '../../components/ui/Input'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts'
import { formatMoney, formatDate, vehicleTypeLabel } from '../../utils/format'
import { FileSpreadsheet, FileText } from 'lucide-react'
import { exportToExcel, exportToPDF, fmtMoney, fmtDate } from '../../utils/exports'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export default function Reports() {
  const { user } = useAuth()
  const companyId = user?.role === 'superadmin' ? null : user?.companyId
  const where = companyId ? [['companyId', '==', companyId]] : []
  const { items: vehicles } = useCollection('vehicles', { where }, [companyId])
  const { items: maintenance } = useCollection('maintenance', { where }, [companyId])
  const { items: fuel } = useCollection('fuel', { where }, [companyId])
  const { items: costs } = useCollection('costs', { where }, [companyId])

  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [vehicleFilter, setVehicleFilter] = useState('')

  const filtered = useMemo(() => {
    const inRange = (date) => (!from || (date || '') >= from) && (!to || (date || '') <= to)
    const byVehicle = (vid) => !vehicleFilter || vid === vehicleFilter
    return {
      costs: costs.filter((c) => inRange(c.date) && byVehicle(c.vehicleId)),
      maintenance: maintenance.filter((m) => inRange(m.scheduledDate) && byVehicle(m.vehicleId)),
      fuel: fuel.filter((f) => inRange(f.date) && byVehicle(f.vehicleId)),
    }
  }, [costs, maintenance, fuel, from, to, vehicleFilter])

  const totalCosts = filtered.costs.reduce((s, c) => s + (c.amount || 0), 0)
  const totalFuel = filtered.fuel.reduce((s, f) => s + (f.totalCost || 0), 0)

  const costByVehicle = {}
  filtered.costs.forEach((c) => {
    const v = vehicles.find((x) => x.id === c.vehicleId)
    const label = v ? v.plate : 'Sin vehícu.'
    costByVehicle[label] = (costByVehicle[label] || 0) + (c.amount || 0)
  })
  const barData = Object.entries(costByVehicle).map(([name, total]) => ({ name, total }))

  const pieData = [
    { name: 'Mantenimiento', value: filtered.costs.filter((c) => c.type === 'maintenance').reduce((s, c) => s + (c.amount || 0), 0) },
    { name: 'Combustible', value: filtered.fuel.reduce((s, f) => s + (f.totalCost || 0), 0) },
    { name: 'Otros', value: filtered.costs.filter((c) => c.type === 'other').reduce((s, c) => s + (c.amount || 0), 0) },
  ].filter((d) => d.value > 0)

  function buildCostsColumns() {
    return [
      { key: 'date', header: 'Fecha', format: (r) => formatDate(r.date) },
      { key: 'type', header: 'Tipo' },
      { key: 'description', header: 'Descripción' },
      { key: 'amount', header: 'Monto', format: (r) => formatMoney(r.amount) },
    ]
  }

  function exportExcel() {
    exportToExcel('reporte_controlsv.xlsx', [
      { name: 'Costos', columns: buildCostsColumns(), rows: filtered.costs },
      { name: 'Combustible', columns: [
        { key: 'date', header: 'Fecha', format: (r) => formatDate(r.date) },
        { key: 'vehicleId', header: 'Vehículo', format: (r) => vehicles.find((v) => v.id === r.vehicleId)?.plate || '' },
        { key: 'liters', header: 'Litros' },
        { key: 'totalCost', header: 'Total', format: (r) => formatMoney(r.totalCost) },
      ], rows: filtered.fuel },
      { name: 'Mantenimientos', columns: [
        { key: 'description', header: 'Descripción' },
        { key: 'type', header: 'Tipo' },
        { key: 'scheduledDate', header: 'Fecha', format: (r) => formatDate(r.scheduledDate) },
        { key: 'totalCost', header: 'Costo', format: (r) => formatMoney(r.totalCost) },
      ], rows: filtered.maintenance },
    ])
  }

  function exportPDF() {
    exportToPDF('Reporte de costos', buildCostsColumns(), filtered.costs, {
      subtitle: `Período: ${from || 'Inicio'} a ${to || 'Hoy'} · Total: ${formatMoney(totalCosts)}`,
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Reportes</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportExcel}><FileSpreadsheet size={18} /> Excel</Button>
          <Button onClick={exportPDF}><FileText size={18} /> PDF</Button>
        </div>
      </div>

      <Card title="Filtros">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><label className="label">Desde</label><input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
          <div><label className="label">Hasta</label><input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} /></div>
          <Select label="Vehículo" value={vehicleFilter} onChange={(e) => setVehicleFilter(e.target.value)}>
            <option value="">Todos</option>
            {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate} - {v.brand} {v.model}</option>)}
          </Select>
        </div>
      </Card>

      <div className="grid grid-cols-4 gap-3">
        <Card className="!p-4"><p className="text-xs text-slate-500">Total costos</p><p className="text-xl font-bold">{formatMoney(totalCosts)}</p></Card>
        <Card className="!p-4"><p className="text-xs text-slate-500">Mantenimientos</p><p className="text-xl font-bold">{filtered.maintenance.length}</p></Card>
        <Card className="!p-4"><p className="text-xs text-slate-500">Total combustible</p><p className="text-xl font-bold text-cyan-600">{formatMoney(totalFuel)}</p></Card>
        <Card className="!p-4"><p className="text-xs text-slate-500">Cargas fuel</p><p className="text-xl font-bold">{filtered.fuel.length}</p></Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card title="Costos por vehículo">
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData}><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip formatter={(v) => formatMoney(v)} /><Bar dataKey="total" fill="#3b82f6" /></BarChart>
            </ResponsiveContainer>
          ) : <p className="text-slate-400 text-center py-10">Sin datos para el filtro seleccionado</p>}
        </Card>
        <Card title="Distribución de costos por tipo">
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart><Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, value }) => `${name}: ${formatMoney(value)}`}>{pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie></PieChart>
            </ResponsiveContainer>
          ) : <p className="text-slate-400 text-center py-10">Sin datos</p>}
        </Card>
      </div>

      <Card title="Detalle de costos">
        <div className="overflow-x-auto">
          <table className="table">
            <thead><tr><th>Fecha</th><th>Tipo</th><th>Descripción</th><th>Proveedor</th><th>Monto</th></tr></thead>
            <tbody>
              {filtered.costs.length === 0 ? <tr><td colSpan={5} className="text-center text-slate-400 py-8">Sin datos</td></tr> :
                filtered.costs.map((c) => (
                  <tr key={c.id}><td>{formatDate(c.date)}</td><td>{c.type}</td><td>{c.description}</td><td>{c.provider || '—'}</td><td className="font-medium">{formatMoney(c.amount)}</td></tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

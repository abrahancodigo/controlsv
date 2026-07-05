import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Table from '../../components/ui/Table'
import { formatMoney, formatDate } from '../../utils/format'
import { Plus, Edit2, FileText } from 'lucide-react'

const typeLabels = { maintenance: 'Mantenimiento', fuel: 'Combustible', other: 'Otro' }
const typeColors = { maintenance: 'bg-orange-100 text-orange-700', fuel: 'bg-cyan-100 text-cyan-700', other: 'bg-slate-100 text-slate-700' }

export default function CostsList() {
  const nav = useNavigate()
  const { user } = useAuth()
  const companyId = user?.role === 'superadmin' ? null : user?.companyId
  const where = companyId ? [['companyId', '==', companyId]] : []
  const { items, loading } = useCollection('costs', { where, orderBy: 'date:desc' }, [companyId])
  const { items: vehicles } = useCollection('vehicles', { where }, [companyId])

  const total = items.reduce((s, c) => s + (c.amount || 0), 0)
  const byType = {
    maintenance: items.filter((c) => c.type === 'maintenance').reduce((s, c) => s + (c.amount || 0), 0),
    fuel: items.filter((c) => c.type === 'fuel').reduce((s, c) => s + (c.amount || 0), 0),
    other: items.filter((c) => c.type === 'other').reduce((s, c) => s + (c.amount || 0), 0),
  }

  const cols = [
    { key: 'date', header: 'Fecha', render: (r) => formatDate(r.date) },
    { key: 'type', header: 'Tipo', render: (r) => <span className={`badge ${typeColors[r.type] || typeColors.other}`}>{typeLabels[r.type] || r.type}</span> },
    { key: 'description', header: 'Descripción' },
    { key: 'vehicle', header: 'Vehículo', render: (r) => { const v = vehicles.find((x) => x.id === r.vehicleId); return v ? v.plate : '—' } },
    { key: 'provider', header: 'Proveedor' },
    { key: 'invoiceNumber', header: 'Factura', render: (r) => r.invoiceNumber || '—' },
    { key: 'amount', header: 'Monto', render: (r) => <span className="font-medium">{formatMoney(r.amount)}</span> },
    { key: 'actions', header: '', render: (r) => <Button variant="ghost" size="sm" onClick={() => nav(`/costs/${r.id}/edit`)}><Edit2 size={16} /></Button> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Costos y facturación</h1>
        <Button onClick={() => nav('/costs/new')}><Plus size={18} /> Nuevo registro</Button>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-4">
        <Card className="!p-4"><p className="text-xs text-slate-500">Total costos</p><p className="text-xl font-bold">{formatMoney(total)}</p></Card>
        <Card className="!p-4"><p className="text-xs text-slate-500">Mantenimiento</p><p className="text-xl font-bold text-orange-600">{formatMoney(byType.maintenance)}</p></Card>
        <Card className="!p-4"><p className="text-xs text-slate-500">Combustible</p><p className="text-xl font-bold text-cyan-600">{formatMoney(byType.fuel)}</p></Card>
        <Card className="!p-4"><p className="text-xs text-slate-500">Otros</p><p className="text-xl font-bold text-slate-600">{formatMoney(byType.other)}</p></Card>
      </div>

      <Card>{loading ? <p className="text-slate-400">Cargando…</p> : <Table columns={cols} data={items} empty="No hay costos registrados" />}</Card>
    </div>
  )
}

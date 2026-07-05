import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCompany } from '../../context/CompanyContext'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Table from '../../components/ui/Table'
import { formatMoney, formatDate, daysUntil, colorClasses } from '../../utils/format'
import { Plus, Eye } from 'lucide-react'

const statusColors = {
  scheduled: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

const statusLabels = {
  scheduled: 'Programado',
  in_progress: 'En proceso',
  completed: 'Completado',
  cancelled: 'Cancelado',
}

export default function MaintenanceList() {
  const nav = useNavigate()
  const { user } = useAuth()
  const { filterWhere, selectedCompanyId } = useCompany()
  const where = filterWhere()
  const { items, loading } = useCollection('maintenance', { where, orderBy: 'scheduledDate:desc' }, [selectedCompanyId])
  const { items: vehicles } = useCollection('vehicles', { where }, [selectedCompanyId])

  const cols = [
    { key: 'description', header: 'Descripción' },
    { key: 'vehicle', header: 'Vehículo', render: (r) => { const v = vehicles.find((x) => x.id === r.vehicleId); return v ? v.plate : '—' } },
    { key: 'type', header: 'Tipo', render: (r) => <span className={`badge ${r.type === 'preventivo' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>{r.type}</span> },
    { key: 'scheduledDate', header: 'Fecha', render: (r) => <div><p>{formatDate(r.scheduledDate)}</p>{r.status === 'scheduled' && <span className="text-xs text-slate-400">{daysUntil(r.scheduledDate)} días</span>}</div> },
    { key: 'totalCost', header: 'Costo', render: (r) => formatMoney(r.totalCost) },
    { key: 'status', header: 'Estado', render: (r) => <span className={`badge ${statusColors[r.status] || 'bg-slate-100 text-slate-700'}`}>{statusLabels[r.status] || r.status}</span> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Mantenimientos</h1>
        <Button onClick={() => nav('/maintenance/new')}><Plus size={18} /> Nueva orden</Button>
      </div>
      <Card>{loading ? <p className="text-slate-400">Cargando…</p> : <Table columns={cols} data={items} empty="No hay órdenes de mantenimiento" />}</Card>
    </div>
  )
}

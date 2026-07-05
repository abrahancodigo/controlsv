import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCompany } from '../../context/CompanyContext'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Table from '../../components/ui/Table'
import { vehicleTypeLabel, vehicleStatusLabel, vehicleStatusColor, colorClasses, formatDate } from '../../utils/format'
import { Plus, Eye } from 'lucide-react'

export default function VehiclesList() {
  const nav = useNavigate()
  const { user } = useAuth()
  const { filterWhere, selectedCompanyId } = useCompany()
  const where = filterWhere()
  const { items, loading } = useCollection('vehicles', { where }, [selectedCompanyId])

  const cols = [
    { key: 'plate', header: 'Placa' },
    { key: 'brand', header: 'Marca', render: (r) => `${r.brand} ${r.model}` },
    { key: 'year', header: 'Año' },
    { key: 'type', header: 'Tipo', render: (r) => vehicleTypeLabel(r.type) },
    { key: 'currentMileage', header: 'Kilometraje', render: (r) => `${(r.currentMileage || 0).toLocaleString()} km` },
    { key: 'status', header: 'Estado', render: (r) => <span className={`badge ${colorClasses[vehicleStatusColor(r.status)]}`}>{vehicleStatusLabel(r.status)}</span> },
    { key: 'actions', header: '', render: (r) => <Button variant="ghost" size="sm" onClick={() => nav(`/vehicles/${r.id}`)}><Eye size={16} /></Button> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Vehículos</h1>
        <Button onClick={() => nav('/vehicles/new')}><Plus size={18} /> Nuevo vehículo</Button>
      </div>
      <Card>{loading ? <p className="text-slate-400">Cargando…</p> : <Table columns={cols} data={items} empty="No hay vehículos registrados" onRowClick={(r) => nav(`/vehicles/${r.id}`)} />}</Card>
    </div>
  )
}

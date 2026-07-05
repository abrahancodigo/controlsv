import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCompany } from '../../context/CompanyContext'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Table from '../../components/ui/Table'
import { formatDate, daysUntil } from '../../utils/format'
import { Plus, Edit2, AlertTriangle } from 'lucide-react'

export default function DriversList() {
  const nav = useNavigate()
  const { user } = useAuth()
  const { filterWhere, selectedCompanyId } = useCompany()
  const where = filterWhere()
  const { items, loading } = useCollection('drivers', { where }, [selectedCompanyId])

  const cols = [
    { key: 'name', header: 'Nombre' },
    { key: 'license', header: 'Licencia' },
    { key: 'phone', header: 'Teléfono' },
    { key: 'licenseExpiry', header: 'Vence licencia', render: (r) => {
      const d = daysUntil(r.licenseExpiry)
      return <span className={`flex items-center gap-1 ${d !== null && d <= 30 ? 'text-red-600 font-medium' : ''}`}>
        {formatDate(r.licenseExpiry)}
        {d !== null && d <= 30 && <AlertTriangle size={14} />}
      </span>
    }},
    { key: 'status', header: 'Estado', render: (r) => <span className={`badge ${r.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{r.status === 'active' ? 'Activo' : 'Inactivo'}</span> },
    { key: 'actions', header: '', render: (r) => <Button variant="ghost" size="sm" onClick={() => nav(`/drivers/${r.id}/edit`)}><Edit2 size={16} /></Button> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Conductores</h1>
        <Button onClick={() => nav('/drivers/new')}><Plus size={18} /> Nuevo conductor</Button>
      </div>
      <Card>{loading ? <p className="text-slate-400">Cargando…</p> : <Table columns={cols} data={items} empty="No hay conductores registrados" />}</Card>
    </div>
  )
}

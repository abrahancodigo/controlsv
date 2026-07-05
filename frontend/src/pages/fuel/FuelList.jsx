import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Table from '../../components/ui/Table'
import { formatMoney, formatDate, fuelLabel } from '../../utils/format'
import { Plus, Edit2, Fuel as FuelIcon, TrendingUp } from 'lucide-react'

export default function FuelList() {
  const nav = useNavigate()
  const { user } = useAuth()
  const companyId = user?.role === 'superadmin' ? null : user?.companyId
  const where = companyId ? [['companyId', '==', companyId]] : []
  const { items, loading } = useCollection('fuel', { where, orderBy: 'date:desc' }, [companyId])
  const { items: vehicles } = useCollection('vehicles', { where }, [companyId])

  const totalCost = items.reduce((s, f) => s + (f.totalCost || 0), 0)
  const totalLiters = items.reduce((s, f) => s + (f.liters || 0), 0)
  const avgPrice = totalLiters > 0 ? totalCost / totalLiters : 0

  const cols = [
    { key: 'date', header: 'Fecha', render: (r) => formatDate(r.date) },
    { key: 'vehicle', header: 'Vehículo', render: (r) => { const v = vehicles.find((x) => x.id === r.vehicleId); return v ? `${v.plate} - ${v.brand} ${v.model}` : '—' } },
    { key: 'fuelType', header: 'Combustible', render: (r) => fuelLabel(r.fuelType) },
    { key: 'liters', header: 'Litros' },
    { key: 'pricePerLiter', header: 'Precio/L', render: (r) => formatMoney(r.pricePerLiter) },
    { key: 'totalCost', header: 'Total', render: (r) => <span className="font-medium">{formatMoney(r.totalCost)}</span> },
    { key: 'mileage', header: 'Km', render: (r) => (r.mileage || 0).toLocaleString() },
    { key: 'actions', header: '', render: (r) => <Button variant="ghost" size="sm" onClick={() => nav(`/fuel/${r.id}/edit`)}><Edit2 size={16} /></Button> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Combustible</h1>
        <Button onClick={() => nav('/fuel/new')}><Plus size={18} /> Registrar carga</Button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <Card className="!p-4"><div className="flex items-center gap-3"><FuelIcon className="text-orange-500" /><div><p className="text-xs text-slate-500">Total cargas</p><p className="text-xl font-bold">{items.length}</p></div></div></Card>
        <Card className="!p-4"><div className="flex items-center gap-3"><TrendingUp className="text-emerald-500" /><div><p className="text-xs text-slate-500">Total invertido</p><p className="text-xl font-bold text-emerald-600">{formatMoney(totalCost)}</p></div></div></Card>
        <Card className="!p-4"><div><p className="text-xs text-slate-500">Litros / precio prom</p><p className="text-xl font-bold">{totalLiters.toFixed(1)} L ({formatMoney(avgPrice)}/L)</p></div></Card>
      </div>

      <Card>{loading ? <p className="text-slate-400">Cargando…</p> : <Table columns={cols} data={items} empty="No hay registros de combustible" />}</Card>
    </div>
  )
}

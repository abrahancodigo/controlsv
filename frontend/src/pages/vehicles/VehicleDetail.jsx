import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useDoc } from '../../hooks/useDoc'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Confirm from '../../components/ui/Confirm'
import { formatMoney, formatDate, vehicleTypeLabel, vehicleStatusLabel, vehicleStatusColor, colorClasses, fuelLabel } from '../../utils/format'
import { Edit2, Trash2, ArrowLeft, MapPin, Gauge, Fuel, CalendarDays } from 'lucide-react'
import * as db from '../../services/db'

export default function VehicleDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const { doc: vehicle, loading, remove } = useDoc('vehicles', id)
  const { items: maintenance } = useCollection('maintenance', { where: [['vehicleId', '==', id]] }, [id])
  const { items: fuel } = useCollection('fuel', { where: [['vehicleId', '==', id]] }, [id])
  const { items: costs } = useCollection('costs', { where: [['vehicleId', '==', id]] }, [id])
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (loading) return <p className="text-slate-400">Cargando…</p>
  if (!vehicle) return <p className="text-slate-500">Vehículo no encontrado</p>

  const canEdit = user?.role === 'superadmin' || user?.role === 'company_admin'

  async function handleDelete() {
    await remove()
    nav('/vehicles')
  }

  const totalCost = costs.reduce((s, c) => s + (c.amount || 0), 0)
  const totalMaint = maintenance.filter((m) => m.status === 'completed').length
  const lastFuel = fuel.length > 0 ? fuel.sort((a, b) => b.date?.localeCompare(a.date))[0] : null
  const totalFuel = fuel.reduce((s, f) => s + (f.totalCost || 0), 0)
  const totalLiters = fuel.reduce((s, f) => s + (f.liters || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" onClick={() => nav('/vehicles')}><ArrowLeft size={18} /></Button>
        <h1 className="text-2xl font-bold text-slate-800">{vehicle.plate}</h1>
        <span className={`badge ${colorClasses[vehicleStatusColor(vehicle.status)]}`}>{vehicleStatusLabel(vehicle.status)}</span>
      </div>

      <div className="grid md:grid-cols-4 gap-3">
        <Card className="!p-4"><div className="flex items-center gap-3 text-sm"><MapPin size={20} className="text-slate-400" /><div><p className="text-slate-500">Marca / Modelo</p><p className="font-medium">{vehicle.brand} {vehicle.model} {vehicle.year}</p></div></div></Card>
        <Card className="!p-4"><div className="flex items-center gap-3 text-sm"><Gauge size={20} className="text-slate-400" /><div><p className="text-slate-500">Kilometraje</p><p className="font-medium">{(vehicle.currentMileage || 0).toLocaleString()} km</p></div></div></Card>
        <Card className="!p-4"><div className="flex items-center gap-3 text-sm"><Fuel size={20} className="text-slate-400" /><div><p className="text-slate-500">Combustible</p><p className="font-medium">{fuelLabel(vehicle.fuelType)}</p></div></div></Card>
        <Card className="!p-4"><div className="flex items-center gap-3 text-sm"><CalendarDays size={20} className="text-slate-400" /><div><p className="text-slate-500">Adquisición</p><p className="font-medium">{formatDate(vehicle.acquisitionDate)}</p></div></div></Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card title="Información del vehículo" actions={
          canEdit && <><Button variant="secondary" size="sm" onClick={() => nav(`/vehicles/${id}/edit`)}><Edit2 size={16} /> Editar</Button><Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}><Trash2 size={16} /></Button></>
        }>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <dt className="text-slate-500">Placa</dt><dd className="font-medium">{vehicle.plate}</dd>
            <dt className="text-slate-500">VIN</dt><dd className="font-medium font-mono text-xs">{vehicle.vin || '—'}</dd>
            <dt className="text-slate-500">Tipo</dt><dd className="font-medium">{vehicleTypeLabel(vehicle.type)}</dd>
            <dt className="text-slate-500">Color</dt><dd className="font-medium">{vehicle.color || '—'}</dd>
            <dt className="text-slate-500">Capacidad</dt><dd className="font-medium">{vehicle.capacity || '—'}</dd>
            <dt className="text-slate-500">Combustible</dt><dd className="font-medium">{fuelLabel(vehicle.fuelType)}</dd>
          </dl>
        </Card>

        <Card title="Resumen de costos">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <dt className="text-slate-500">Mantenimientos</dt><dd className="font-medium">{totalMaint} realizados</dd>
            <dt className="text-slate-500">Total mantenimiento</dt><dd className="font-medium text-red-600">{formatMoney(maintenance.reduce((s, m) => s + (m.totalCost || 0), 0))}</dd>
            <dt className="text-slate-500">Total combustible</dt><dd className="font-medium text-orange-600">{formatMoney(totalFuel)}</dd>
            <dt className="text-slate-500">Total litros</dt><dd className="font-medium">{totalLiters.toFixed(1)} L</dd>
            <dt className="text-slate-500">Total costos</dt><dd className="font-medium text-lg">{formatMoney(totalCost)}</dd>
          </dl>
        </Card>
      </div>

      <Card title="Historial de mantenimientos">
        {maintenance.length === 0 ? <p className="text-slate-400 text-center py-6">Sin mantenimientos registrados</p> : (
          <div className="space-y-2">
            {maintenance.sort((a, b) => (b.scheduledDate||'').localeCompare(a.scheduledDate||'')).map((m) => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-sm">
                <div>
                  <p className="font-medium text-slate-700">{m.description}</p>
                  <p className="text-xs text-slate-400">{formatDate(m.scheduledDate)} · {m.type}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatMoney(m.totalCost)}</p>
                  <span className={`badge text-xs ${m.status === 'completed' ? 'bg-green-100 text-green-700' : m.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>{m.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Registros de combustible">
        {fuel.length === 0 ? <p className="text-slate-400 text-center py-6">Sin registros de combustible</p> : (
          <div className="space-y-2">
            {fuel.sort((a, b) => (b.date||'').localeCompare(a.date||'')).slice(0, 10).map((f) => (
              <div key={f.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-sm">
                <div>
                  <p className="font-medium text-slate-700">{formatDate(f.date)} · {f.fuelType === 'diesel' ? 'Diésel' : 'Gasolina'}</p>
                  <p className="text-xs text-slate-400">{f.station} · {(f.mileage || 0).toLocaleString()} km</p>
                </div>
                <p className="font-medium">{formatMoney(f.totalCost)} ({f.liters} L)</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Confirm open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={handleDelete} title="Eliminar vehículo" message={`¿Estás seguro de eliminar el vehículo ${vehicle.plate}? Se eliminarán todos sus datos asociados.`} />
    </div>
  )
}

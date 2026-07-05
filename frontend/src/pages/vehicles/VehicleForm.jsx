import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useDoc } from '../../hooks/useDoc'
import { Input, Select, Textarea } from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import * as db from '../../services/db'
import { VEHICLE_TYPES, VEHICLE_STATUS, FUEL_TYPES, plateValidSV } from '../../utils/format'

export default function VehicleForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const { doc, loading: loadingDoc } = useDoc('vehicles', id)
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    plate: '', brand: '', model: '', year: new Date().getFullYear(), color: '', type: 'car',
    vin: '', currentMileage: 0, status: 'active', fuelType: 'diesel', capacity: '', acquisitionDate: '', notes: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (doc) setForm({ plate: doc.plate || '', brand: doc.brand || '', model: doc.model || '', year: doc.year || '', color: doc.color || '', type: doc.type || 'car', vin: doc.vin || '', currentMileage: doc.currentMileage || 0, status: doc.status || 'active', fuelType: doc.fuelType || 'diesel', capacity: doc.capacity || '', acquisitionDate: doc.acquisitionDate ? doc.acquisitionDate.slice(0, 10) : '', notes: doc.notes || '' })
  }, [doc])

  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setSaving(true)
    try {
      const data = { ...form, companyId: user.companyId }
      if (isEdit) await db.update('vehicles', id, data)
      else await db.create('vehicles', data)
      nav('/vehicles')
    } catch (err) { setError(err.message) } finally { setSaving(false) }
  }

  if (id && loadingDoc) return <p className="text-slate-400">Cargando…</p>

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-5">{isEdit ? 'Editar vehículo' : 'Nuevo vehículo'}</h1>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Placa" placeholder="P-123ABC" value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value })} required />
            <Input label="Marca" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} required />
            <Input label="Modelo" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} required />
            <Input label="Año" type="number" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} />
            <Input label="Color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
            <Select label="Tipo" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{VEHICLE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Select>
            <Select label="Combustible" value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })}>{FUEL_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Select>
            <Input label="VIN" value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} />
            <Input label="Kilometraje actual" type="number" value={form.currentMileage} onChange={(e) => setForm({ ...form, currentMileage: Number(e.target.value) })} />
            <Select label="Estado" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{VEHICLE_STATUS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Select>
            <Input label="Capacidad" placeholder='5 pasajeros, 2 ton, etc.' value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
            <Input label="Fecha adquisición" type="date" value={form.acquisitionDate} onChange={(e) => setForm({ ...form, acquisitionDate: e.target.value })} />
          </div>
          <Textarea label="Notas" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          {error && <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" type="button" onClick={() => nav('/vehicles')}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear vehículo'}</Button></div>
        </form>
      </Card>
    </div>
  )
}

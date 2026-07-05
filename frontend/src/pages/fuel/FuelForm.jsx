import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useDoc } from '../../hooks/useDoc'
import { useCollection } from '../../hooks/useCollection'
import { Input, Select } from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { FUEL_TYPES, formatMoney } from '../../utils/format'
import * as db from '../../services/db'

export default function FuelForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const { doc, loading } = useDoc('fuel', id)
  const isEdit = Boolean(id)
  const companyId = user?.companyId
  const { items: vehicles } = useCollection('vehicles', { where: [['companyId', '==', companyId], ['status', '!=', 'retired']] }, [companyId])
  const { items: drivers } = useCollection('drivers', { where: [['companyId', '==', companyId], ['status', '==', 'active']] }, [companyId])
  const { items: assignments } = useCollection('assignments', { where: [['companyId', '==', companyId], ['active', '==', true]] }, [companyId])

  const [form, setForm] = useState({ vehicleId: '', driverId: '', date: new Date().toISOString().slice(0, 10), liters: 0, pricePerLiter: 1.18, totalCost: 0, mileage: 0, fuelType: 'diesel', station: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (doc) setForm({ vehicleId: doc.vehicleId || '', driverId: doc.driverId || '', date: doc.date ? doc.date.slice(0, 10) : '', liters: doc.liters || 0, pricePerLiter: doc.pricePerLiter || 0, totalCost: doc.totalCost || 0, mileage: doc.mileage || 0, fuelType: doc.fuelType || 'diesel', station: doc.station || '' })
  }, [doc])

  useEffect(() => {
    setForm((f) => ({ ...f, totalCost: Number((f.liters * f.pricePerLiter).toFixed(2)) }))
  }, [form.liters, form.pricePerLiter])

  useEffect(() => {
    if (form.vehicleId) {
      const v = vehicles.find((x) => x.id === form.vehicleId)
      if (v && !form.mileage) setForm((f) => ({ ...f, mileage: v.currentMileage || 0, fuelType: v.fuelType || 'diesel' }))
      const a = assignments.find((x) => x.vehicleId === form.vehicleId)
      if (a && !form.driverId) setForm((f) => ({ ...f, driverId: a.driverId }))
    }
  }, [form.vehicleId, vehicles])

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true)
    const data = { ...form, companyId, date: new Date(form.date).toISOString() }
    if (isEdit) await db.update('fuel', id, data)
    else await db.create('fuel', data)
    const v = vehicles.find((x) => x.id === form.vehicleId)
    if (v && Number(form.mileage) > Number(v.currentMileage || 0)) {
      await db.update('vehicles', v.id, { currentMileage: Number(form.mileage) })
    }
    await db.create('costs', { companyId, type: 'fuel', vehicleId: data.vehicleId, description: 'Carga de combustible', amount: data.totalCost, date: data.date, provider: data.station })
    nav('/fuel')
  }

  if (id && loading) return <p className="text-slate-400">Cargando…</p>

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-5">{isEdit ? 'Editar carga' : 'Registrar carga de combustible'}</h1>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select label="Vehículo" value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} required>
              <option value="">Seleccionar</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate} - {v.brand} {v.model}</option>)}
            </Select>
            <Select label="Conductor" value={form.driverId} onChange={(e) => setForm({ ...form, driverId: e.target.value })}>
              <option value="">— Sin asignar —</option>
              {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
            <Input label="Fecha" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            <Select label="Combustible" value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })}>{FUEL_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Select>
            <Input label="Litros" type="number" step="0.01" min="0" value={form.liters} onChange={(e) => setForm({ ...form, liters: Number(e.target.value) })} />
            <Input label="Precio por litro" type="number" step="0.01" min="0" value={form.pricePerLiter} onChange={(e) => setForm({ ...form, pricePerLiter: Number(e.target.value) })} />
            <Input label="Kilometraje actual" type="number" min="0" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: Number(e.target.value) })} />
            <Input label="Estación" value={form.station} onChange={(e) => setForm({ ...form, station: e.target.value })} />
          </div>
          <div className="bg-slate-50 p-4 rounded-lg flex justify-between font-bold text-lg"><span>Total:</span><span>{formatMoney(form.totalCost)}</span></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" type="button" onClick={() => nav('/fuel')}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Registrar carga'}</Button></div>
        </form>
      </Card>
    </div>
  )
}

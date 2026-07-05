import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useDoc } from '../../hooks/useDoc'
import { useCollection } from '../../hooks/useCollection'
import { Input, Select, Textarea } from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { formatMoney } from '../../utils/format'
import * as db from '../../services/db'

export default function CostForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const { doc, loading } = useDoc('costs', id)
  const isEdit = Boolean(id)
  const companyId = user?.companyId
  const { items: vehicles } = useCollection('vehicles', { where: [['companyId', '==', companyId]] }, [companyId])
  const [form, setForm] = useState({ type: 'other', vehicleId: '', description: '', amount: 0, date: new Date().toISOString().slice(0, 10), invoiceNumber: '', provider: '', notes: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (doc) setForm({ type: doc.type || 'other', vehicleId: doc.vehicleId || '', description: doc.description || '', amount: doc.amount || 0, date: doc.date ? doc.date.slice(0, 10) : '', invoiceNumber: doc.invoiceNumber || '', provider: doc.provider || '', notes: doc.notes || '' })
  }, [doc])

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true)
    const data = { ...form, companyId, date: new Date(form.date).toISOString() }
    if (isEdit) await db.update('costs', id, data)
    else await db.create('costs', data)
    nav('/costs')
  }

  if (id && loading) return <p className="text-slate-400">Cargando…</p>

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-5">{isEdit ? 'Editar registro' : 'Nuevo registro de costo'}</h1>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select label="Tipo de costo" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="maintenance">Mantenimiento</option><option value="fuel">Combustible</option><option value="other">Otro</option>
            </Select>
            <Select label="Vehículo" value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}>
              <option value="">— Sin asignar —</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate} - {v.brand} {v.model}</option>)}
            </Select>
            <Input label="Descripción" className="col-span-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            <Input label="Monto" type="number" step="0.01" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} required />
            <Input label="Fecha" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            <Input label="Número de factura" value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} />
            <Input label="Proveedor" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} />
            <Textarea label="Notas" className="col-span-2" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" type="button" onClick={() => nav('/costs')}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Registrar costo'}</Button></div>
        </form>
      </Card>
    </div>
  )
}

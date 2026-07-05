import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useDoc } from '../../hooks/useDoc'
import { useCollection } from '../../hooks/useCollection'
import { Input, Select, Textarea } from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { Trash2, Plus } from 'lucide-react'
import { formatMoney } from '../../utils/format'
import * as db from '../../services/db'

export default function MaintenanceForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const { doc, loading } = useDoc('maintenance', id)
  const isEdit = Boolean(id)
  const companyId = user?.companyId
  const { items: vehicles } = useCollection('vehicles', { where: [['companyId', '==', companyId], ['status', '!=', 'retired']] }, [companyId])
  const { items: inventory } = useCollection('inventory', { where: [['companyId', '==', companyId]] }, [companyId])

  const [form, setForm] = useState({
    vehicleId: '', type: 'preventivo', description: '', scheduledDate: new Date().toISOString().slice(0, 10),
    status: 'scheduled', mechanicId: '', laborCost: 0, notes: ''
  })
  const [items, setItems] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (doc) {
      setForm({
        vehicleId: doc.vehicleId || '', type: doc.type || 'preventivo', description: doc.description || '',
        scheduledDate: doc.scheduledDate ? doc.scheduledDate.slice(0, 10) : '', status: doc.status || 'scheduled',
        mechanicId: doc.mechanicId || '', laborCost: doc.laborCost || 0, notes: doc.notes || ''
      })
      setItems((doc.items || []).map((i) => ({ ...i, id: i.id || Math.random().toString(36).slice(2, 7) })))
    }
  }, [doc])

  function addItem() {
    setItems([...items, { id: Math.random().toString(36).slice(2, 7), itemId: '', name: '', quantity: 1, unitCost: 0 }])
  }

  function removeItem(id) { setItems(items.filter((i) => i.id !== id)) }

  function updateItem(id, field, value) {
    setItems(items.map((i) => i.id === id ? { ...i, [field]: value } : i))
  }

  function selectInventoryItem(itemId, index) {
    const inv = inventory.find((i) => i.id === itemId)
    if (inv) {
      const newItems = [...items]
      newItems[index] = { ...newItems[index], itemId: inv.id, name: inv.name, quantity: 1, unitCost: inv.unitCost }
      setItems(newItems)
    }
  }

  const totalItems = items.reduce((s, i) => s + (i.quantity || 0) * (i.unitCost || 0), 0)
  const totalCost = totalItems + Number(form.laborCost || 0)

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true)
    const data = {
      ...form,
      companyId,
      items: items.map(({ id: _id, ...rest }) => ({ ...rest })),
      totalCost,
    }
    if (isEdit) await db.update('maintenance', id, data)
    else await db.create('maintenance', data)

    for (const item of items) {
      if (item.itemId) {
        const inv = inventory.find((i) => i.id === item.itemId)
        if (inv) {
          const newQty = Math.max(0, inv.quantity - item.quantity)
          await db.update('inventory', inv.id, { quantity: newQty })
        }
      }
    }

    if (data.totalCost > 0) {
      const vehicle = vehicles.find((v) => v.id === data.vehicleId)
      await db.create('costs', {
        companyId, type: 'maintenance', vehicleId: data.vehicleId, description: data.description,
        amount: data.totalCost, date: new Date().toISOString(), invoiceNumber: '', provider: 'Taller interno'
      })
    }

    nav('/maintenance')
  }

  if (id && loading) return <p className="text-slate-400">Cargando…</p>

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-5">{isEdit ? 'Editar orden' : 'Nueva orden de mantenimiento'}</h1>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select label="Vehículo" value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} required>
              <option value="">Seleccionar</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate} - {v.brand} {v.model} ({(v.currentMileage || 0).toLocaleString()} km)</option>)}
            </Select>
            <Select label="Tipo" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="preventivo">Preventivo</option><option value="correctivo">Correctivo</option>
            </Select>
            <Input label="Descripción" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            <Input label="Fecha programada" type="date" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} />
            <Select label="Estado" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="scheduled">Programado</option><option value="in_progress">En proceso</option><option value="completed">Completado</option><option value="cancelled">Cancelado</option>
            </Select>
            <Input label="Mano de obra" type="number" step="0.01" min="0" value={form.laborCost} onChange={(e) => setForm({ ...form, laborCost: Number(e.target.value) })} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Repuestos / Insumos</label>
              <Button variant="secondary" size="sm" type="button" onClick={addItem}><Plus size={14} /> Agregar</Button>
            </div>
            {items.map((item, idx) => (
              <div key={item.id} className="flex items-end gap-2 mb-2">
                <div className="flex-1">
                  <select className="input" value={item.itemId} onChange={(e) => selectInventoryItem(e.target.value, idx)}>
                    <option value="">— Seleccionar del inventario —</option>
                    {inventory.map((inv) => <option key={inv.id} value={inv.id}>{inv.name} ({inv.quantity} disp.)</option>)}
                  </select>
                </div>
                <div className="w-32"><input className="input" placeholder="Nombre" value={item.name} onChange={(e) => updateItem(item.id, 'name', e.target.value)} /></div>
                <div className="w-20"><input className="input" type="number" min="1" placeholder="Cant" value={item.quantity} onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))} /></div>
                <div className="w-28"><input className="input" type="number" step="0.01" placeholder="Costo unit" value={item.unitCost} onChange={(e) => updateItem(item.id, 'unitCost', Number(e.target.value))} /></div>
                <div className="text-sm font-medium w-20 py-2">{formatMoney((item.quantity || 0) * (item.unitCost || 0))}</div>
                <button type="button" className="btn-ghost p-2 text-red-500" onClick={() => removeItem(item.id)}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 p-4 rounded-lg">
            <div className="flex justify-between text-sm"><span>Subtotal repuestos:</span><span>{formatMoney(totalItems)}</span></div>
            <div className="flex justify-between text-sm"><span>Mano de obra:</span><span>{formatMoney(form.laborCost || 0)}</span></div>
            <div className="flex justify-between font-bold text-lg border-t border-slate-200 pt-2 mt-2"><span>Total:</span><span>{formatMoney(totalCost)}</span></div>
          </div>

          <Textarea label="Notas" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />

          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" type="button" onClick={() => nav('/maintenance')}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear orden'}</Button></div>
        </form>
      </Card>
    </div>
  )
}

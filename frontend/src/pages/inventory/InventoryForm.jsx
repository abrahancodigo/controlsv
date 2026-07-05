import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useDoc } from '../../hooks/useDoc'
import { Input, Select } from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import * as db from '../../services/db'

const CATEGORIES = ['Filtros', 'Lubricantes', 'Frenos', 'Llantas', 'Suspensión', 'Motor', 'Eléctrico', 'Carrocería', 'Otros']

export default function InventoryForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const { doc, loading } = useDoc('inventory', id)
  const isEdit = Boolean(id)
  const [form, setForm] = useState({ name: '', sku: '', category: 'Otros', quantity: 0, minStock: 0, unitCost: 0, supplier: '', location: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (doc) setForm({ name: doc.name || '', sku: doc.sku || '', category: doc.category || 'Otros', quantity: doc.quantity || 0, minStock: doc.minStock || 0, unitCost: doc.unitCost || 0, supplier: doc.supplier || '', location: doc.location || '' })
  }, [doc])

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true)
    const data = { ...form, companyId: user.companyId }
    if (isEdit) await db.update('inventory', id, data)
    else await db.create('inventory', data)
    nav('/inventory')
  }

  if (id && loading) return <p className="text-slate-400">Cargando…</p>

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-5">{isEdit ? 'Editar repuesto' : 'Nuevo repuesto'}</h1>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nombre" className="col-span-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="SKU / Código" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            <Select label="Categoría" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input label="Cantidad" type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
            <Input label="Stock mínimo" type="number" min="0" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })} />
            <Input label="Costo unitario" type="number" step="0.01" min="0" value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: Number(e.target.value) })} />
            <Input label="Proveedor" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
            <Input label="Ubicación" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="col-span-2" />
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" type="button" onClick={() => nav('/inventory')}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear repuesto'}</Button></div>
        </form>
      </Card>
    </div>
  )
}

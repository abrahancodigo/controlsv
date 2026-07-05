import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useDoc } from '../../hooks/useDoc'
import { Input, Select } from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import * as db from '../../services/db'

export default function DriverForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const { doc, loading } = useDoc('drivers', id)
  const isEdit = Boolean(id)
  const [form, setForm] = useState({ name: '', license: '', licenseExpiry: '', phone: '', status: 'active' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (doc) setForm({ name: doc.name || '', license: doc.license || '', licenseExpiry: doc.licenseExpiry ? doc.licenseExpiry.slice(0, 10) : '', phone: doc.phone || '', status: doc.status || 'active' })
  }, [doc])

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true)
    const data = { ...form, companyId: user.companyId }
    if (isEdit) await db.update('drivers', id, data)
    else await db.create('drivers', data)
    nav('/drivers')
  }

  if (id && loading) return <p className="text-slate-400">Cargando…</p>

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-5">{isEdit ? 'Editar conductor' : 'Nuevo conductor'}</h1>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nombre completo" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Licencia" value={form.license} onChange={(e) => setForm({ ...form, license: e.target.value })} />
          <Input label="Vencimiento licencia" type="date" value={form.licenseExpiry} onChange={(e) => setForm({ ...form, licenseExpiry: e.target.value })} />
          <Input label="Teléfono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Select label="Estado" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">Activo</option><option value="inactive">Inactivo</option>
          </Select>
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" type="button" onClick={() => nav('/drivers')}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear conductor'}</Button></div>
        </form>
      </Card>
    </div>
  )
}

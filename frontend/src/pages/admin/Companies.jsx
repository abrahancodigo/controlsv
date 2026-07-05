import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { Input, Textarea } from '../../components/ui/Input'
import Table from '../../components/ui/Table'
import Modal from '../../components/ui/Modal'
import { Plus, Edit2 } from 'lucide-react'

export default function Companies() {
  const { user } = useAuth()
  const { items, loading, create, update } = useCollection('companies')
  const [open, setOpen] = useState(false)
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState({ name: '', nit: '', address: '', phone: '' })

  function reset() { setForm({ name: '', nit: '', address: '', phone: '' }); setEdit(null) }

  async function handleSave(e) {
    e.preventDefault()
    if (edit) await update(edit.id, form)
    else await create(form)
    setOpen(false); reset()
  }

  function openEdit(c) { setEdit(c); setForm({ name: c.name, nit: c.nit, address: c.address, phone: c.phone }); setOpen(true) }

  const cols = [
    { key: 'name', header: 'Empresa' },
    { key: 'nit', header: 'NIT' },
    { key: 'phone', header: 'Teléfono' },
    { key: 'active', header: 'Estado', render: (r) => r.active ? <span className="badge bg-green-100 text-green-700">Activa</span> : <span className="badge bg-red-100 text-red-700">Inactiva</span> },
    { key: 'actions', header: '', render: (r) => <Button variant="ghost" size="sm" onClick={() => openEdit(r)}><Edit2 size={16} /></Button> },
  ]

  if (user?.role !== 'superadmin') return <p className="text-slate-500">Acceso restringido a Súper Admin</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Empresas</h1>
        <Button onClick={() => { reset(); setOpen(true) }}><Plus size={18} /> Nueva empresa</Button>
      </div>
      <Card>
        {loading ? <p className="text-slate-400">Cargando…</p> : <Table columns={cols} data={items} empty="No hay empresas registradas" />}
      </Card>
      <Modal open={open} onClose={() => { setOpen(false); reset() }} title={edit ? 'Editar empresa' : 'Nueva empresa'}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="NIT" value={form.nit} onChange={(e) => setForm({ ...form, nit: e.target.value })} />
          <Textarea label="Dirección" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Input label="Teléfono" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" type="button" onClick={() => { setOpen(false); reset() }}>Cancelar</Button><Button type="submit">{edit ? 'Guardar cambios' : 'Crear empresa'}</Button></div>
        </form>
      </Modal>
    </div>
  )
}

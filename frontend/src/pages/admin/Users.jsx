import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import Table from '../../components/ui/Table'
import Modal from '../../components/ui/Modal'
import { ROLES, roleLabel, roleColor, colorClasses } from '../../utils/format'
import { Plus, Edit2 } from 'lucide-react'
import * as db from '../../services/db'

export default function Users() {
  const { user } = useAuth()
  const { items: users, loading, refresh } = useCollection('users')
  const { items: companies } = useCollection('companies')
  const [open, setOpen] = useState(false)
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState({ displayName: '', email: '', password: '', role: 'operator', companyId: '' })
  const [error, setError] = useState('')

  const filteredUsers = user?.role === 'superadmin' ? users : users.filter((u) => u.companyId === user?.companyId)

  function reset() { setForm({ displayName: '', email: '', password: '', role: 'operator', companyId: '' }); setEdit(null); setError('') }

  async function handleSave(e) {
    e.preventDefault()
    setError('')
    try {
      if (edit) await db.update('users', edit.id, { displayName: form.displayName, email: form.email, role: form.role, companyId: form.companyId })
      else await db.createUser(form.email, form.password, { displayName: form.displayName, role: form.role, companyId: form.companyId, active: true })
      setOpen(false); reset(); await refresh()
    } catch (err) { setError(err.message) }
  }

  function openEdit(u) {
    setEdit(u); setForm({ displayName: u.displayName, email: u.email, password: '', role: u.role, companyId: u.companyId || '' })
    setOpen(true)
  }

  const cols = [
    { key: 'displayName', header: 'Nombre' },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Rol', render: (r) => <span className={`badge ${colorClasses[roleColor(r.role)]}`}>{roleLabel(r.role)}</span> },
    { key: 'companyId', header: 'Empresa', render: (r) => companies.find((c) => c.id === r.companyId)?.name || '—' },
    { key: 'active', header: 'Estado', render: (r) => r.active ? <span className="badge bg-green-100 text-green-700">Activo</span> : <span className="badge bg-red-100 text-red-700">Inactivo</span> },
    { key: 'actions', header: '', render: (r) => <Button variant="ghost" size="sm" onClick={() => openEdit(r)}><Edit2 size={16} /></Button> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Usuarios</h1>
        <Button onClick={() => { reset(); setOpen(true) }}><Plus size={18} /> Nuevo usuario</Button>
      </div>
      <Card>
        {loading ? <p className="text-slate-400">Cargando…</p> : <Table columns={cols} data={filteredUsers} empty="No hay usuarios" />}
      </Card>
      <Modal open={open} onClose={() => { setOpen(false); reset() }} title={edit ? 'Editar usuario' : 'Nuevo usuario'} size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
          <Input label="Nombre completo" className="col-span-2" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required />
          <Input label="Correo" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required disabled={!!edit} />
          <Input label={edit ? 'Nueva contraseña (dejar vacío para mantener)' : 'Contraseña'} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!edit} />
          <Select label="Rol" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {ROLES.filter((r) => r.value !== 'superadmin' || user?.role === 'superadmin').map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </Select>
          <Select label="Empresa" value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}>
            <option value="">— Sin empresa —</option>
            {companies.filter((c) => c.active !== false).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          {error && <div className="col-span-2 bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <div className="col-span-2 flex justify-end gap-2 pt-2"><Button variant="secondary" type="button" onClick={() => { setOpen(false); reset() }}>Cancelar</Button><Button type="submit">{edit ? 'Guardar cambios' : 'Crear usuario'}</Button></div>
        </form>
      </Modal>
    </div>
  )
}

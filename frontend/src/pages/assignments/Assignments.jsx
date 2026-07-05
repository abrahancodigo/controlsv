import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useCompany } from '../../context/CompanyContext'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { Select } from '../../components/ui/Input'
import Table from '../../components/ui/Table'
import Confirm from '../../components/ui/Confirm'
import { formatDate } from '../../utils/format'
import * as db from '../../services/db'

export default function Assignments() {
  const { user } = useAuth()
  const { filterWhere, selectedCompanyId } = useCompany()
  const where = filterWhere()
  const { items: assignments, loading, refresh, create: createAssign, update: updateAssign } = useCollection('assignments', { where }, [selectedCompanyId])
  const { items: vehicles } = useCollection('vehicles', { where: filterWhere().concat([['status', '==', 'active']]) }, [selectedCompanyId])
  const { items: drivers } = useCollection('drivers', { where: filterWhere().concat([['status', '==', 'active']]) }, [selectedCompanyId])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ vehicleId: '', driverId: '' })
  const [endConfirm, setEndConfirm] = useState(null)

  async function handleCreate(e) {
    e.preventDefault()
    const companyId = user?.role === 'superadmin' ? (selectedCompanyId || user.companyId || '') : user.companyId
    await createAssign({ ...form, companyId, startDate: new Date().toISOString(), endDate: null, active: true })
    setOpen(false); setForm({ vehicleId: '', driverId: '' })
  }

  async function handleEnd(id) {
    await updateAssign(id, { endDate: new Date().toISOString(), active: false })
    setEndConfirm(null)
  }

  const cols = [
    { key: 'vehicle', header: 'Vehículo', render: (r) => { const v = vehicles.find((x) => x.id === r.vehicleId); return v ? `${v.plate} - ${v.brand} ${v.model}` : '—' } },
    { key: 'driver', header: 'Conductor', render: (r) => { const d = drivers.find((x) => x.id === r.driverId); return d?.name || '—' } },
    { key: 'startDate', header: 'Desde', render: (r) => formatDate(r.startDate) },
    { key: 'active', header: 'Estado', render: (r) => r.active ? <span className="badge bg-green-100 text-green-700">Activa</span> : <span className="badge bg-slate-100 text-slate-700">Finalizada</span> },
    { key: 'actions', header: '', render: (r) => r.active ? <Button variant="danger" size="sm" onClick={() => setEndConfirm(r.id)}>Finalizar</Button> : null },
  ]

  const activeVehicles = vehicles.filter((v) => !assignments.some((a) => a.vehicleId === v.id && a.active))
  const activeDrivers = drivers.filter((d) => !assignments.some((a) => a.driverId === d.id && a.active))

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Asignaciones</h1>
        <Button onClick={() => setOpen(true)} disabled={activeVehicles.length === 0 || activeDrivers.length === 0}>Nueva asignación</Button>
      </div>
      <Card>{loading ? <p className="text-slate-400">Cargando…</p> : <Table columns={cols} data={assignments} empty="No hay asignaciones" />}</Card>

      <Confirm open={!!endConfirm} onClose={() => setEndConfirm(null)} onConfirm={() => handleEnd(endConfirm)} title="Finalizar asignación" message="¿Estás seguro de finalizar esta asignación?" />

      <Card className="mt-6 p-4" title="Asignar vehículo a conductor">
        {open ? (
          <form onSubmit={handleCreate} className="space-y-3">
            <Select label="Vehículo" value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} required>
              <option value="">Seleccionar vehículo</option>
              {activeVehicles.map((v) => <option key={v.id} value={v.id}>{v.plate} - {v.brand} {v.model}</option>)}
            </Select>
            <Select label="Conductor" value={form.driverId} onChange={(e) => setForm({ ...form, driverId: e.target.value })} required>
              <option value="">Seleccionar conductor</option>
              {activeDrivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
            <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button><Button type="submit">Asignar</Button></div>
          </form>
        ) : (
          <p className="text-sm text-slate-400">
            {activeVehicles.length === 0 ? 'No hay vehículos disponibles' : ''}
            {activeDrivers.length === 0 ? (activeVehicles.length === 0 ? ' y ' : '') + 'No hay conductores disponibles' : ''}
            {(activeVehicles.length > 0 && activeDrivers.length > 0) ? 'Selecciona un vehículo y un conductor para asignar' : ''}
          </p>
        )}
      </Card>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCompany } from '../../context/CompanyContext'
import { useCollection } from '../../hooks/useCollection'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Table from '../../components/ui/Table'
import { formatMoney } from '../../utils/format'
import { Plus, Edit2, AlertTriangle } from 'lucide-react'

export default function InventoryList() {
  const nav = useNavigate()
  const { user } = useAuth()
  const { filterWhere, selectedCompanyId } = useCompany()
  const where = filterWhere()
  const { items, loading } = useCollection('inventory', { where }, [selectedCompanyId])

  const totalValue = items.reduce((s, i) => s + (i.quantity || 0) * (i.unitCost || 0), 0)
  const lowStock = items.filter((i) => i.quantity <= i.minStock).length

  const cols = [
    { key: 'sku', header: 'SKU' },
    { key: 'name', header: 'Repuesto' },
    { key: 'category', header: 'Categoría' },
    { key: 'quantity', header: 'Stock', render: (r) => (
      <span className={`flex items-center gap-1 font-medium ${r.quantity <= r.minStock ? 'text-red-600' : 'text-slate-700'}`}>
        {r.quantity}
        {r.quantity <= r.minStock && <AlertTriangle size={14} />}
      </span>
    )},
    { key: 'minStock', header: 'Mínimo' },
    { key: 'unitCost', header: 'Costo unit.', render: (r) => formatMoney(r.unitCost) },
    { key: 'value', header: 'Valor total', render: (r) => formatMoney((r.quantity || 0) * (r.unitCost || 0)) },
    { key: 'location', header: 'Ubicación' },
    { key: 'actions', header: '', render: (r) => <Button variant="ghost" size="sm" onClick={() => nav(`/inventory/${r.id}/edit`)}><Edit2 size={16} /></Button> },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Inventario de repuestos</h1>
        <Button onClick={() => nav('/inventory/new')}><Plus size={18} /> Nuevo repuesto</Button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <Card className="!p-4"><p className="text-xs text-slate-500">Items totales</p><p className="text-2xl font-bold text-slate-800">{items.length}</p></Card>
        <Card className="!p-4"><p className="text-xs text-slate-500">Stock crítico</p><p className="text-2xl font-bold text-red-600">{lowStock}</p></Card>
        <Card className="!p-4"><p className="text-xs text-slate-500">Valor inventario</p><p className="text-2xl font-bold text-emerald-600">{formatMoney(totalValue)}</p></Card>
      </div>

      <Card>{loading ? <p className="text-slate-400">Cargando…</p> : <Table columns={cols} data={items} empty="No hay repuestos registrados" />}</Card>
    </div>
  )
}

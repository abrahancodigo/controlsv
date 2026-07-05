export const CURRENCY = 'es-SV'
export const currencyFmt = new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' })

export function formatMoney(n) {
  if (n == null || isNaN(n)) return '$0.00'
  return currencyFmt.format(Number(n))
}

export function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('es-SV', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleString('es-SV', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function formatDateInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toISOString().slice(0, 10)
}

export function daysUntil(iso) {
  if (!iso) return null
  const d = new Date(iso)
  const diff = d.getTime() - Date.now()
  return Math.ceil(diff / 86400000)
}

export function plateValidSV(plate) {
  if (!plate) return false
  return /^P-\d{1,3}[A-Z]{2,3}$/i.test(plate.trim()) || /^P\d-[A-Z]{1,2}-\d{3}$/i.test(plate.trim())
}

export const VEHICLE_TYPES = [
  { value: 'car', label: 'Automóvil' },
  { value: 'pickup', label: 'Pickup' },
  { value: 'van', label: 'Microbús/Van' },
  { value: 'truck', label: 'Camión' },
  { value: 'bus', label: 'Bus' },
  { value: 'motorcycle', label: 'Motocicleta' },
]

export const VEHICLE_STATUS = [
  { value: 'active', label: 'Activo', color: 'green' },
  { value: 'workshop', label: 'En taller', color: 'yellow' },
  { value: 'retired', label: 'Dado de baja', color: 'gray' },
]

export const FUEL_TYPES = [
  { value: 'gasoline', label: 'Gasolina' },
  { value: 'diesel', label: 'Diésel' },
  { value: 'lpg', label: 'GLP' },
  { value: 'electric', label: 'Eléctrico' },
]

export const ROLES = [
  { value: 'superadmin', label: 'Súper Admin', color: 'purple' },
  { value: 'company_admin', label: 'Admin de Empresa', color: 'blue' },
  { value: 'mechanic', label: 'Mecánico / Técnico', color: 'orange' },
  { value: 'operator', label: 'Operador / Conductor', color: 'green' },
  { value: 'viewer', label: 'Visualizador', color: 'slate' },
]

export function vehicleTypeLabel(v) { return VEHICLE_TYPES.find((t) => t.value === v)?.label || v }
export function vehicleStatusLabel(v) { return VEHICLE_STATUS.find((t) => t.value === v)?.label || v }
export function vehicleStatusColor(v) { return VEHICLE_STATUS.find((t) => t.value === v)?.color || 'gray' }
export function roleLabel(v) { return ROLES.find((t) => t.value === v)?.label || v }
export function roleColor(v) { return ROLES.find((t) => t.value === v)?.color || 'gray' }
export function fuelLabel(v) { return FUEL_TYPES.find((t) => t.value === v)?.label || v }

export const colorClasses = {
  green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  yellow: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  gray: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  red: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400',
  blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  purple: 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400',
  orange: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  slate: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
}

export function statusBadgeClass(value, opts) {
  const opt = opts.find((o) => o.value === value)
  if (!opt) return 'badge bg-gray-100 text-gray-700'
  return `badge ${colorClasses[opt.color] || colorClasses.slate}`
}

export function statusBadgeLabel(value, opts) {
  const opt = opts.find((o) => o.value === value)
  return opt ? opt.label : value
}

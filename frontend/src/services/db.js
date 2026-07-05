import { isFirebaseConfigured, db } from './firebase'
export { isFirebaseConfigured }
import { seedMockData } from './mockData'

const KEY = 'controlsv_mock'

function load() {
  let raw = localStorage.getItem(KEY)
  if (!raw) {
    seedMockData()
    raw = localStorage.getItem(KEY)
  }
  return JSON.parse(raw)
}
function save(d) { localStorage.setItem(KEY, JSON.stringify(d)) }
function nowId() { return Math.random().toString(36).slice(2, 11) }

const COLLECTIONS = ['companies', 'users', 'vehicles', 'drivers', 'assignments', 'maintenance', 'inventory', 'fuel', 'costs']

export async function list(collection, { where = [], orderBy } = {}) {
  const data = load()
  let arr = data[collection] || []
  for (const [field, op, value] of where) {
    if (op === '==') arr = arr.filter((r) => r[field] === value)
    else if (op === '!=') arr = arr.filter((r) => r[field] !== value)
    else if (op === 'in') arr = arr.filter((r) => value.includes(r[field]))
    else if (op === '>=') arr = arr.filter((r) => r[field] >= value)
    else if (op === '<=') arr = arr.filter((r) => r[field] <= value)
    else if (op === '>') arr = arr.filter((r) => r[field] > value)
    else if (op === '<') arr = arr.filter((r) => r[field] < value)
  }
  if (orderBy) {
    const [f, dir = 'asc'] = orderBy.split(':')
    arr = [...arr].sort((a, b) => {
      if (a[f] < b[f]) return dir === 'asc' ? -1 : 1
      if (a[f] > b[f]) return dir === 'asc' ? 1 : -1
      return 0
    })
  }
  return arr
}

export async function get(collection, id) {
  const data = load()
  return (data[collection] || []).find((r) => r.id === id) || null
}

export async function create(collection, values) {
  const data = load()
  const id = nowId()
  const record = { id, createdAt: new Date().toISOString(), ...values }
  data[collection] = [...(data[collection] || []), record]
  save(data)
  return record
}

export async function update(collection, id, values) {
  const data = load()
  data[collection] = (data[collection] || []).map((r) => (r.id === id ? { ...r, ...values, id } : r))
  save(data)
  return (data[collection] || []).find((r) => r.id === id)
}

export async function remove(collection, id) {
  const data = load()
  data[collection] = (data[collection] || []).filter((r) => r.id !== id)
  save(data)
}

export async function authSignIn(email, password) {
  const data = load()
  const user = (data.users || []).find((u) => u.email === email && u.password === password && u.active)
  if (!user) throw new Error('Credenciales inválidas o usuario inactivo')
  const token = btoa(JSON.stringify({ uid: user.id, email: user.email }))
  localStorage.setItem('controlsv_token', token)
  const { password: _p, ...safe } = user
  return safe
}

export function authSignOut() {
  localStorage.removeItem('controlsv_token')
}

export function currentUser() {
  const token = localStorage.getItem('controlsv_token')
  if (!token) return null
  try {
    const { uid } = JSON.parse(atob(token))
    const data = load()
    const u = (data.users || []).find((x) => x.id === uid)
    if (!u) return null
    const { password: _p, ...safe } = u
    return safe
  } catch {
    return null
  }
}

export async function createUser(email, password, profile) {
  const data = load()
  const exists = (data.users || []).find((u) => u.email === email)
  if (exists) throw new Error('Ya existe un usuario con ese email')
  const user = await create('users', { email, password, ...profile })
  const { password: _p, ...safe } = user
  return safe
}

export async function updateUserPassword(id, newPassword) {
  return update('users', id, { password: newPassword })
}

export function resetMock() {
  localStorage.removeItem('controlsv_token')
  localStorage.removeItem('controlsv_mock')
  seedMockData()
}

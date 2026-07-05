import { useState, useEffect, useCallback } from 'react'
import * as db from '../services/db'

export function useCollection(name, query = {}, deps = []) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await db.list(name, query)
      setItems(result)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, deps)

  useEffect(() => { refresh() }, deps)

  const create = useCallback(async (values) => {
    const r = await db.create(name, values)
    await refresh()
    return r
  }, [name])

  const update = useCallback(async (id, values) => {
    const r = await db.update(name, id, values)
    await refresh()
    return r
  }, [name])

  const remove = useCallback(async (id) => {
    await db.remove(name, id)
    await refresh()
  }, [name])

  return { items, loading, error, refresh, create, update, remove }
}

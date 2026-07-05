import { useState, useEffect, useCallback } from 'react'
import * as db from '../services/db'

export function useDoc(name, id, deps = []) {
  const [doc, setDoc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    if (!id) { setDoc(null); setLoading(false); return }
    setLoading(true); setError(null)
    try {
      const d = await db.get(name, id)
      setDoc(d)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }, [name, id, ...deps])

  useEffect(() => { refresh() }, [name, id, ...deps])

  const update = useCallback(async (values) => {
    if (!id) return null
    const r = await db.update(name, id, values)
    await refresh()
    return r
  }, [name, id])

  const remove = useCallback(async () => {
    if (!id) return
    await db.remove(name, id)
  }, [name, id])

  return { doc, loading, error, refresh, update, remove }
}

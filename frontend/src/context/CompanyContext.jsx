import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from './AuthContext'
import { useCollection } from '../hooks/useCollection'

const CompanyCtx = createContext(null)

export function CompanyProvider({ children }) {
  const { user } = useAuth()
  const { items: companies } = useCollection('companies', {}, [])

  const [selectedCompanyId, setSelectedCompanyId] = useState(() => {
    try {
      return localStorage.getItem('selectedCompanyId') || null
    } catch {
      return null
    }
  })

  useEffect(() => {
    try {
      if (selectedCompanyId) {
        localStorage.setItem('selectedCompanyId', selectedCompanyId)
      } else {
        localStorage.removeItem('selectedCompanyId')
      }
    } catch {}
  }, [selectedCompanyId])

  const filterWhere = useCallback(() => {
    if (!user) return []
    if (user.role !== 'superadmin') {
      return [['companyId', '==', user.companyId]]
    }
    if (selectedCompanyId) {
      return [['companyId', '==', selectedCompanyId]]
    }
    return []
  }, [user, selectedCompanyId])

  const value = { selectedCompanyId, setSelectedCompanyId, companies, filterWhere }
  return <CompanyCtx.Provider value={value}>{children}</CompanyCtx.Provider>
}

export function useCompany() {
  const ctx = useContext(CompanyCtx)
  if (!ctx) throw new Error('useCompany debe usarse dentro de CompanyProvider')
  return ctx
}
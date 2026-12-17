import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'

const RequirementsContext = createContext(null)

export function RequirementsProvider({ children }) {
  const [requirements, setRequirements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(() => {
    setLoading(true)
    setError('')
    return api
      .listRequirements()
      .then(({ requirements: rows }) => setRequirements(rows))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addRequirement = useCallback(async (payload) => {
    const { requirement } = await api.createRequirement(payload)
    setRequirements((prev) => [requirement, ...prev])
    return requirement
  }, [])

  const updateRequirement = useCallback(async (id, partial) => {
    const { requirement } = await api.updateRequirement(id, partial)
    setRequirements((prev) => prev.map((r) => (r.id === id ? requirement : r)))
    return requirement
  }, [])

  const deleteRequirement = useCallback(async (id) => {
    await api.deleteRequirement(id)
    setRequirements((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const sendOffer = useCallback(async (id, offerDetails) => {
    const { requirement } = await api.offerOnRequirement(id, offerDetails)
    setRequirements((prev) => prev.map((r) => (r.id === id ? requirement : r)))
  }, [])

  const value = useMemo(
    () => ({
      requirements,
      loading,
      error,
      refresh,
      addRequirement,
      updateRequirement,
      deleteRequirement,
      sendOffer,
    }),
    [requirements, loading, error, refresh, addRequirement, updateRequirement, deleteRequirement, sendOffer]
  )
  return <RequirementsContext.Provider value={value}>{children}</RequirementsContext.Provider>
}

export function useRequirements() {
  const ctx = useContext(RequirementsContext)
  if (!ctx) throw new Error('useRequirements must be used inside a RequirementsProvider')
  return ctx
}

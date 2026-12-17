import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'

const ListingsContext = createContext(null)

export function ListingsProvider({ children }) {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(() => {
    setLoading(true)
    setError('')
    return api
      .listListings()
      .then(({ listings: rows }) => setListings(rows))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addListing = useCallback(async (payload) => {
    const { listing } = await api.createListing(payload)
    setListings((prev) => [listing, ...prev])
    return listing
  }, [])

  const updateListing = useCallback(async (id, partial) => {
    const { listing } = await api.updateListing(id, partial)
    setListings((prev) => prev.map((l) => (l.id === id ? listing : l)))
    return listing
  }, [])

  const deleteListing = useCallback(async (id) => {
    await api.deleteListing(id)
    setListings((prev) => prev.filter((l) => l.id !== id))
  }, [])

  const sendOffer = useCallback(async (id, offerDetails) => {
    const { listing } = await api.offerOnListing(id, offerDetails)
    setListings((prev) => prev.map((l) => (l.id === id ? listing : l)))
  }, [])

  const value = useMemo(
    () => ({ listings, loading, error, refresh, addListing, updateListing, deleteListing, sendOffer }),
    [listings, loading, error, refresh, addListing, updateListing, deleteListing, sendOffer]
  )
  return <ListingsContext.Provider value={value}>{children}</ListingsContext.Provider>
}

export function useListings() {
  const ctx = useContext(ListingsContext)
  if (!ctx) throw new Error('useListings must be used inside a ListingsProvider')
  return ctx
}

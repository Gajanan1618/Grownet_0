import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useListings } from '../context/ListingsContext.jsx'
import { useOffers } from '../context/OffersContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function MyListingsSection({ onNewListing }) {
  const { isAuthenticated, user } = useAuth()
  const { listings, updateListing, deleteListing } = useListings()
  const { pendingCount, openPanel } = useOffers()
  const { t } = useLanguage()

  const [editingId, setEditingId] = useState(null)
  const [editPrice, setEditPrice] = useState('')
  const [editQty, setEditQty] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  if (!isAuthenticated) return null

  const mine = listings.filter((l) => l.farmerId === user.id)

  function startEdit(crop) {
    setEditingId(crop.id)
    setEditPrice(String(crop.price))
    setEditQty(crop.qty)
    setError('')
  }

  async function saveEdit(id) {
    if (!editPrice || !editQty.trim()) return
    setBusyId(id)
    setError('')
    try {
      await updateListing(id, { price: Number(editPrice), qty: editQty.trim() })
      setEditingId(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function toggleStatus(crop) {
    setBusyId(crop.id)
    setError('')
    try {
      await updateListing(crop.id, { status: crop.status === 'sold' ? 'active' : 'sold' })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(id) {
    setBusyId(id)
    setError('')
    try {
      await deleteListing(id)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section id="my-listings" className="border-b border-line bg-white py-12 md:py-14">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {pendingCount > 0 && (
          <div className="mb-8 flex flex-col items-start justify-between gap-3 rounded-card border border-turmeric/40 bg-turmeric/15 px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-turmeric text-base text-forest-dark">
                🔔
              </span>
              <p className="text-sm font-semibold text-ink">
                {t('grow_pending_offers_banner_a')} <span className="font-mono text-clay-dark">{pendingCount}</span>{' '}
                {t('grow_pending_offers_banner_b')}
              </p>
            </div>
            <button
              type="button"
              onClick={openPanel}
              className="shrink-0 rounded-full bg-forest px-5 py-2 text-[12.5px] font-semibold text-parchment transition hover:bg-forest-dark"
            >
              {t('grow_pending_offers_btn')}
            </button>
          </div>
        )}

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink md:text-3xl">
              {t('my_listings_title')}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">{t('my_listings_sub')}</p>
          </div>
          {onNewListing && (
            <button
              type="button"
              onClick={onNewListing}
              className="shrink-0 rounded-full bg-forest px-5 py-2.5 text-[13px] font-semibold text-parchment transition hover:bg-forest-dark"
            >
              + {t('grow_quick_sell')}
            </button>
          )}
        </div>

        {error && <p className="mb-4 text-sm font-medium text-clay">{error}</p>}

        {mine.length === 0 ? (
          <p className="rounded-card border border-dashed border-line bg-parchment-dark/60 px-6 py-8 text-center text-sm text-ink-soft">
            {t('my_listings_empty')}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mine.map((crop) => {
              const isSold = crop.status === 'sold'
              const isEditing = editingId === crop.id
              const busy = busyId === crop.id

              return (
                <div
                  key={crop.id}
                  className="flex flex-col rounded-card border border-line bg-parchment-dark/40 p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-semibold text-ink">{crop.name}</h3>
                      <p className="mt-0.5 text-[12px] text-ink-soft">📍 {crop.village}</p>
                    </div>
                    <span
                      className={
                        'shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ' +
                        (isSold ? 'bg-ink text-parchment' : 'bg-forest/10 text-forest')
                      }
                    >
                      {isSold ? t('listing_status_sold') : t('listing_status_active')}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="mt-4 space-y-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min="1"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          placeholder="₹"
                          className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm outline-none focus:border-forest"
                        />
                        <input
                          type="text"
                          value={editQty}
                          onChange={(e) => setEditQty(e.target.value)}
                          className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm outline-none focus:border-forest"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => saveEdit(crop.id)}
                          className="flex-1 rounded-full bg-forest py-1.5 text-[12px] font-semibold text-parchment"
                        >
                          {t('listing_save')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="flex-1 rounded-full border border-line bg-white py-1.5 text-[12px] font-semibold text-ink-soft"
                        >
                          {t('listing_cancel')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="mt-3 flex items-baseline justify-between text-sm">
                        <span className="font-mono text-lg font-bold text-clay-dark">
                          ₹{crop.price} <span className="text-xs font-normal text-ink-faint">/ {t(`unit_${crop.unit}`)}</span>
                        </span>
                        <span className="text-xs font-medium text-ink-soft">
                          <b className="text-ink">{crop.offers}</b> {t('card_offers')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink-soft">📦 {crop.qty}</p>

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => startEdit(crop)}
                          className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-semibold text-ink-soft transition hover:border-forest hover:text-forest"
                        >
                          ✏️ {t('listing_edit')}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => toggleStatus(crop)}
                          className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-semibold text-forest transition hover:border-forest"
                        >
                          {isSold ? t('listing_reopen') : t('listing_mark_sold')}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDelete(crop.id)}
                          className="ml-auto rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-semibold text-clay transition hover:border-clay"
                        >
                          {t('listing_delete')}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

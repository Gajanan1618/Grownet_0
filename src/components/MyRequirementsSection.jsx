import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useRequirements } from '../context/RequirementsContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function MyRequirementsSection() {
  const { isAuthenticated, user } = useAuth()
  const { requirements, updateRequirement, deleteRequirement } = useRequirements()
  const { t } = useLanguage()
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  if (!isAuthenticated) return null
  const mine = requirements.filter((r) => r.buyerId === user.id)
  if (mine.length === 0) return null

  async function toggleStatus(req) {
    setBusyId(req.id)
    setError('')
    try {
      await updateRequirement(req.id, { status: req.status === 'fulfilled' ? 'open' : 'fulfilled' })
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
      await deleteRequirement(id)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="border-t border-line bg-white py-12">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <h2 className="font-display text-2xl font-semibold text-ink">{t('my_reqs_title')}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t('my_reqs_sub')}</p>

        {error && <p className="mt-3 text-sm font-medium text-clay">{error}</p>}

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mine.map((req) => {
            const fulfilled = req.status === 'fulfilled'
            const busy = busyId === req.id
            return (
              <div key={req.id} className="flex flex-col rounded-card border border-line bg-parchment-dark/40 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-semibold text-ink">{req.product}</h3>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      📍 {req.loc} · {req.qty} {t(`unit_${req.unit}`)}
                    </p>
                  </div>
                  <span
                    className={
                      'shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ' +
                      (fulfilled ? 'bg-ink text-parchment' : 'bg-forest/10 text-forest')
                    }
                  >
                    {fulfilled ? t('req_status_fulfilled') : t('req_status_open')}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
                  <span className="font-mono text-base font-bold text-turmeric-dark">₹{req.maxPrice}</span>
                  <span>
                    <b className="text-ink">{req.offers}</b> {t('card_offers')}
                  </span>
                </div>

                <div className="mt-4 flex gap-2 border-t border-line pt-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleStatus(req)}
                    className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-semibold text-forest transition hover:border-forest"
                  >
                    {fulfilled ? t('req_reopen') : t('req_mark_fulfilled')}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDelete(req.id)}
                    className="ml-auto rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-semibold text-clay transition hover:border-clay"
                  >
                    {t('listing_delete')}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

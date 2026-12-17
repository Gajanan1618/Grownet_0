import { createPortal } from 'react-dom'
import { useEffect, useState } from 'react'
import { useOffers } from '../../context/OffersContext.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { timeAgo } from '../../lib/api.js'

function ContactActions({ phone, village, targetTitle, t }) {
  if (!phone) return null
  const waText = encodeURIComponent(`Namaste, connecting via GrowNet regarding: ${targetTitle}`)
  return (
    <div className="mt-3 rounded-lg border border-forest/20 bg-forest/5 p-3">
      <p className="text-[11.5px] font-medium text-forest-dark">
        {t('offers_contact_unlocked')}
      </p>
      <p className="mt-1 font-mono text-[12.5px] font-semibold text-ink">
        +91 {phone}{village ? ` · 📍 ${village}` : ''}
      </p>
      <div className="mt-2.5 flex gap-2">
        <a
          href={`tel:+91${phone}`}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-forest py-1.5 text-[12px] font-semibold text-parchment transition hover:bg-forest-dark"
        >
          📞 {t('offers_call_now')}
        </a>
        <a
          href={`https://wa.me/91${phone}?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-forest bg-white py-1.5 text-[12px] font-semibold text-forest transition hover:bg-forest/5"
        >
          💬 {t('offers_whatsapp')}
        </a>
      </div>
    </div>
  )
}

function OfferRow({ offer, mode, onRespond }) {
  const { t } = useLanguage()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isListing = offer.targetType === 'listing'

  async function act(status) {
    setBusy(true)
    setError('')
    try {
      await onRespond(offer.id, status)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const statusBadgeClass =
    offer.status === 'accepted'
      ? 'bg-forest/10 text-forest'
      : offer.status === 'declined'
      ? 'bg-clay/10 text-clay'
      : 'bg-turmeric/15 text-turmeric-dark'

  const statusText =
    offer.status === 'accepted'
      ? t('offers_status_accepted')
      : offer.status === 'declined'
      ? t('offers_status_declined')
      : t('offers_status_pending')

  return (
    <div className="rounded-xl border border-line bg-white p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {mode === 'received' ? (
            <p className="truncate text-[13.5px] font-semibold text-ink">
              {offer.fromUserName}
              <span className="font-normal text-ink-soft">
                {' '}
                {isListing ? t('offer_on_listing') : t('offer_on_requirement')}
              </span>
            </p>
          ) : (
            <p className="truncate text-[13.5px] font-semibold text-ink">
              <span className="font-normal text-ink-soft">{t('offers_sent_to')} </span>
              {offer.toUserName}
            </p>
          )}
          <p className="truncate text-[13px] text-ink-soft">{offer.targetTitle}</p>
        </div>
        <span className="shrink-0 text-[11px] text-ink-faint">{timeAgo(offer.createdAt, t)}</span>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-soft">
        {offer.price != null && (
          <span className="font-mono font-semibold text-ink">
            ₹{offer.price}
            {offer.qty ? ` · ${offer.qty}` : ''}
          </span>
        )}
        {offer.message && <span className="italic">&ldquo;{offer.message}&rdquo;</span>}
      </div>

      {error && <p className="mt-2 text-[12px] font-medium text-clay">{error}</p>}

      {mode === 'received' && offer.status === 'pending' ? (
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => act('accepted')}
            disabled={busy}
            className="flex-1 rounded-full bg-forest py-1.5 text-[12.5px] font-semibold text-parchment transition hover:bg-forest-dark disabled:opacity-60"
          >
            {t('offers_accept')}
          </button>
          <button
            onClick={() => act('declined')}
            disabled={busy}
            className="flex-1 rounded-full border border-line py-1.5 text-[12.5px] font-semibold text-ink-soft transition hover:border-clay hover:text-clay disabled:opacity-60"
          >
            {t('offers_decline')}
          </button>
        </div>
      ) : (
        <p className={`mt-3 inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${statusBadgeClass}`}>
          {statusText}
        </p>
      )}

      {offer.status === 'accepted' && (
        <ContactActions
          phone={offer.counterpartyPhone}
          village={offer.counterpartyVillage}
          targetTitle={offer.targetTitle}
          t={t}
        />
      )}
    </div>
  )
}

export default function OffersPanel() {
  const { offers, sentOffers, pendingCount, panelOpen, closePanel, respond, refresh } = useOffers()
  const { t } = useLanguage()
  const [tab, setTab] = useState('received')

  useEffect(() => {
    if (panelOpen) refresh()
    document.body.style.overflow = panelOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [panelOpen, refresh])

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') closePanel()
    }
    if (panelOpen) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [panelOpen, closePanel])

  if (!panelOpen) return null

  const pending = offers.filter((o) => o.status === 'pending')
  const resolved = offers.filter((o) => o.status !== 'pending')

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex justify-end bg-ink/40 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && closePanel()}
    >
      <div className="flex h-full w-full max-w-[440px] flex-col bg-parchment shadow-soft">
        <div className="border-b border-line px-5 pt-4">
          <div className="flex items-center justify-between pb-3">
            <h2 className="font-display text-lg font-semibold text-ink">{t('offers_panel_title')}</h2>
            <button
              onClick={closePanel}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft transition hover:bg-forest/10 hover:text-forest"
            >
              ✕
            </button>
          </div>
          <div className="flex gap-2 pb-3">
            <button
              type="button"
              onClick={() => setTab('received')}
              className={
                'flex-1 rounded-full py-1.5 text-[12.5px] font-semibold transition ' +
                (tab === 'received' ? 'bg-forest text-parchment' : 'border border-line bg-white text-ink-soft')
              }
            >
              {t('offers_tab_received')} {pendingCount > 0 ? `(${pendingCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setTab('sent')}
              className={
                'flex-1 rounded-full py-1.5 text-[12.5px] font-semibold transition ' +
                (tab === 'sent' ? 'bg-forest text-parchment' : 'border border-line bg-white text-ink-soft')
              }
            >
              {t('offers_tab_sent')} ({sentOffers.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {tab === 'received' ? (
            offers.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-ink-soft">
                <span className="mb-2 text-3xl">📭</span>
                <p className="text-[13.5px]">{t('offers_panel_empty_title')}</p>
                <p className="mt-1 text-[12.5px] text-ink-faint">{t('offers_panel_empty_sub')}</p>
              </div>
            ) : (
              <div className="space-y-5">
                {pending.length > 0 && (
                  <div>
                    <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                      {t('offers_panel_pending')} ({pending.length})
                    </p>
                    <div className="space-y-2.5">
                      {pending.map((o) => (
                        <OfferRow key={o.id} offer={o} mode="received" onRespond={respond} />
                      ))}
                    </div>
                  </div>
                )}
                {resolved.length > 0 && (
                  <div>
                    <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                      {t('offers_panel_earlier')}
                    </p>
                    <div className="space-y-2.5">
                      {resolved.map((o) => (
                        <OfferRow key={o.id} offer={o} mode="received" onRespond={respond} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          ) : sentOffers.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-ink-soft">
              <span className="mb-2 text-3xl">📤</span>
              <p className="text-[13.5px]">{t('offers_empty_sent')}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {sentOffers.map((o) => (
                <OfferRow key={o.id} offer={o} mode="sent" onRespond={respond} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}

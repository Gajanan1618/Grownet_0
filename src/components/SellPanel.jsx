import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import ListingForm from '../features/seller-market/ListingForm.jsx'

export default function SellPanel({ formOpen: controlledOpen, onOpenForm, onCloseForm }) {
  const { isAuthenticated, user, openAuthModal, ensureRole } = useAuth()
  const { t } = useLanguage()
  const isFarmer = isAuthenticated && user.roles.includes('farmer')
  const [localOpen, setLocalOpen] = useState(false)
  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const formOpen = controlledOpen !== undefined ? controlledOpen : localOpen
  const closeForm = onCloseForm || (() => setLocalOpen(false))
  const openForm = onOpenForm || (() => setLocalOpen(true))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!isAuthenticated) {
      openAuthModal({
        name: guestName.trim(),
        phone: guestPhone.replace(/\D/g, '').slice(-10),
      })
      return
    }
    setError('')
    if (!isFarmer) {
      setBusy(true)
      try {
        await ensureRole('farmer')
      } catch (err) {
        setError(err.message)
        setBusy(false)
        return
      }
      setBusy(false)
    }
    openForm()
  }

  return (
    <section id="sell" className="bg-forest py-14 text-parchment md:py-18">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-5 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="max-w-lg">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-turmeric">
            {t('sell_eyebrow')}
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
            {t('sell_title')}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-parchment/80">
            {t('sell_sub')}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-card border border-parchment/15 bg-parchment/[0.06] p-6 backdrop-blur"
        >
          {isAuthenticated ? (
            <div className="mb-5 flex items-center gap-3 rounded-lg border border-parchment/15 bg-parchment/10 px-4 py-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-turmeric text-[11px] font-semibold text-forest-dark">
                {user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
              </span>
              <div className="text-[13px]">
                <p className="font-semibold">{user.name}</p>
                <p className="text-parchment/70">+91 {user.phone}</p>
              </div>
              {!isFarmer && (
                <span className="ml-auto rounded-full bg-turmeric/20 px-2.5 py-1 text-[10.5px] font-semibold text-turmeric-light">
                  + {t('sell_adds_farmer')}
                </span>
              )}
            </div>
          ) : (
            <>
              <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-parchment/65">
                {t('sell_name_label')}
              </label>
              <input
                type="text"
                placeholder="Gurpreet Singh"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="mb-4 w-full rounded-lg border border-parchment/20 bg-parchment/10 px-4 py-2.5 text-sm text-parchment placeholder:text-parchment/45 focus:border-turmeric focus:outline-none"
              />
              <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-parchment/65">
                {t('sell_phone_label')}
              </label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="98765 43210"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value.replace(/\D/g, ''))}
                className="mb-5 w-full rounded-lg border border-parchment/20 bg-parchment/10 px-4 py-2.5 text-sm text-parchment placeholder:text-parchment/45 focus:border-turmeric focus:outline-none"
              />
            </>
          )}
          {error && <p className="mb-3 text-[12.5px] font-medium text-turmeric-light">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-turmeric py-3 text-[13.5px] font-semibold text-forest-dark transition hover:bg-turmeric-light disabled:opacity-60"
          >
            {isAuthenticated ? t('sell_cta_authed') : t('sell_cta_guest')}
          </button>
        </form>
      </div>
      <ListingForm open={formOpen} onClose={closeForm} />
    </section>
  )
}

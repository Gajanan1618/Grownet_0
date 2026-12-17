import { useState } from 'react'
import Header from '../../components/Header.jsx'
import LanguageBar from '../../components/LanguageBar.jsx'
import SellPanel from '../../components/SellPanel.jsx'
import MyListingsSection from '../../components/MyListingsSection.jsx'
import RequirementBoardSection from '../../components/RequirementBoardSection.jsx'
import Footer from '../../components/Footer.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useOffers } from '../../context/OffersContext.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'

export default function GrowPage() {
  const { isAuthenticated, user, openAuthModal, ensureRole } = useAuth()
  const { pendingCount } = useOffers()
  const { t } = useLanguage()
  const [formOpen, setFormOpen] = useState(false)

  async function handleQuickSell() {
    if (!isAuthenticated) {
      openAuthModal()
      return
    }
    if (!user.roles.includes('farmer')) {
      try {
        await ensureRole('farmer')
      } catch {
        return
      }
    }
    setFormOpen(true)
  }

  function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen">
      <Header />
      <LanguageBar />

      <section className="bg-parchment-dark py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
            {t('grow_hero_eyebrow')}
          </span>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink md:text-5xl">
            {t('grow_hero_title')}
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-soft">
            {t('grow_hero_sub')}
          </p>

          {/* Clear 3-card shortcut bar for farmers */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={handleQuickSell}
              className="flex items-center gap-3.5 rounded-card border border-forest bg-forest p-4 text-left text-parchment shadow-soft transition hover:bg-forest-dark"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-parchment/15 text-xl">
                ➕
              </span>
              <span className="min-w-0">
                <span className="block font-display text-lg font-semibold leading-tight">{t('grow_quick_sell')}</span>
                <span className="mt-0.5 block text-xs text-parchment/75">{t('grow_quick_sell_sub')}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => (isAuthenticated ? scrollToSection('my-listings') : openAuthModal())}
              className="flex items-center gap-3.5 rounded-card border border-line bg-white p-4 text-left transition hover:border-forest"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-turmeric/20 text-xl">
                📋
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-display text-lg font-semibold leading-tight text-ink">
                  {t('grow_quick_my')}
                  {pendingCount > 0 && (
                    <span className="rounded-full bg-clay px-2 py-0.5 text-[11px] font-bold text-white">
                      {pendingCount}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-xs text-ink-soft">{t('grow_quick_my_sub')}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('board')}
              className="flex items-center gap-3.5 rounded-card border border-line bg-white p-4 text-left transition hover:border-forest"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-xl">
                🛒
              </span>
              <span className="min-w-0">
                <span className="block font-display text-lg font-semibold leading-tight text-ink">{t('grow_quick_buyers')}</span>
                <span className="mt-0.5 block text-xs text-ink-soft">{t('grow_quick_buyers_sub')}</span>
              </span>
            </button>
          </div>
        </div>
      </section>

      <MyListingsSection onNewListing={handleQuickSell} />

      <SellPanel
        formOpen={formOpen}
        onOpenForm={() => setFormOpen(true)}
        onCloseForm={() => setFormOpen(false)}
      />

      <div className="bg-white">
        <div className="mx-auto max-w-7xl px-5 pt-14 md:px-8 md:pt-16">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-clay">
            {t('grow_requirements_title')}
          </span>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
            {t('grow_requirements_sub')}
          </p>
        </div>
        <RequirementBoardSection />
      </div>

      <Footer />
    </div>
  )
}

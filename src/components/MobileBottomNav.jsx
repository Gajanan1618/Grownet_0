import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useOffers } from '../context/OffersContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function MobileBottomNav() {
  const { pathname } = useLocation()
  const { isAuthenticated, openAuthModal } = useAuth()
  const { pendingCount, openPanel } = useOffers()
  const { t } = useLanguage()

  const itemClass = (active) =>
    'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition ' +
    (active ? 'text-forest' : 'text-ink-soft')

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-line bg-parchment/95 backdrop-blur md:hidden"
    >
      <Link to="/" className={itemClass(pathname === '/')}>
        <span className="text-lg leading-none">🏠</span>
        <span>{t('nav_home')}</span>
      </Link>
      <Link to="/grow-it" className={itemClass(pathname === '/grow-it')}>
        <span className="text-lg leading-none">🌾</span>
        <span>{t('nav_sell_short')}</span>
      </Link>
      <Link to="/buy-it" className={itemClass(pathname === '/buy-it')}>
        <span className="text-lg leading-none">🛒</span>
        <span>{t('nav_buy_short')}</span>
      </Link>
      {isAuthenticated ? (
        <button type="button" onClick={openPanel} className={itemClass(false) + ' relative'}>
          <span className="relative text-lg leading-none">
            🔔
            {pendingCount > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-clay px-1 text-[9px] font-bold text-white">
                {pendingCount > 9 ? '9+' : pendingCount}
              </span>
            )}
          </span>
          <span>{t('nav_offers_short')}</span>
        </button>
      ) : (
        <button type="button" onClick={() => openAuthModal()} className={itemClass(false)}>
          <span className="text-lg leading-none">👤</span>
          <span>{t('nav_login_short')}</span>
        </button>
      )}
    </nav>
  )
}

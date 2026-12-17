import { useMemo, useState } from 'react'
import CategoryNav from './CategoryNav.jsx'
import CropCard from './CropCard.jsx'
import Reveal from './Reveal.jsx'
import { useListings } from '../context/ListingsContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function ListingsSection({ categories }) {
  const { listings, loading } = useListings()
  const { t } = useLanguage()
  const [active, setActive] = useState('all')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    let list = listings.filter((c) => {
      if (c.status === 'sold') return false
      if (active !== 'all' && c.cat !== active) return false
      if (!query) return true
      return (
        c.name.toLowerCase().includes(query) ||
        c.farmer.toLowerCase().includes(query) ||
        c.village.toLowerCase().includes(query)
      )
    })

    if (sort === 'price_low') {
      list = [...list].sort((a, b) => a.price - b.price)
    } else if (sort === 'price_high') {
      list = [...list].sort((a, b) => b.price - a.price)
    } else {
      list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }
    return list
  }, [active, listings, search, sort])

  const hasFilters = active !== 'all' || search.trim() !== ''

  return (
    <section id="listings" className="bg-parchment-dark py-14 md:py-18">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-clay">
              {t('listings_eyebrow')}
            </span>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
              {t('listings_title')}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
            {t('listings_sub')}
          </p>
        </div>

        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <CategoryNav categories={categories} active={active} onChange={setActive} />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`🔍 ${t('search_listings_placeholder')}`}
              className="w-full rounded-full border border-line bg-white px-4 py-2 text-[13px] text-ink outline-none focus:border-forest sm:w-64"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-full border border-line bg-white px-4 py-2 text-[13px] font-semibold text-ink-soft outline-none focus:border-forest"
            >
              <option value="newest">{t('sort_newest')}</option>
              <option value="price_low">{t('sort_price_low')}</option>
              <option value="price_high">{t('sort_price_high')}</option>
            </select>
          </div>
        </div>

        {!loading && (
          <div className="mb-5 flex items-center justify-between text-xs text-ink-soft">
            <span>
              {t('showing_results')} <b className="text-ink">{filtered.length}</b> {t('results_word')}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setActive('all')
                  setSearch('')
                }}
                className="font-semibold text-clay hover:underline"
              >
                {t('clear_filters')}
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((crop, i) => (
            <Reveal key={crop.id} delay={(i % 8) * 70}>
              <CropCard crop={crop} />
            </Reveal>
          ))}
        </div>

        {!loading && filtered.length === 0 && (
          <div className="rounded-card border border-dashed border-line bg-white px-6 py-10 text-center text-sm text-ink-soft">
            <p>{t('listings_empty')}</p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setActive('all')
                  setSearch('')
                }}
                className="mt-3 rounded-full border border-line px-4 py-1.5 text-xs font-semibold text-forest hover:border-forest"
              >
                {t('clear_filters')}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

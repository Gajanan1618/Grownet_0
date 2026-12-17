import Modal from './Modal.jsx'
import { MANDI_RATES } from '../data/crops.js'
import { useLanguage } from '../context/LanguageContext.jsx'

const TREND_BADGE = {
  up: { glyph: '▲', cls: 'bg-forest/10 text-forest', key: 'mandi_trend_up' },
  down: { glyph: '▼', cls: 'bg-clay/10 text-clay', key: 'mandi_trend_down' },
  flat: { glyph: '—', cls: 'bg-line/60 text-ink-soft', key: 'mandi_trend_flat' },
}

export default function MandiRatesModal({ open, onClose }) {
  const { t } = useLanguage()

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-xl">
      <h2 className="font-display text-2xl font-semibold text-ink">{t('mandi_modal_title')}</h2>
      <p className="mt-1.5 text-sm text-ink-soft">{t('mandi_modal_sub')}</p>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {MANDI_RATES.map((item) => {
          const trend = TREND_BADGE[item.trend] || TREND_BADGE.flat
          return (
            <div
              key={item.name}
              className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3.5"
            >
              <div>
                <p className="font-display text-base font-semibold text-ink">{item.name}</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-clay-dark">
                  ₹{item.price} <span className="text-[11px] font-normal text-ink-faint">/ {t(`unit_${item.unit}`)}</span>
                </p>
              </div>
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${trend.cls}`}>
                <span>{trend.glyph}</span>
                {t(trend.key)}
              </span>
            </div>
          )
        })}
      </div>
    </Modal>
  )
}

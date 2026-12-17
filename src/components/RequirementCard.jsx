import { URGENCY } from '../data/requirements.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'
import { timeAgo } from '../lib/api.js'

const URGENCY_KEY = { normal: 'urgency_normal', soon: 'urgency_soon', urgent: 'urgency_urgent' }
const QUALITY_KEY = { Standard: 'grade_standard', Good: 'grade_good', Premium: 'grade_premium', Organic: 'grade_organic' }

// Urgency and quality are fixed sets chosen from RequirementForm's dropdowns
// (not free text), so translate by value with a safe fallback to the raw
// stored string for anything unexpected.
const URGENCY_KEY = { normal: 'urgency_normal', soon: 'urgency_soon', urgent: 'urgency_urgent' }
const QUALITY_KEY = { Standard: 'grade_standard', Good: 'grade_good', Premium: 'grade_premium', Organic: 'grade_organic' }

function ini(name) {
  return name.split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
}

const AVATAR_COLORS = [
  'bg-forest', 'bg-clay', 'bg-turmeric-dark', 'bg-forest-light', 'bg-clay-light',
]

export default function RequirementCard({ req, onSendOffer }) {
  const { user } = useAuth()
  const { t } = useLanguage()
  const urg = URGENCY[req.urgency] || URGENCY.normal
  const avatarColor = AVATAR_COLORS[[...String(req.id)].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
  const isOwner = !!user && user.id === req.buyerId
  const postedLabel = req.createdAt ? timeAgo(req.createdAt, t) : req.posted

  return (
    <article className="flex flex-col overflow-hidden rounded-[22px] border border-line bg-white shadow-sm transform-gpu transition-all duration-400 ease-premium hover:-translate-y-1.5 hover:shadow-soft">
      <div className={`h-1.5 w-full ${urg.band}`} />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${avatarColor}`}>
              {ini(req.buyer)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg font-semibold leading-snug text-ink">
                {req.product}
              </p>
              <p className="mt-0.5 truncate text-[12px] text-ink-soft">
                {req.buyer} · 📍 {req.loc}{postedLabel ? ` · ${postedLabel}` : ''}
              </p>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-mono text-xl font-bold leading-none text-turmeric-dark">₹{req.maxPrice}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wide text-ink-faint">{t('card_max_budget')}</p>
          </div>
        </div>

        <div className="mb-3 flex flex-col gap-1 text-[12.5px] text-ink-soft">
          <span className="flex items-center gap-1.5">
            <span className="w-4 text-center text-forest">📦</span> {req.qty.toLocaleString()} {t(`unit_${req.unit}`)} {t('card_needed')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-4 text-center text-clay">⭐</span> {QUALITY_KEY[req.quality] ? t(QUALITY_KEY[req.quality]) : req.quality}
          </span>
        </div>

        {req.desc && (
          <p className="mb-3 rounded-lg border border-line bg-parchment-dark px-3 py-2 text-[12.5px] italic leading-relaxed text-ink-soft">
            &ldquo;{req.desc}&rdquo;
          </p>
        )}

        <div className="mb-4 flex flex-wrap gap-1.5">
          {req.tags.map((tag) => (
            <span key={tag} className="rounded-md border border-line px-2 py-0.5 text-[11px] font-medium text-ink-soft">
              {QUALITY_KEY[tag] ? t(QUALITY_KEY[tag]) : tag}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-line pt-3">
          <div className="flex items-center gap-2">
            <span className={`rounded-full border px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide ${urg.badge}`}>
              {t(`${URGENCY_KEY[req.urgency]}_label`)}
            </span>
            <span className="text-[11.5px] font-medium text-ink-soft">
              <b className="text-ink">{req.offers}</b> {t('card_offers')}
            </span>
          </div>
          {!isOwner && (
            <button
              onClick={() => onSendOffer(req)}
              className="rounded-full bg-forest px-4 py-2 text-[12.5px] font-semibold text-parchment transition-all duration-200 ease-premium hover:bg-forest-dark active:scale-[0.96]"
            >
              🌾 {t('card_send_offer')}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

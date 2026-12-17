import { useLanguage } from '../context/LanguageContext.jsx'

export default function StampBadge({ className = '' }) {
  const { t } = useLanguage()
  return (
    <div
      className={
        'select-none pointer-events-none flex h-14 w-14 shrink-0 -rotate-[9deg] items-center justify-center rounded-full border-2 border-dashed border-forest/60 bg-white/80 text-forest/80 backdrop-blur ' +
        className
      }
      aria-hidden="true"
    >
      <div className="text-center leading-none">
        <div className="font-mono text-[7px] font-semibold tracking-[0.12em]">{t('verified_farmer_top')}</div>
        <div className="my-0.5 text-[11px]">✓</div>
        <div className="font-mono text-[7px] font-semibold tracking-[0.12em]">{t('verified_farmer_bottom')}</div>
      </div>
    </div>
  )
}

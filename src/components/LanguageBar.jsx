import { useLanguage } from '../context/LanguageContext.jsx'

export default function LanguageBar() {
  const { lang, setLang, languages, t } = useLanguage()

  return (
    <div className="border-b border-line bg-parchment-dark/80">
      <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-5 py-2.5 md:px-8">
        <span className="shrink-0 text-[12px] font-semibold text-ink-soft">
          🌐 {t('language_bar_label')}
        </span>
        <div className="flex items-center gap-1.5">
          {languages.map((l) => {
            const active = l.code === lang
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                className={
                  'shrink-0 rounded-full border px-3 py-1 text-[12.5px] font-semibold transition ' +
                  (active
                    ? 'border-forest bg-forest text-parchment shadow-sm'
                    : 'border-line bg-white text-ink-soft hover:border-forest hover:text-forest')
                }
              >
                {l.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

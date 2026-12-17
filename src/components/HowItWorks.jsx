import Reveal from './Reveal.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function HowItWorks() {
  const { t } = useLanguage()

  const STEPS = [
    { n: '01', title: t('how_step1_title'), farmer: t('how_step1_farmer'), buyer: t('how_step1_buyer') },
    { n: '02', title: t('how_step2_title'), farmer: t('how_step2_farmer'), buyer: t('how_step2_buyer') },
    { n: '03', title: t('how_step3_title'), farmer: t('how_step3_farmer'), buyer: t('how_step3_buyer') },
    { n: '04', title: t('how_step4_title'), farmer: t('how_step4_farmer'), buyer: t('how_step4_buyer') },
  ]

  return (
    <section id="how" className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
          {t('how_eyebrow')}
        </span>
        <h2 className="mt-2 max-w-lg font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          {t('how_title')}
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 90} className="flex flex-col gap-3 bg-white p-6">
              <span className="font-mono text-xs font-semibold text-turmeric-dark">{s.n}</span>
              <h3 className="font-display text-xl font-semibold text-ink">{s.title}</h3>
              <div className="mt-1 space-y-2 text-[13px] leading-relaxed">
                <p className="text-ink-soft">
                  <span className="font-semibold text-forest">{t('how_farmer_prefix')}</span>
                  {s.farmer}
                </p>
                <p className="text-ink-soft">
                  <span className="font-semibold text-clay">{t('how_buyer_prefix')}</span>
                  {s.buyer}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

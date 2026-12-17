import Modal from './Modal.jsx'
import { useLanguage } from '../context/LanguageContext.jsx'

export default function HelpModal({ open, onClose }) {
  const { t } = useLanguage()

  const faqs = [
    { q: t('help_q1'), a: t('help_a1') },
    { q: t('help_q2'), a: t('help_a2') },
    { q: t('help_q3'), a: t('help_a3') },
    { q: t('help_q4'), a: t('help_a4') },
  ]

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-xl">
      <h2 className="font-display text-2xl font-semibold text-ink">{t('help_title')}</h2>
      <p className="mt-1.5 text-sm text-ink-soft">{t('help_sub')}</p>

      <div className="mt-5 space-y-3">
        {faqs.map((item) => (
          <div key={item.q} className="rounded-xl border border-line bg-white p-4">
            <h3 className="text-[14px] font-semibold text-ink">{item.q}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{item.a}</p>
          </div>
        ))}
      </div>
    </Modal>
  )
}

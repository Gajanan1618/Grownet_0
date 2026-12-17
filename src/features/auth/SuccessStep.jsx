import { useLanguage } from '../../context/LanguageContext.jsx'

export default function SuccessStep({ name, roles, onClose }) {
  const { t } = useLanguage()
  const roleLabel =
    roles.includes('farmer') && roles.includes('buyer')
      ? t('role_both')
      : roles.includes('farmer')
      ? t('role_farmer')
      : t('role_buyer')

  return (
    <div className="text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-forest/10 text-2xl">
        ✓
      </div>
      <h2 className="font-display text-2xl font-semibold text-ink">
        {t('auth_success_title')} {name.split(' ')[0]}!
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        {t('auth_success_sub_prefix')} <b>{roleLabel}</b>. {t('auth_success_sub_tail')}
      </p>
      <button
        onClick={onClose}
        className="mt-6 w-full rounded-full bg-forest py-3 text-[13.5px] font-semibold text-parchment transition hover:bg-forest-dark"
      >
        {t('auth_go_home')}
      </button>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'

export default function PhoneStep({ initialPhone = '', onSubmit }) {
  const [phone, setPhone] = useState(initialPhone)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { sendOtp } = useAuth()
  const { t } = useLanguage()

  useEffect(() => {
    if (initialPhone) setPhone(initialPhone)
  }, [initialPhone])

  const digitsOnly = phone.replace(/\D/g, '').slice(-10)
  const isValid = digitsOnly.length === 10

  async function handleSubmit(e) {
    e.preventDefault()
    if (!isValid) {
      setError(t('auth_mobile_err'))
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await sendOtp(digitsOnly)
      onSubmit(digitsOnly, res.demoOtp)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="font-display text-2xl font-semibold text-ink">{t('auth_phone_title')}</h2>
      <p className="mt-1.5 text-sm text-ink-soft">{t('auth_phone_sub')}</p>

      <label className="mb-1.5 mt-6 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
        {t('auth_mobile_label')}
      </label>
      <div className="flex overflow-hidden rounded-lg border border-line focus-within:border-forest">
        <span className="flex items-center bg-parchment-dark px-3 font-mono text-sm text-ink-soft">
          +91
        </span>
        <input
          type="tel"
          inputMode="numeric"
          autoFocus
          maxLength={10}
          placeholder="98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
          className="w-full px-3 py-2.5 text-sm text-ink outline-none"
        />
      </div>
      {error && <p className="mt-2 text-[12.5px] font-medium text-clay">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="mt-6 w-full rounded-full bg-forest py-3 text-[13.5px] font-semibold text-parchment transition hover:bg-forest-dark disabled:opacity-60"
      >
        {loading ? t('auth_sending_otp') : t('auth_send_otp')}
      </button>

      <p className="mt-4 text-center text-[11.5px] leading-relaxed text-ink-faint">
        {t('auth_terms_note')}
      </p>
    </form>
  )
}

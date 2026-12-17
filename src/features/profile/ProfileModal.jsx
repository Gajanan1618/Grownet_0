import { useEffect, useRef, useState } from 'react'
import Modal from '../../components/Modal.jsx'
import SectionLabel from '../../components/SectionLabel.jsx'
import { Field, inputClass } from '../../components/FormField.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { compressImage } from '../../lib/image.js'

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function EmailVerify({ user, t }) {
  const { sendEmailVerification, confirmEmail } = useAuth()
  const [email, setEmail] = useState(user.email || '')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function run(fn) {
    setError('')
    try {
      await fn()
    } catch (err) {
      setError(err.message)
    }
  }
  const isValidEmail = /\S+@\S+\.\S+/.test(email)
  const errEl = error && <p className="mt-2 text-[12.5px] font-medium text-clay">{error}</p>

  if (user.emailVerified) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-forest/30 bg-forest/5 px-3.5 py-2.5 text-[13px]">
        <span className="text-forest">✓</span>
        <span className="text-ink-soft">
          {t('profile_email_verified')} <span className="font-medium text-ink">{user.email}</span>
        </span>
      </div>
    )
  }

  if (sent) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-parchment-dark px-3.5 py-3 text-[12.5px] text-ink-soft">
        {t('profile_email_demo_sent')} <span className="font-semibold text-ink">{email}</span>
        <button
          type="button"
          onClick={() => run(confirmEmail)}
          className="mt-2 block w-full rounded-full bg-forest py-2 text-[12.5px] font-semibold text-parchment transition hover:bg-forest-dark"
        >
          {t('profile_email_demo_confirm')}
        </button>
        {errEl}
      </div>
    )
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-forest"
        />
        <button
          type="button"
          disabled={!isValidEmail}
          onClick={() => run(async () => { await sendEmailVerification(email); setSent(true) })}
          className={
            'shrink-0 rounded-lg px-3.5 py-2 text-[12.5px] font-semibold transition ' +
            (isValidEmail ? 'bg-forest text-parchment hover:bg-forest-dark' : 'cursor-not-allowed bg-line text-ink-faint')
          }
        >
          {t('profile_email_verify_btn')}
        </button>
      </div>
      {errEl}
    </div>
  )
}

export default function ProfileModal() {
  const { user, profileModalOpen, closeProfileModal, updateProfile } = useAuth()
  const { t } = useLanguage()
  const fileInputRef = useRef(null)

  const [form, setForm] = useState(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (profileModalOpen && user) {
      setForm({
        name: user.name || '',
        roles: user.roles || ['farmer'],
        village: user.village || '',
        businessName: user.businessName || '',
        aadhaarLast4: user.aadhaarLast4 || '',
        upiId: user.upiId || '',
        gstin: user.gstin || '',
      })
      setError('')
      setSaved(false)
    } else {
      setForm(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileModalOpen])

  if (!user || !form) return null

  const isFarmer = form.roles.includes('farmer')

  const steps = [
    { done: !!user.name, label: t('profile_step_name') },
    { done: !!user.photoUrl, label: t('profile_step_photo') },
    { done: user.emailVerified, label: t('profile_step_email') },
    { done: !!user.village, label: t('profile_step_village') },
    { done: (user.aadhaarLast4 || '').length === 4, label: t('profile_step_aadhaar') },
    { done: !!user.upiId, label: t('profile_step_upi') },
  ]
  const doneCount = steps.filter((s) => s.done).length
  const pct = Math.round((doneCount / steps.length) * 100)

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }))
  }

  function toggleRole(role) {
    setForm((f) => {
      const has = f.roles.includes(role)
      if (has && f.roles.length === 1) return f // keep at least one role
      const next = has ? f.roles.filter((r) => r !== role) : [...f.roles, role]
      return { ...f, roles: next }
    })
  }

  function handlePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    compressImage(file, { maxDim: 480, quality: 0.8 })
      .then((dataUrl) => updateProfile({ photoUrl: dataUrl }))
      .catch((err) => setError(err.message))
  }

  async function handleSave(e) {
    e.preventDefault()
    if (form.aadhaarLast4 && !/^\d{4}$/.test(form.aadhaarLast4)) {
      setError(t('profile_err_aadhaar'))
      return
    }
    if (form.upiId && !/^[\w.-]+@[\w.-]+$/.test(form.upiId)) {
      setError(t('profile_err_upi'))
      return
    }
    setError('')
    try {
      await updateProfile({ ...form })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal open={profileModalOpen} onClose={closeProfileModal} maxWidth="max-w-xl">
      {/* Identity header */}
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          {user.photoUrl ? (
            <img src={user.photoUrl} alt="" className="h-16 w-16 rounded-full border border-line object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-forest text-lg font-semibold text-parchment">
              {initials(user.name)}
            </div>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label={t('profile_step_photo')}
            className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-parchment bg-turmeric text-[11px]"
          >
            📷
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-display text-xl font-semibold text-ink">{user.name}</h2>
          <p className="text-[12.5px] text-ink-soft">+91 {user.phone}</p>
          <div className="mt-1 flex gap-1.5">
            {user.roles.map((r) => (
              <span key={r} className="rounded-full bg-forest/10 px-2 py-0.5 text-[10.5px] font-semibold text-forest">
                {r === 'farmer' ? t('role_farmer') : t('role_buyer')}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Completion checklist */}
      <div className="mt-5 rounded-lg border border-line bg-white p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[13px] font-semibold text-ink">{t('profile_complete_title')}</span>
          <span className="font-mono text-[12px] font-semibold text-turmeric-dark">{pct}%</span>
        </div>
        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-turmeric transition-all" style={{ width: `${pct}%` }} />
        </div>
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {steps.map((s) => (
            <li key={s.label} className="flex items-center gap-2 text-[12px]">
              <span className={s.done ? 'text-forest' : 'text-ink-faint'}>{s.done ? '✓' : '○'}</span>
              <span className={s.done ? 'text-ink-soft line-through' : 'text-ink'}>{s.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={handleSave}>
        <SectionLabel>{t('profile_section_roles')}</SectionLabel>
        <p className="mb-2.5 text-[12px] text-ink-soft">{t('profile_roles_hint')}</p>
        <div className="grid grid-cols-2 gap-2.5">
          {['farmer', 'buyer'].map((role) => {
            const active = form.roles.includes(role)
            return (
              <button
                key={role}
                type="button"
                onClick={() => toggleRole(role)}
                className={
                  'flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-[13px] font-semibold transition ' +
                  (active
                    ? 'border-forest bg-forest/10 text-forest'
                    : 'border-line bg-white text-ink-soft hover:border-ink-faint')
                }
              >
                <span>{role === 'farmer' ? '🌾' : '🛒'}</span>
                <span>{role === 'farmer' ? t('role_farmer') : t('role_buyer')}</span>
                {active && <span className="text-xs">✓</span>}
              </button>
            )
          })}
        </div>

        <SectionLabel>{t('profile_section_contact')}</SectionLabel>
        <EmailVerify user={user} t={t} />

        <SectionLabel>{t('profile_section_identity')}</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('profile_aadhaar')} hint={t('profile_aadhaar_hint')}>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="1234"
              value={form.aadhaarLast4}
              onChange={(e) => set('aadhaarLast4', e.target.value.replace(/\D/g, ''))}
              className={inputClass}
            />
          </Field>
          <Field label={t('profile_upi')} required={isFarmer} hint={t('profile_upi_hint')}>
            <input
              type="text"
              placeholder="yourname@upi"
              value={form.upiId}
              onChange={(e) => set('upiId', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <SectionLabel>{t('profile_section_business')}</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('profile_business_name')} hint={t('profile_optional')}>
            <input
              type="text"
              placeholder="Ramdass Farms"
              value={form.businessName}
              onChange={(e) => set('businessName', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t('profile_gstin')} hint={t('profile_gstin_hint')}>
            <input
              type="text"
              placeholder="22AAAAA0000A1Z5"
              value={form.gstin}
              onChange={(e) => set('gstin', e.target.value.toUpperCase())}
              className={inputClass}
            />
          </Field>
        </div>

        <SectionLabel>{t('profile_section_basic')}</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('profile_name')} required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t('profile_village')} required>
            <input
              type="text"
              placeholder={t('listing_village_placeholder')}
              value={form.village}
              onChange={(e) => set('village', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        {error && <p className="mt-4 text-[12.5px] font-medium text-clay">{error}</p>}

        <button
          type="submit"
          className="mt-6 w-full rounded-full bg-forest py-2.5 text-[13px] font-semibold text-parchment transition hover:bg-forest-dark"
        >
          {saved ? t('profile_saved') : t('profile_save')}
        </button>
      </form>
    </Modal>
  )
}

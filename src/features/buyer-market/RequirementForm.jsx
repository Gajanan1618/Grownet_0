import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../../components/Modal.jsx'
import SectionLabel from '../../components/SectionLabel.jsx'
import { Field, inputClass } from '../../components/FormField.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { useRequirements } from '../../context/RequirementsContext.jsx'
import { CATEGORIES } from '../../data/crops.js'

const UNITS = ['kg', 'quintal', 'tonne', 'litre']
const QUALITIES = [
  { value: 'Standard', key: 'grade_standard' },
  { value: 'Good', key: 'grade_good' },
  { value: 'Premium', key: 'grade_premium' },
  { value: 'Organic', key: 'grade_organic' },
]
const URGENCIES = [
  { id: 'normal', icon: '🟢', labelKey: 'urgency_normal_label', subKey: 'urgency_normal_sub' },
  { id: 'soon', icon: '🟡', labelKey: 'urgency_soon_label', subKey: 'urgency_soon_sub' },
  { id: 'urgent', icon: '🔴', labelKey: 'urgency_urgent_label', subKey: 'urgency_urgent_sub' },
]
const FIELD_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'all')

function emptyForm(user) {
  return {
    category: '',
    product: '',
    quantity: '',
    unit: 'kg',
    quality: 'Good',
    maxPrice: '',
    needBy: '',
    loc: user?.village || '',
    urgency: 'normal',
    desc: '',
  }
}

export default function RequirementForm({ open, onClose }) {
  const { user } = useAuth()
  const { addRequirement } = useRequirements()
  const { t } = useLanguage()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(() => emptyForm(user))
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (open) {
      setForm((prev) => ({
        ...prev,
        loc: prev.loc || user?.village || '',
      }))
    }
  }, [open, user?.village])

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }))
  }

  function handleClose() {
    onClose()
    setTimeout(() => {
      setForm(emptyForm(user))
      setError('')
      setSubmitted(false)
    }, 200)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.category || !form.product.trim() || !form.quantity || !form.maxPrice || !form.loc.trim()) {
      setError(t('listing_required_err'))
      return
    }
    setError('')
    setSaving(true)
    try {
      await addRequirement({
        category: form.category,
        product: form.product.trim(),
        loc: form.loc.trim(),
        qty: Number(form.quantity),
        unit: form.unit,
        quality: form.quality,
        maxPrice: Number(form.maxPrice),
        needBy: form.needBy,
        urgency: form.urgency,
        desc: form.desc.trim() || '',
        tags: [form.quality],
      })
      setSubmitted(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (submitted) {
    return (
      <Modal open={open} onClose={handleClose} maxWidth="max-w-[440px]">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-forest/10 text-2xl">
            ✓
          </div>
          <h2 className="font-display text-2xl font-semibold text-ink">{t('req_posted_title')}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t('req_posted_body')}</p>
          <Link
            to="/grow-it"
            onClick={handleClose}
            className="mt-6 block w-full rounded-full bg-forest py-3 text-[13.5px] font-semibold text-parchment transition hover:bg-forest-dark"
          >
            {t('req_posted_cta')}
          </Link>
        </div>
      </Modal>
    )
  }

  return (
    <Modal open={open} onClose={handleClose} maxWidth="max-w-2xl">
      <h2 className="font-display text-2xl font-semibold text-ink">{t('req_form_title')}</h2>
      <p className="mt-1.5 text-sm text-ink-soft">{t('req_form_sub')}</p>

      <form onSubmit={handleSubmit}>
        <SectionLabel>{t('req_what_need')}</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('listing_category')} required>
            <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputClass}>
              <option value="">{t('listing_select')}</option>
              {FIELD_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.icon} {t(`cat_${c.id}`)}</option>
              ))}
            </select>
          </Field>
          <Field label={t('req_product_name')} required>
            <input
              type="text"
              placeholder={t('listing_crop_placeholder')}
              value={form.product}
              onChange={(e) => set('product', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label={t('listing_quantity')} required>
            <input
              type="number"
              min="1"
              placeholder="500"
              value={form.quantity}
              onChange={(e) => set('quantity', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t('listing_unit')}>
            <select value={form.unit} onChange={(e) => set('unit', e.target.value)} className={inputClass}>
              {UNITS.map((u) => <option key={u} value={u}>{t(`unit_${u}`)}</option>)}
            </select>
          </Field>
          <Field label={t('req_max_budget')} required>
            <input
              type="number"
              min="1"
              placeholder="68"
              value={form.maxPrice}
              onChange={(e) => set('maxPrice', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t('req_quality')}>
            <select value={form.quality} onChange={(e) => set('quality', e.target.value)} className={inputClass}>
              {QUALITIES.map((q) => <option key={q.value} value={q.value}>{t(q.key)}</option>)}
            </select>
          </Field>
        </div>

        <SectionLabel>{t('req_delivery')}</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('req_need_by')}>
            <input
              type="date"
              value={form.needBy}
              onChange={(e) => set('needBy', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t('req_loc')} required>
            <input
              type="text"
              placeholder={t('req_loc_placeholder')}
              value={form.loc}
              onChange={(e) => set('loc', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
            {t('req_urgency')}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {URGENCIES.map((u) => (
              <button
                type="button"
                key={u.id}
                onClick={() => set('urgency', u.id)}
                className={
                  'rounded-lg border px-3 py-2.5 text-center text-[12.5px] font-semibold transition ' +
                  (form.urgency === u.id
                    ? 'border-forest bg-forest/5 text-forest'
                    : 'border-line bg-white text-ink-soft hover:border-ink-faint')
                }
              >
                <span className="block">{u.icon} {t(u.labelKey)}</span>
                <span className="block text-[10.5px] font-normal text-ink-faint">{t(u.subKey)}</span>
              </button>
            ))}
          </div>
        </div>

        <SectionLabel>{t('req_additional')}</SectionLabel>
        <textarea
          placeholder={t('req_desc_placeholder')}
          value={form.desc}
          onChange={(e) => set('desc', e.target.value)}
          rows={3}
          className={inputClass + ' resize-none'}
        />

        {error && <p className="mt-4 text-[12.5px] font-medium text-clay">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="mt-6 w-full rounded-full bg-forest py-3 text-[13.5px] font-semibold text-parchment transition hover:bg-forest-dark disabled:opacity-60"
        >
          {saving ? t('listing_submitting') : t('req_submit')}
        </button>
      </form>
    </Modal>
  )
}

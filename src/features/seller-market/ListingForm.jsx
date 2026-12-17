import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../../components/Modal.jsx'
import SectionLabel from '../../components/SectionLabel.jsx'
import { Field, inputClass } from '../../components/FormField.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useLanguage } from '../../context/LanguageContext.jsx'
import { compressImage } from '../../lib/image.js'
import { useListings } from '../../context/ListingsContext.jsx'
import { CATEGORIES } from '../../data/crops.js'

const UNITS = ['kg', 'quintal', 'tonne', 'litre']
const GRADES = [
  { id: 'Standard', icon: '🥉', key: 'grade_standard' },
  { id: 'Good', icon: '🥈', key: 'grade_good' },
  { id: 'Premium', icon: '🥇', key: 'grade_premium' },
  { id: 'Organic', icon: '🌿', key: 'grade_organic' },
]
const CERTS = [
  { value: 'FSSAI Certified', key: 'cert_fssai' },
  { value: 'Organic Certified', key: 'cert_organic' },
  { value: 'GI Tag', key: 'cert_gi' },
]
const CROP_PRESETS = [
  { key: 'preset_wheat', icon: '🌾', category: 'grains', unit: 'quintal' },
  { key: 'preset_rice', icon: '🍚', category: 'grains', unit: 'kg' },
  { key: 'preset_tomato', icon: '🍅', category: 'vegetables', unit: 'kg' },
  { key: 'preset_onion', icon: '🧅', category: 'vegetables', unit: 'kg' },
  { key: 'preset_potato', icon: '🥔', category: 'vegetables', unit: 'kg' },
  { key: 'preset_mango', icon: '🥭', category: 'fruits', unit: 'kg' },
  { key: 'preset_milk', icon: '🥛', category: 'dairy', unit: 'litre' },
]

const FIELD_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'all')

function emptyForm(user) {
  return {
    category: '',
    cropName: '',
    variety: '',
    quantity: '',
    unit: 'kg',
    minOrder: '',
    price: '',
    grade: 'Good',
    harvestDate: '',
    village: user?.village || '',
    certs: [],
    description: '',
    videoUrl: '',
  }
}

export default function ListingForm({ open, onClose }) {
  const { user } = useAuth()
  const { addListing } = useListings()
  const { t } = useLanguage()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(() => emptyForm(user))
  const [photos, setPhotos] = useState([])
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (open) {
      setForm((prev) => ({
        ...prev,
        village: prev.village || user?.village || '',
      }))
    }
  }, [open, user?.village])

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }))
  }

  function applyPreset(preset) {
    setForm((f) => ({
      ...f,
      category: preset.category,
      cropName: t(preset.key),
      unit: preset.unit,
    }))
  }

  function toggleCert(cert) {
    setForm((f) => ({
      ...f,
      certs: f.certs.includes(cert) ? f.certs.filter((c) => c !== cert) : [...f.certs, cert],
    }))
  }

  function handlePhotos(fileList) {
    const files = Array.from(fileList).slice(0, 5 - photos.length)
    files.forEach((file) => {
      compressImage(file)
        .then((dataUrl) => setPhotos((p) => [...p, dataUrl]))
        .catch(() => setError('Could not process one of the photos — try another file'))
    })
  }

  function removePhoto(i) {
    setPhotos((p) => p.filter((_, idx) => idx !== i))
  }

  function handleClose() {
    onClose()
    setTimeout(() => {
      setForm(emptyForm(user))
      setPhotos([])
      setError('')
      setSubmitted(false)
    }, 200)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.category || !form.cropName.trim() || !form.quantity || !form.price || !form.village.trim()) {
      setError(t('listing_required_err'))
      return
    }
    const videoTrimmed = form.videoUrl.trim()
    if (videoTrimmed && !/^https?:\/\//i.test(videoTrimmed)) {
      setError('Video URL must start with http:// or https://')
      return
    }

    setError('')
    setSaving(true)
    try {
      await addListing({
        category: form.category,
        name: form.variety.trim() ? `${form.cropName.trim()} — ${form.variety.trim()}` : form.cropName.trim(),
        village: form.village.trim(),
        price: Number(form.price),
        unit: form.unit,
        qty:
          `${form.quantity} ${form.unit}` +
          (form.minOrder ? ` · min ${form.minOrder} ${form.unit}` : ''),
        grade: form.grade,
        harvested: form.harvestDate
          ? new Date(form.harvestDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
          : t('listing_freshly_listed'),
        tags: form.certs,
        photoUrl: photos[0] || '',
        photos,
        videoUrl: videoTrimmed,
        desc: form.description.trim(),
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
          <h2 className="font-display text-2xl font-semibold text-ink">{t('listing_live_title')}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {form.cropName} {t('listing_live_body')}
          </p>
          <Link
            to="/buy-it"
            onClick={handleClose}
            className="mt-6 block w-full rounded-full bg-forest py-3 text-[13.5px] font-semibold text-parchment transition hover:bg-forest-dark"
          >
            {t('listing_live_cta')}
          </Link>
        </div>
      </Modal>
    )
  }

  return (
    <Modal open={open} onClose={handleClose} maxWidth="max-w-2xl">
      <h2 className="font-display text-2xl font-semibold text-ink">{t('listing_form_title')}</h2>
      <p className="mt-1.5 text-sm text-ink-soft">{t('listing_form_sub')}</p>

      {/* 1-tap farmer quick-picks */}
      <div className="mt-4 rounded-xl border border-line bg-white p-3.5">
        <p className="mb-2 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-forest">
          ⚡ {t('listing_quick_picks')}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {CROP_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => applyPreset(p)}
              className={
                'flex items-center gap-1 rounded-full border px-3 py-1 text-[12px] font-semibold transition ' +
                (form.cropName === t(p.key)
                  ? 'border-forest bg-forest text-parchment'
                  : 'border-line bg-parchment-dark/60 text-ink hover:border-forest')
              }
            >
              <span>{p.icon}</span>
              <span>{t(p.key)}</span>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <SectionLabel>{t('listing_crop_details')}</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('listing_category')} required>
            <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputClass}>
              <option value="">{t('listing_select')}</option>
              {FIELD_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {t(`cat_${c.id}`)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('listing_crop_name')} required>
            <input
              type="text"
              placeholder={t('listing_crop_placeholder')}
              value={form.cropName}
              onChange={(e) => set('cropName', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        <div className="mt-4">
          <Field label={t('listing_variety')}>
            <input
              type="text"
              placeholder={t('listing_variety_placeholder')}
              value={form.variety}
              onChange={(e) => set('variety', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <SectionLabel>{t('listing_qty_price')}</SectionLabel>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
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
              {UNITS.map((u) => (
                <option key={u} value={u}>{t(`unit_${u}`)}</option>
              ))}
            </select>
          </Field>
          <Field label={t('listing_price_unit')} required>
            <input
              type="number"
              min="1"
              placeholder="62"
              value={form.price}
              onChange={(e) => set('price', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t('listing_min_order')}>
            <input
              type="number"
              min="1"
              placeholder="10"
              value={form.minOrder}
              onChange={(e) => set('minOrder', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
            {t('listing_grade')}
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {GRADES.map((g) => (
              <button
                type="button"
                key={g.id}
                onClick={() => set('grade', g.id)}
                className={
                  'rounded-lg border px-3 py-2.5 text-center text-[12.5px] font-semibold transition ' +
                  (form.grade === g.id
                    ? 'border-forest bg-forest/5 text-forest'
                    : 'border-line bg-white text-ink-soft hover:border-ink-faint')
                }
              >
                <span className="mr-1">{g.icon}</span>
                {t(g.key)}
              </button>
            ))}
          </div>
        </div>

        <SectionLabel>{t('listing_harvest_loc')}</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('listing_harvest_date')}>
            <input
              type="date"
              value={form.harvestDate}
              onChange={(e) => set('harvestDate', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t('listing_village')} required>
            <input
              type="text"
              placeholder={t('listing_village_placeholder')}
              value={form.village}
              onChange={(e) => set('village', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
            {t('listing_certs')}
          </label>
          <div className="flex flex-wrap gap-2">
            {CERTS.map((cert) => (
              <button
                type="button"
                key={cert.value}
                onClick={() => toggleCert(cert.value)}
                className={
                  'rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition ' +
                  (form.certs.includes(cert.value)
                    ? 'border-turmeric-dark bg-turmeric/15 text-turmeric-dark'
                    : 'border-line bg-white text-ink-soft hover:border-ink-faint')
                }
              >
                {t(cert.key)}
              </button>
            ))}
          </div>
        </div>

        <SectionLabel>{t('listing_photos')}</SectionLabel>
        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border-2 border-dashed border-line bg-white px-4 py-6 text-center transition hover:border-forest hover:bg-forest/5">
          <span className="text-2xl">📸</span>
          <span className="text-[13px] font-semibold text-ink">{t('listing_add_photos')}</span>
          <span className="text-[11.5px] text-ink-soft">{t('listing_photos_hint')}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handlePhotos(e.target.files)}
          />
        </label>
        {photos.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {photos.map((src, i) => (
              <div key={i} className="relative">
                <img src={src} alt="" className="h-16 w-16 rounded-lg border border-line object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-parchment"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4">
          <Field label={t('listing_video')} hint={t('listing_video_hint')}>
            <input
              type="url"
              placeholder="https://youtube.com/watch?v=…"
              value={form.videoUrl}
              onChange={(e) => set('videoUrl', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <SectionLabel>{t('listing_desc')}</SectionLabel>
        <textarea
          placeholder={t('listing_desc_placeholder')}
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          rows={3}
          className={inputClass + ' resize-none'}
        />

        {error && <p className="mt-4 text-[12.5px] font-medium text-clay">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="mt-6 w-full rounded-full bg-forest py-3 text-[13.5px] font-semibold text-parchment transition hover:bg-forest-dark disabled:opacity-60"
        >
          {saving ? t('listing_submitting') : t('listing_submit')}
        </button>
      </form>
    </Modal>
  )
}

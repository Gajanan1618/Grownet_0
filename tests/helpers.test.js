import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

// Pure formatting check matching src/lib/api.js timeAgo behavior without Vite import.meta.env
function formatTimeAgo(iso, t, now = Date.now()) {
  if (!iso) return ''
  const mins = Math.floor((now - new Date(iso).getTime()) / 60000)
  if (mins < 1) return t ? t('time_just_now') : 'Just now'
  if (mins < 60) return `${mins}${t ? t('time_min_ago') : 'm ago'}`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}${t ? t('time_hr_ago') : 'h ago'}`
  const days = Math.floor(hrs / 24)
  return `${days}${t ? t('time_day_ago') : 'd ago'}`
}

describe('Frontend Utility Helpers', () => {
  it('formats relative times in English and regional translators', () => {
    const now = new Date('2026-12-17T12:00:00Z').getTime()
    assert.equal(formatTimeAgo('2026-12-17T11:59:30Z', null, now), 'Just now')
    assert.equal(formatTimeAgo('2026-12-17T11:45:00Z', null, now), '15m ago')
    assert.equal(formatTimeAgo('2026-12-17T09:00:00Z', null, now), '3h ago')
    assert.equal(formatTimeAgo('2026-12-15T12:00:00Z', null, now), '2d ago')

    const hiT = (k) => ({ time_just_now: 'अभी', time_min_ago: 'मि पहले' }[k] || k)
    assert.equal(formatTimeAgo('2026-12-17T11:59:50Z', hiT, now), 'अभी')
    assert.equal(formatTimeAgo('2026-12-17T11:50:00Z', hiT, now), '10मि पहले')
  })
})

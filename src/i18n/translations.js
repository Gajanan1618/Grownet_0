import en from './locales/en.js'
import hi from './locales/hi.js'
import mr from './locales/mr.js'
import pa from './locales/pa.js'
import gu from './locales/gu.js'
import ta from './locales/ta.js'
import te from './locales/te.js'

// Flat key -> string dictionaries per language keep the bundle small and
// predictable. Every component falls back to English if a key is missing.
export const LANGUAGES = [
  { code: 'en', label: 'English', region: 'All India' },
  { code: 'hi', label: 'हिंदी', region: 'Hindi' },
  { code: 'mr', label: 'मराठी', region: 'Marathi' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ', region: 'Punjabi' },
  { code: 'gu', label: 'ગુજરાતી', region: 'Gujarati' },
  { code: 'ta', label: 'தமிழ்', region: 'Tamil' },
  { code: 'te', label: 'తెలుగు', region: 'Telugu' },
]

export const translations = { en, hi, mr, pa, gu, ta, te }

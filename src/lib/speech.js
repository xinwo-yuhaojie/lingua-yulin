const LANG_CODES = { en: 'en-US', ja: 'ja-JP', ko: 'ko-KR' }

export function voiceSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function speechRecognitionSupported() {
  return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
}

export function getVoice(langCode) {
  if (!voiceSupported()) return null
  const voices = window.speechSynthesis.getVoices()
  const code = LANG_CODES[langCode] || 'en-US'
  return (
    voices.find((v) => v.lang.replace('_', '-').toLowerCase() === code.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(code.slice(0, 2).toLowerCase())) ||
    null
  )
}

export function speak(text, langCode, { rate = 0.92, onStart, onEnd } = {}) {
  if (!voiceSupported()) return false
  const synth = window.speechSynthesis
  synth.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = LANG_CODES[langCode] || 'en-US'
  utter.rate = rate
  utter.pitch = 1
  const voice = getVoice(langCode)
  if (voice) utter.voice = voice
  utter.onstart = () => onStart?.()
  utter.onend = () => onEnd?.()
  utter.onerror = () => onEnd?.()
  synth.speak(utter)
  return true
}

export function stopSpeaking() {
  if (voiceSupported()) window.speechSynthesis.cancel()
}

export function createRecognition(langCode) {
  const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
  if (!SR) return null
  const rec = new SR()
  rec.lang = LANG_CODES[langCode] || 'en-US'
  rec.interimResults = true
  rec.continuous = false
  rec.maxAlternatives = 1
  return rec
}

function normalize(text, langCode) {
  const cleaned = String(text || '')
    .toLowerCase()
    .replace(/[.,!?;:，。！？；：、'"“”‘’「」『』…·~～\-—()（）]/g, '')
    .trim()
  return langCode === 'en' ? cleaned.replace(/\s+/g, ' ') : cleaned.replace(/\s+/g, '')
}

function levenshtein(a, b) {
  const m = a.length
  const n = b.length
  if (!m) return n
  if (!n) return m
  let prev = Array.from({ length: n + 1 }, (_, i) => i)
  for (let i = 1; i <= m; i += 1) {
    const curr = [i]
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost)
    }
    prev = curr
  }
  return prev[n]
}

export function similarity(spoken, target, langCode = 'en') {
  const a = normalize(spoken, langCode)
  const b = normalize(target, langCode)
  if (!a || !b) return { score: 0, spoken: a }
  const tokensA = langCode === 'en' ? a.split(' ') : a.split('')
  const tokensB = langCode === 'en' ? b.split(' ') : b.split('')
  const dist = levenshtein(tokensA.join(''), tokensB.join(''))
  const maxLen = Math.max(tokensA.join('').length, tokensB.join('').length)
  const score = Math.max(0, Math.min(100, Math.round((1 - dist / maxLen) * 100)))
  return { score, spoken: a }
}

import { getWord } from '../data/curriculum.js'

export const DAY = 86400000
export const MINUTE = 60000
export const SRS_STEPS = [0, 1, 2, 4, 7, 15, 30]
export const MASTER_LEVEL = 4
export const REVIEW_XP = 2

export const RATINGS = [
  { id: 'again', label: '忘记了', hint: '稍后重来', tone: 'again' },
  { id: 'hard', label: '有点模糊', hint: '明天再看', tone: 'hard' },
  { id: 'good', label: '记得', hint: '拉长间隔', tone: 'good' }
]

export const LEVEL_NAMES = ['新词', '初识', '熟悉', '掌握', '牢记', '长期记忆']

export function seedLessonWords(lexicon, words, accuracy, now = Date.now()) {
  const next = { ...(lexicon || {}) }
  const level = accuracy >= 85 ? 2 : accuracy >= 60 ? 1 : 0
  ;(words || []).forEach((word) => {
    if (next[word.id]) return
    next[word.id] = {
      wordId: word.id,
      lang: word.lang || null,
      level,
      dueAt: now + SRS_STEPS[level] * DAY,
      lastReview: null,
      seen: 1,
      correct: accuracy >= 60 ? 1 : 0
    }
  })
  return next
}

export function rateLexiconEntry(entry, rating, now = Date.now()) {
  const level = Number.isFinite(entry.level) ? entry.level : 1
  let nextLevel = level
  let dueAt = now
  if (rating === 'again') {
    nextLevel = Math.max(0, level - 2)
    dueAt = now + 10 * MINUTE
  } else if (rating === 'hard') {
    nextLevel = Math.max(1, level)
    dueAt = now + DAY
  } else {
    nextLevel = Math.min(5, level + 1)
    dueAt = now + SRS_STEPS[nextLevel] * DAY
  }
  return {
    ...entry,
    level: nextLevel,
    dueAt,
    lastReview: now,
    seen: (entry.seen || 0) + 1,
    correct: (entry.correct || 0) + (rating === 'again' ? 0 : 1)
  }
}

export function previewRating(entry, rating, now = Date.now()) {
  const rated = rateLexiconEntry(entry, rating, now)
  let label = '稍后'
  if (rating === 'hard') label = '明天'
  else if (rating === 'good') label = `${SRS_STEPS[rated.level]} 天后`
  return { ...rated, label }
}

export function getLexiconWords(progress) {
  const lexicon = progress?.lexicon || {}
  return Object.values(lexicon)
    .map((entry) => {
      const word = getWord(entry.wordId)
      return word ? { ...entry, word, id: entry.wordId } : null
    })
    .filter(Boolean)
}

export function getDueWords(progress, now = Date.now()) {
  return getLexiconWords(progress)
    .filter((item) => item.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt)
}

export function getReviewQueue(progress, limit = 12, now = Date.now()) {
  return getLexiconWords(progress)
    .sort((a, b) => a.dueAt - b.dueAt)
    .slice(0, limit)
}

export function getLexiconStats(progress, now = Date.now()) {
  const entries = getLexiconWords(progress)
  const total = entries.length
  const due = entries.filter((entry) => entry.dueAt <= now).length
  const mastered = entries.filter((entry) => entry.level >= MASTER_LEVEL).length
  const learning = total - mastered
  const fresh = entries.filter((entry) => entry.level === 0).length
  return {
    total,
    due,
    mastered,
    learning,
    fresh,
    masteryPct: total ? Math.round((mastered / total) * 100) : 0
  }
}

export function dueLabel(dueAt, now = Date.now()) {
  const diff = dueAt - now
  if (diff <= 0) {
    const overdueDays = Math.floor(-diff / DAY)
    return overdueDays >= 1 ? `逾期 ${overdueDays} 天` : '今天到期'
  }
  if (diff < DAY) return '稍后复习'
  const days = Math.round(diff / DAY)
  if (days === 1) return '明天复习'
  return `${days} 天后复习`
}

export function levelLabel(level) {
  return LEVEL_NAMES[Math.max(0, Math.min(LEVEL_NAMES.length - 1, level || 0))]
}

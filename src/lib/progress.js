import { ACHIEVEMENTS } from '../data/achievements.js'

export const DEFAULT_SKILLS = { vocab: 0, grammar: 0, listening: 0, speaking: 0 }

export function defaultProgress(username) {
  return {
    username,
    xp: 0,
    streak: 0,
    lastActive: null,
    activity: {},
    lessons: {},
    skills: { ...DEFAULT_SKILLS },
    lexicon: {},
    reviewedTotal: 0,
    reviewLog: {},
    reviewSessions: 0,
    politicsLessons: {},
    politicsMistakes: {},
    politicsCards: {},
    politicsPractice: { attempts: [], best: 0, lastAt: null, dailyXp: {} },
    politicsMistakeFixes: 0,
    achievements: [],
    prefs: {
      lang: 'en',
      level: 'A1',
      goal: 'travel',
      dailyGoal: 50
    },
    onboardingDone: false,
    createdAt: Date.now()
  }
}

export function completedCount(progress, ids) {
  return ids.filter((id) => progress.lessons[id]).length
}

export function getLevelProgress(progress, levelId, ids) {
  const done = ids.filter((id) => progress.lessons[id])
  const stars = done.reduce((n, id) => n + (progress.lessons[id].stars || 0), 0)
  return {
    total: ids.length,
    done: done.length,
    percent: ids.length ? Math.round((done.length / ids.length) * 100) : 0,
    stars
  }
}

export function getLevelUnlocked(progress, langCode, levelIndex, langLevels, levelIdsMap) {
  if (levelIndex === 0) return true
  const prev = langLevels[levelIndex - 1]
  const prevIds = levelIdsMap[prev.id] || []
  return completedCount(progress, prevIds) >= 4
}

export function isLessonUnlocked(progress, entry, langLevels, levelIdsMap) {
  if (!entry) return false
  if (!getLevelUnlocked(progress, entry.lang.code, entry.levelIndex, langLevels, levelIdsMap)) return false
  if (entry.indexInLevel === 0) return true
  const ids = levelIdsMap[entry.level.id]
  return Boolean(progress.lessons[ids[entry.indexInLevel - 1]])
}

export function getNextLesson(progress, langCode, langLevels, levelIdsMap) {
  for (let li = 0; li < langLevels.length; li += 1) {
    if (!getLevelUnlocked(progress, langCode, li, langLevels, levelIdsMap)) continue
    const ids = levelIdsMap[langLevels[li].id]
    for (let i = 0; i < ids.length; i += 1) {
      if (!progress.lessons[ids[i]]) return ids[i]
    }
  }
  return null
}

export function allCompleted(progress) {
  return Object.keys(progress.lessons).length
}

export function getStats(progress) {
  const records = Object.entries(progress.lessons || {})
  let stars = 0
  let perfect = 0
  const byType = { vocab: 0, grammar: 0, listening: 0, speaking: 0 }
  const languages = new Set()
  let minutes = 0

  records.forEach(([id, rec]) => {
    stars += rec.stars || 0
    if ((rec.stars || 0) === 3) perfect += 1
    if (byType[rec.type] !== undefined) byType[rec.type] += 1
    languages.add(id.split('-')[0])
    minutes += rec.minutes || 0
  })

  const lexicon = Object.values(progress.lexicon || {})
  const mastered = lexicon.filter((entry) => (entry.level || 0) >= 4).length
  const politicsRecords = Object.values(progress.politicsLessons || {})
  const politicsStars = politicsRecords.reduce((n, record) => n + (record.stars || 0), 0)
  const politicsMinutes = politicsRecords.reduce((n, record) => n + (record.minutes || 0), 0)
  const politicsAccuracy = politicsRecords.length
    ? Math.round(politicsRecords.reduce((n, record) => n + (record.accuracy || 0), 0) / politicsRecords.length)
    : 0

  return {
    lessonCount: records.length,
    stars,
    perfect,
    byType,
    languages: languages.size,
    languageCodes: Array.from(languages),
    words: byType.vocab * 6,
    drills: {
      vocab: byType.vocab * 6,
      grammar: byType.grammar * 4,
      listening: byType.listening * 3,
      speaking: byType.speaking * 3
    },
    minutes,
    lexiconCount: lexicon.length,
    mastered,
    reviewed: progress.reviewedTotal || 0,
    politicsCount: politicsRecords.length,
    politicsStars,
    politicsMinutes,
    politicsAccuracy,
    politicsPracticeCount: (progress.politicsPractice?.attempts || []).length,
    politicsMasteredCards: Object.keys(progress.politicsCards || {}).length,
    politicsMistakeFixes: progress.politicsMistakeFixes || 0,
    politicsMistakes: Object.keys(progress.politicsMistakes || {}).length
  }
}

export function evaluateAchievements(progress, stats, postCount) {
  const unlocked = new Set((progress.achievements || []).map((a) => (typeof a === 'string' ? a : a.id)))
  const newly = []
  ACHIEVEMENTS.forEach((ach) => {
    if (unlocked.has(ach.id)) return
    if (ach.check(progress, stats, postCount || 0)) {
      newly.push(ach)
    }
  })
  return newly
}

export function getActivityDays(progress, days) {  const out = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const key = dateKey(d)
    out.push({ key, date: d, xp: progress.activity?.[key] || 0 })
  }
  return out
}

export function dateKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getStreakAfter(progress, now = new Date()) {
  const today = dateKey(now)
  const last = progress.lastActive
  if (last === today) return progress.streak || 1
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  if (last === dateKey(yesterday)) return (progress.streak || 0) + 1
  return 1
}

export function getWeeklyActivity(progress) {
  return getActivityDays(progress, 7)
}

export function getDailyQuests(progress) {
  const today = dateKey()
  const todayLessons = Object.values(progress.lessons || {}).filter(
    (record) => record.at && dateKey(new Date(record.at)) === today
  ).length
  const xp = progress.activity?.[today] || 0
  const reviews = progress.reviewLog?.[today] || 0
  const goal = progress.prefs?.dailyGoal || 50
  const quests = [
    {
      id: 'lesson',
      label: '完成 1 节课程',
      value: Math.min(todayLessons, 1),
      target: 1,
      done: todayLessons >= 1,
      icon: 'book'
    },
    {
      id: 'xp',
      label: `获得 ${goal} XP`,
      value: Math.min(xp, goal),
      target: goal,
      done: xp >= goal,
      icon: 'spark'
    },
    {
      id: 'review',
      label: '复习 6 个词',
      value: Math.min(reviews, 6),
      target: 6,
      done: reviews >= 6,
      icon: 'refresh'
    }
  ]
  return {
    quests,
    completed: quests.filter((q) => q.done).length,
    todayLessons,
    todayXp: xp,
    todayReviews: reviews
  }
}

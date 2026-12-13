import { GOALS } from '../data/languages.js'
import { LANG_MAP, LEVEL_LESSON_IDS, TYPE_META, getLessonEntry } from '../data/curriculum.js'
import { isLessonUnlocked, getNextLesson } from './progress.js'

export function getGoal(id) {
  return GOALS.find((g) => g.id === id) || GOALS[0]
}

export function getLangEntries(langCode) {
  const lang = LANG_MAP[langCode]
  if (!lang) return []
  const entries = []
  lang.levels.forEach((level) => {
    level.units.forEach((unit) => {
      unit.lessons.forEach((lesson) => {
        const entry = getLessonEntry(lesson.id)
        if (entry) entries.push(entry)
      })
    })
  })
  return entries
}

export function entryUnlocked(progress, entry) {
  const lang = LANG_MAP[entry.lang.code]
  return isLessonUnlocked(progress, entry, lang.levels, LEVEL_LESSON_IDS)
}

export function getRecommendations(progress) {
  const langCode = progress.prefs?.lang || 'en'
  const lang = LANG_MAP[langCode] || LANG_MAP.en
  const goal = getGoal(progress.prefs?.goal)
  const skills = progress.skills || {}

  let weakest = null
  let lowest = 101
  Object.keys(skills).forEach((key) => {
    const value = skills[key]
    if (value > 0 && value < lowest) {
      lowest = value
      weakest = key
    }
  })
  const hasData = Boolean(weakest)
  if (!weakest) weakest = goal.focus[0]

  const nextId = getNextLesson(progress, langCode, lang.levels, LEVEL_LESSON_IDS)
  const nextEntry = nextId ? getLessonEntry(nextId) : null
  const entries = getLangEntries(langCode)

  const focusEntry = entries.find((e) => e.lesson.type === weakest && entryUnlocked(progress, e) && !progress.lessons[e.lesson.id])
    || entries.find((e) => e.lesson.type === weakest && entryUnlocked(progress, e))
    || nextEntry

  const recentCompleted = entries
    .filter((e) => progress.lessons[e.lesson.id])
    .sort((a, b) => new Date(progress.lessons[b.lesson.id].at) - new Date(progress.lessons[a.lesson.id].at))

  const weakReview = recentCompleted.find((e) => (progress.lessons[e.lesson.id].accuracy ?? 100) < 80)
  const reviewEntry = weakReview || recentCompleted[0] || null

  const plan = []
  const seen = new Set()
  const push = (entry, kind, reason) => {
    if (!entry || seen.has(entry.lesson.id)) return
    seen.add(entry.lesson.id)
    plan.push({ entry, kind, reason })
  }

  if (nextEntry) {
    push(nextEntry, 'continue', `继续 ${nextEntry.level.code} · ${nextEntry.unit.title}`)
  }
  if (focusEntry && focusEntry.lesson.id !== nextEntry?.lesson.id) {
    push(
      focusEntry,
      'focus',
      hasData
        ? `最近${TYPE_META[weakest].name}的准确率偏低，今天补一补`
        : `按照「${goal.label}」目标，先从${TYPE_META[weakest].name}开始`
    )
  }
  if (reviewEntry && !seen.has(reviewEntry.lesson.id)) {
    push(reviewEntry, 'review', '间隔复习，把学过的内容再捞一遍')
  }
  if (plan.length < 2) {
    const extra = entries.find((e) => entryUnlocked(progress, e) && !seen.has(e.lesson.id) && !progress.lessons[e.lesson.id])
    if (extra) push(extra, 'focus', '顺手多练一节，把节奏接上')
  }

  const focusMeta = TYPE_META[weakest]
  const note = hasData
    ? `你的${focusMeta.name}目前相对薄弱，今日路径优先安排了一次${focusMeta.name}。`
    : `根据「${goal.label}」目标，先以${focusMeta.name}建立开口的底气。`

  return {
    lang,
    goal,
    weakest,
    weakestLabel: focusMeta.name,
    note,
    plan,
    nextEntry,
    hasData
  }
}

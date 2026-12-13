import { POLITICS_MODULES } from '../data/politics/index.js'

export function getPoliticsRecord(progress, moduleId) {
  if (!progress?.politicsLessons) return null
  return progress.politicsLessons[`politics-${moduleId}`] || null
}

export function getPoliticsProgress(progress) {
  const records = progress?.politicsLessons || {}
  const doneModules = POLITICS_MODULES.filter((module) => records[module.lessonId])
  const stars = doneModules.reduce((n, module) => n + (records[module.lessonId].stars || 0), 0)
  const accuracyTotal = doneModules.reduce((n, module) => n + (records[module.lessonId].accuracy || 0), 0)
  const minutes = doneModules.reduce((n, module) => n + (records[module.lessonId].minutes || 0), 0)
  return {
    done: doneModules.length,
    total: POLITICS_MODULES.length,
    percent: POLITICS_MODULES.length ? Math.round((doneModules.length / POLITICS_MODULES.length) * 100) : 0,
    stars,
    minutes,
    avgAccuracy: doneModules.length ? Math.round(accuracyTotal / doneModules.length) : 0,
    records
  }
}

export function getNextPoliticsModule(progress) {
  const records = progress?.politicsLessons || {}
  return POLITICS_MODULES.find((module) => !records[module.lessonId]) || POLITICS_MODULES[0] || null
}

export function getNextPoliticsModuleAfter(moduleId) {
  const index = POLITICS_MODULES.findIndex((module) => module.id === moduleId)
  return index >= 0 ? POLITICS_MODULES[index + 1] || null : null
}

export function updatePoliticsMistakes(existing, results) {
  const mistakes = { ...(existing || {}) }
  let fixes = 0
  ;(results || []).forEach((result) => {
    if (!result?.id) return
    if (result.correctFlag) {
      if (mistakes[result.id]) {
        delete mistakes[result.id]
        fixes += 1
      }
      return
    }
    const previous = mistakes[result.id]
    mistakes[result.id] = {
      id: result.id,
      moduleId: result.moduleId,
      moduleName: result.moduleName,
      moduleShort: result.moduleShort,
      type: result.type,
      stem: result.stem,
      options: result.options,
      answer: result.answer,
      answers: result.answers,
      explain: result.explain,
      source: result.source,
      chosen: result.chosen,
      at: Date.now(),
      wrongCount: (previous?.wrongCount || 0) + 1
    }
  })
  return { mistakes, fixes }
}

export function getPoliticsMistakeList(progress) {
  return Object.values(progress?.politicsMistakes || {}).sort((a, b) => b.at - a.at)
}

export function getPoliticsPracticeStats(progress) {
  const practice = progress?.politicsPractice || {}
  return {
    attempts: practice.attempts || [],
    best: practice.best || 0,
    lastAt: practice.lastAt || null
  }
}

export function getPoliticsHandbookStats(progress) {
  const mastered = Object.keys(progress?.politicsCards || {}).length
  return { mastered }
}


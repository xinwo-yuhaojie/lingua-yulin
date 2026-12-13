import { POLITICS_EXAM, POLITICS_SOURCES } from './exam.js'
import { POLITICS_MODULES_A } from './modulesA.js'
import { POLITICS_MODULES_B } from './modulesB.js'

export { POLITICS_EXAM, POLITICS_SOURCES }

export const POLITICS_MODULES = [...POLITICS_MODULES_A, ...POLITICS_MODULES_B].map((module, index) => {
  const meta = {
    moduleId: module.id,
    moduleName: module.name,
    moduleShort: module.short
  }
  const cards = module.cards.map((card, cardIndex) => ({
    ...card,
    id: `politics-${module.id}-c${cardIndex + 1}`,
    ...meta
  }))
  const singles = module.singles.map((question, questionIndex) => ({
    ...question,
    id: `politics-${module.id}-s${questionIndex + 1}`,
    type: 'single',
    ...meta
  }))
  const multiples = module.multiples.map((question, questionIndex) => ({
    ...question,
    id: `politics-${module.id}-m${questionIndex + 1}`,
    type: 'multiple',
    ...meta
  }))
  return {
    ...module,
    cards,
    singles,
    multiples,
    index,
    lessonId: `politics-${module.id}`,
    cardCount: cards.length,
    choiceCount: singles.length + multiples.length,
    analysisCount: module.analysis ? 1 : 0,
    totalSteps: cards.length + singles.length + multiples.length + (module.analysis ? 1 : 0)
  }
})

export const POLITICS_MODULE_MAP = Object.fromEntries(POLITICS_MODULES.map((module) => [module.id, module]))

export const POLITICS_STRUCTURE = POLITICS_MODULES.map((module) => ({
  id: module.id,
  name: module.name,
  short: module.short,
  weight: module.weight,
  glyph: module.glyph
}))

export const ALL_POLITICS_QUESTIONS = POLITICS_MODULES.flatMap((module) => [...module.singles, ...module.multiples])
export const ALL_POLITICS_CARDS = POLITICS_MODULES.flatMap((module) => module.cards)

export const POLITICS_TOTAL = POLITICS_MODULES.length
export const POLITICS_TOTAL_CARDS = POLITICS_MODULES.reduce((n, module) => n + module.cardCount, 0)
export const POLITICS_TOTAL_CHOICES = POLITICS_MODULES.reduce((n, module) => n + module.choiceCount, 0)
export const POLITICS_TOTAL_ANALYSES = POLITICS_MODULES.reduce((n, module) => n + module.analysisCount, 0)

export function getPoliticsModule(id) {
  return POLITICS_MODULE_MAP[id] || null
}

export function getPoliticsModuleByLessonId(lessonId) {
  return POLITICS_MODULES.find((module) => module.lessonId === lessonId) || null
}

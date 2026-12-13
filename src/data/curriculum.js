import { LANGS, LEVELS } from './languages.js'
import { EN } from './contentEn.js'
import { JA } from './contentJa.js'
import { KO } from './contentKo.js'

const CONTENT = { en: EN, ja: JA, ko: KO }

export const TYPE_META = {
  vocab: {
    name: '单词记忆',
    short: '词汇',
    icon: 'cards',
    blurb: '先看卡片建立印象，再用小测把它留下来。',
    minutes: 6,
    xp: 40
  },
  grammar: {
    name: '语法练习',
    short: '语法',
    icon: 'grammar',
    blurb: '在具体句子里理解结构，每一题都有解释。',
    minutes: 7,
    xp: 45
  },
  listening: {
    name: '听力训练',
    short: '听力',
    icon: 'headphones',
    blurb: '用真实语速的短句，训练耳朵先于翻译的反应。',
    minutes: 6,
    xp: 40
  },
  speaking: {
    name: '口语跟读',
    short: '口语',
    icon: 'mic',
    blurb: '听一句、说一句，用语音评分看见自己的进步。',
    minutes: 8,
    xp: 50
  }
}

const UNIT_TITLES = {
  vocab: ['场景词集 I', '场景词集 II'],
  grammar: ['句型骨架 I', '句型骨架 II'],
  listening: ['耳朵先出发'],
  speaking: ['开口练习']
}

function buildExtraLesson(lang, levelCode, level, unitIndex, type) {
  const content = CONTENT[lang.code][levelCode]
  const meta = TYPE_META[type]
  if (type === 'listening') {
    return {
      id: `${lang.code}-${levelCode}-l1`,
      type,
      title: `${meta.short} · ${UNIT_TITLES.listening[0]}`,
      subtitle: level.units[unitIndex].subs[lang.code],
      minutes: meta.minutes,
      xp: meta.xp,
      payload: { items: content.listening }
    }
  }
  return {
    id: `${lang.code}-${levelCode}-s1`,
    type,
    title: `${meta.short} · ${UNIT_TITLES.speaking[0]}`,
    subtitle: level.units[unitIndex].subs[lang.code],
    minutes: meta.minutes,
    xp: meta.xp,
    payload: { items: content.speaking }
  }
}

export const LANGUAGES = LANGS.map((lang) => {
  const content = CONTENT[lang.code]
  const levels = LEVELS.map((level, levelIndex) => {
    const c = content[level.code]
    const units = level.units.map((unit, unitIndex) => {
      const words = c.words[unitIndex].map((w, wi) => ({
        id: `${lang.code}-${level.code}-u${unitIndex + 1}-w${wi + 1}`,
        word: w[0],
        reading: w[1],
        meaning: w[2],
        example: w[3],
        exampleCn: w[4],
        pos: w[5],
        sourceUrl: w[6]
      }))

      const vocabLesson = {
        id: `${lang.code}-${level.code}-v${unitIndex + 1}`,
        type: 'vocab',
        title: `${TYPE_META.vocab.short} · ${UNIT_TITLES.vocab[unitIndex]}`,
        subtitle: unit.subs[lang.code],
        minutes: TYPE_META.vocab.minutes,
        xp: TYPE_META.vocab.xp,
        payload: { words }
      }

      const grammarPerUnit = Math.floor(c.grammar.length / level.units.length)
      const grammarQuestions = c.grammar.slice(unitIndex * grammarPerUnit, unitIndex * grammarPerUnit + grammarPerUnit)
      const grammarLesson = {
        id: `${lang.code}-${level.code}-g${unitIndex + 1}`,
        type: 'grammar',
        title: `${TYPE_META.grammar.short} · ${UNIT_TITLES.grammar[unitIndex]}`,
        subtitle: unit.subs[lang.code],
        minutes: TYPE_META.grammar.minutes,
        xp: TYPE_META.grammar.xp,
        payload: { questions: grammarQuestions }
      }

      const extra = buildExtraLesson(lang, level.code, level, unitIndex, unitIndex === 0 ? 'listening' : 'speaking')

      return {
        id: `${lang.code}-${level.code}-u${unitIndex + 1}`,
        title: unit.title,
        subtitle: unit.subs[lang.code],
        lessons: [vocabLesson, grammarLesson, extra]
      }
    })

    return {
      id: `${lang.code}-${level.code}`,
      code: level.code,
      label: level.label,
      en: level.en,
      desc: level.desc,
      levelIndex,
      units
    }
  })

  return {
    ...lang,
    levels,
    lessonCount: levels.reduce((n, lv) => n + lv.units.reduce((m, u) => m + u.lessons.length, 0), 0),
    wordCount: levels.reduce(
      (n, lv) =>
        n +
        lv.units.reduce(
          (m, u) => m + u.lessons.filter((x) => x.type === 'vocab').reduce((k, l) => k + l.payload.words.length, 0),
          0
        ),
      0
    )
  }
})

export const LANG_MAP = Object.fromEntries(LANGUAGES.map((l) => [l.code, l]))

export const LESSON_INDEX = {}
export const LEVEL_LESSON_IDS = {}
export const LEVEL_INDEX = {}

LANGUAGES.forEach((lang) => {
  lang.levels.forEach((level) => {
    LEVEL_INDEX[level.id] = { lang, level }
    const ids = []
    level.units.forEach((unit) => {
      unit.lessons.forEach((lesson) => {
        const indexInLevel = ids.length
        ids.push(lesson.id)
        LESSON_INDEX[lesson.id] = {
          lesson,
          lang,
          level,
          unit,
          levelIndex: level.levelIndex,
          indexInLevel,
          totalInLevel: 6
        }
      })
    })
    LEVEL_LESSON_IDS[level.id] = ids
  })
})

export const ALL_LESSONS = Object.values(LESSON_INDEX)
export const TOTAL_LESSONS = ALL_LESSONS.length
export const TOTAL_WORDS = LANGUAGES.reduce((n, l) => n + l.wordCount, 0)

export const WORD_INDEX = {}
LANGUAGES.forEach((lang) => {
  lang.levels.forEach((level) => {
    level.units.forEach((unit) => {
      unit.lessons.forEach((lesson) => {
        if (lesson.type !== 'vocab') return
        lesson.payload.words.forEach((word) => {
          WORD_INDEX[word.id] = {
            ...word,
            lang: lang.code,
            level: level.code,
            unit: unit.title,
            lessonId: lesson.id
          }
        })
      })
    })
  })
})
export const ALL_WORDS = Object.values(WORD_INDEX)
export const TOTAL_WORD_CARDS = ALL_WORDS.length

export function getWord(id) {
  return WORD_INDEX[id] || null
}

export function getLessonEntry(id) {
  return LESSON_INDEX[id] || null
}

export function getLesson(id) {
  return LESSON_INDEX[id] ? LESSON_INDEX[id].lesson : null
}

export function getLanguage(code) {
  return LANG_MAP[code] || null
}

export function getNextLessonId(id) {
  const entry = LESSON_INDEX[id]
  if (!entry) return null
  const ids = LEVEL_LESSON_IDS[entry.level.id]
  const i = ids.indexOf(id)
  return i >= 0 && i < ids.length - 1 ? ids[i + 1] : null
}

export function getNextLevelFirstLesson(langCode, levelIndex) {
  const lang = LANG_MAP[langCode]
  const nextLevel = lang?.levels[levelIndex + 1]
  if (!nextLevel) return null
  return nextLevel.units[0].lessons[0].id
}

export function getFirstLesson(langCode, levelCode = 'A1') {
  const entry = LEVEL_INDEX[`${langCode}-${levelCode}`]
  return entry ? entry.level.units[0].lessons[0].id : null
}

export function getLevelLessons(langCode, levelCode) {
  const lang = LANG_MAP[langCode]
  const level = lang?.levels.find((l) => l.code === levelCode)
  return level ? level.units.flatMap((u) => u.lessons) : []
}

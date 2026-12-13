import React, { useState } from 'react'
import { Icon } from '../components/Icon.jsx'
import { Bar, Ring, Stars, Tag } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { getLevelProgress, getLevelUnlocked, isLessonUnlocked } from '../lib/progress.js'
import { LANGUAGES, LANG_MAP, LEVEL_LESSON_IDS, TYPE_META, getLessonEntry } from '../data/curriculum.js'
import { getPoliticsProgress } from '../lib/politics.js'

function defaultOpenLevel(lang, progress) {
  for (const level of lang.levels) {
    const unlocked = getLevelUnlocked(progress, lang.code, level.levelIndex, lang.levels, LEVEL_LESSON_IDS)
    const lp = getLevelProgress(progress, level.id, LEVEL_LESSON_IDS[level.id])
    if (unlocked && lp.done < lp.total) return level.code
  }
  return lang.levels[0].code
}

export default function Courses() {
  const { progress, updatePrefs, pushToast } = useStore()
  const [langCode, setLangCode] = useState(progress.prefs?.lang || 'en')
  const lang = LANG_MAP[langCode] || LANGUAGES[0]
  const [openLevels, setOpenLevels] = useState(() => {
    const initial = LANG_MAP[progress.prefs?.lang] || LANGUAGES[0]
    return { [defaultOpenLevel(initial, progress)]: true }
  })

  const totalDone = lang.levels.reduce(
    (n, level) => n + getLevelProgress(progress, level.id, LEVEL_LESSON_IDS[level.id]).done,
    0
  )
  const politicsStats = getPoliticsProgress(progress)

  const selectLang = (code) => {
    if (code === langCode) return
    setLangCode(code)
    updatePrefs({ lang: code })
    const nextLang = LANG_MAP[code]
    setOpenLevels({ [defaultOpenLevel(nextLang, progress)]: true })
  }

  const toggleLevel = (code) => {
    setOpenLevels((prev) => ({ ...prev, [code]: !prev[code] }))
  }

  const openLesson = (lesson, unlocked, levelCode, levelUnlocked) => {
    if (!unlocked) {
      const levelIndex = lang.levels.findIndex((item) => item.code === levelCode)
      const prevLevel = lang.levels[levelIndex - 1]
      pushToast(
        levelUnlocked
          ? '完成上一节课程后即可解锁这一课'
          : `完成 ${prevLevel?.code || '上一等级'} 的 4 节课后解锁本等级`,
        'info',
        'lock'
      )
      return
    }
    navigate(`/lesson/${lesson.id}`)
  }

  return (
    <div className="courses">
      <header className="page-head">
        <div>
          <p className="kicker"><span>CURRICULUM</span> 分级课程</p>
          <h1>学什么，由你的进度决定。</h1>
          <p className="page-sub">三个等级、两个主题单元，每一节都围绕一个真实场景展开。</p>
        </div>
        <div className="head-badges">
          <Tag tone="soft">{lang.name} · {totalDone}/18 节</Tag>
          <Tag tone="line">{lang.wordCount} 个高频词</Tag>
        </div>
      </header>

      <div className="lang-tabs" role="tablist" aria-label="选择语言">
        {LANGUAGES.map((item) => {
          const done = item.levels.reduce(
            (n, level) => n + (LEVEL_LESSON_IDS[level.id].filter((id) => progress.lessons[id]).length),
            0
          )
          return (
            <button
              type="button"
              key={item.code}
              role="tab"
              aria-selected={langCode === item.code}
              className={`lang-tab ${langCode === item.code ? 'active' : ''}`}
              onClick={() => selectLang(item.code)}
            >
              <span className="lang-tab-glyph">{item.glyph}</span>
              <span className="lang-tab-copy">
                <strong>{item.name}</strong>
                <span>{item.native}</span>
              </span>
              <span className="lang-tab-progress">{done}/18</span>
            </button>
          )
        })}
      </div>

      <button type="button" className="politics-entry" onClick={() => navigate('/politics')}>
        <span className="politics-entry-glyph">政</span>
        <span className="politics-entry-copy">
          <span className="politics-entry-kicker">2027 新考纲 · 跨学科专题</span>
          <strong>考研政治 · 思政专题精练</strong>
          <span>马原 · 毛中特 · 习思想 · 史纲 · 思修 · 时政</span>
        </span>
        <Tag tone="soft">{politicsStats.done}/6 专题</Tag>
        <span className="politics-entry-action">
          进入学习 <Icon name="arrow-right" size={15} />
        </span>
      </button>

      <section className="course-summary">
        <span className="course-watermark" aria-hidden="true">{lang.glyph}</span>
        <div className="course-summary-copy">
          <p className="kicker"><span>{lang.roman}</span> {lang.native.toUpperCase()}</p>
          <h2>{lang.tagline}</h2>
          <p>{lang.intro}</p>
        </div>
        <div className="course-summary-side">
          <Ring value={Math.round((totalDone / 18) * 100)} size={78} stroke={6}>
            <strong>{Math.round((totalDone / 18) * 100)}%</strong>
            <span>课程进度</span>
          </Ring>
          <div className="course-summary-stats">
            <span><strong>{totalDone}</strong> 已完成</span>
            <span><strong>{18 - totalDone}</strong> 待解锁</span>
          </div>
        </div>
      </section>

      <div className="level-accordions">
        {lang.levels.map((level) => {
          const ids = LEVEL_LESSON_IDS[level.id]
          const lp = getLevelProgress(progress, level.id, ids)
          const unlocked = getLevelUnlocked(progress, lang.code, level.levelIndex, lang.levels, LEVEL_LESSON_IDS)
          const open = Boolean(openLevels[level.code])
          const prevLevel = lang.levels[level.levelIndex - 1]

          return (
            <section className={`level-group ${open ? 'open' : ''} ${unlocked ? '' : 'locked'}`} key={level.id}>
              <button type="button" className="level-head" onClick={() => toggleLevel(level.code)} aria-expanded={open}>
                <span className="level-code">{level.code}</span>
                <span className="level-head-copy">
                  <span className="level-head-title">
                    {level.label}
                    <em>{level.en}</em>
                    {!unlocked && <Tag tone="muted"><Icon name="lock" size={12} /> 待解锁</Tag>}
                  </span>
                  <span className="level-head-desc">{level.desc}</span>
                </span>
                <span className="level-head-progress">
                  <span className="level-progress-text">{lp.done}/{lp.total} 节 · {lp.stars} 星</span>
                  <Bar value={lp.percent} />
                </span>
                <Icon name="chevron" size={18} className={`chevron ${open ? 'up' : ''}`} />
              </button>

              {open && (
                <div className="level-body">
                  {!unlocked && (
                    <p className="level-lock-note">
                      <Icon name="lock" size={14} />
                      完成 {prevLevel?.code} 的 4 节课后解锁。当前 {prevLevel ? LEVEL_LESSON_IDS[prevLevel.id].filter((id) => progress.lessons[id]).length : 0}/4。
                    </p>
                  )}
                  {level.units.map((unit) => (
                    <div className="unit-group" key={unit.id}>
                      <div className="unit-head">
                        <span className="unit-line" />
                        <div>
                          <strong>{unit.title}</strong>
                          <span>{unit.subtitle}</span>
                        </div>
                        <span className="unit-count">3 节课</span>
                      </div>
                      <div className="lesson-list">
                        {unit.lessons.map((lesson) => {
                          const entry = getLessonEntry(lesson.id)
                          const record = progress.lessons[lesson.id]
                          const unlockedLesson = isLessonUnlocked(progress, entry, lang.levels, LEVEL_LESSON_IDS)
                          const meta = TYPE_META[lesson.type]
                          return (
                            <button
                              type="button"
                              key={lesson.id}
                              className={`lesson-row ${record ? 'done' : ''} ${unlockedLesson ? '' : 'is-locked'}`}
                              onClick={() => openLesson(lesson, unlockedLesson, level.code, unlocked)}
                            >
                              <span className={`lesson-type ${lesson.type}`}>
                                <Icon name={meta.icon} size={19} />
                              </span>
                              <span className="lesson-copy">
                                <span className="lesson-meta">
                                  {meta.name} · {lesson.minutes} 分钟 · +{lesson.xp} XP
                                </span>
                                <strong>{lesson.title}</strong>
                                <span className="lesson-sub">{lesson.subtitle}</span>
                              </span>
                              <span className="lesson-status">
                                {record ? (
                                  <>
                                    <Stars count={record.stars} size={14} />
                                    <span className="accuracy">{record.accuracy}%</span>
                                    <span className="replay">再练</span>
                                  </>
                                ) : unlockedLesson ? (
                                  <span className="lesson-start">开始 <Icon name="play" size={13} /></span>
                                ) : (
                                  <span className="lesson-locked"><Icon name="lock" size={15} /> 待解锁</span>
                                )}
                              </span>
                              <span className="lesson-arrow"><Icon name="arrow-right" size={16} /></span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )
        })}
      </div>

      <p className="course-note">
        <Icon name="spark" size={15} />
        每完成一节课，下一节自动解锁；完成一个等级的 4 节课，即可进入下一个等级。
      </p>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import { Icon } from '../components/Icon.jsx'
import { Modal, Ring } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { getLessonEntry, getNextLessonId, getNextLevelFirstLesson, TYPE_META, LEVEL_LESSON_IDS } from '../data/curriculum.js'
import { isLessonUnlocked } from '../lib/progress.js'
import VocabModule from '../components/modules/VocabModule.jsx'
import GrammarModule from '../components/modules/GrammarModule.jsx'
import ListeningModule from '../components/modules/ListeningModule.jsx'
import SpeakingModule from '../components/modules/SpeakingModule.jsx'

const FOOT_NOTES = {
  vocab: '先建立印象，再用小测把词留下来。',
  grammar: '每一题都有解释，答错也没关系。',
  listening: '听不清可以慢速重播，再看原文。',
  speaking: '录音只在本机实时比对，不会上传。'
}

export default function Lesson({ lessonId }) {
  const { progress, completeLesson, pushToast } = useStore()
  const entry = getLessonEntry(lessonId)
  const allowed = entry ? isLessonUnlocked(progress, entry, entry.lang.levels, LEVEL_LESSON_IDS) : false
  const [percent, setPercent] = useState(0)
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [exitOpen, setExitOpen] = useState(false)

  useEffect(() => {
    if (entry && !allowed) {
      pushToast('这一课还没有解锁，先完成前面的课程', 'info', 'lock')
      navigate('/courses')
    }
  }, [allowed, entry, pushToast])

  if (!entry || !allowed) return null

  const { lesson, lang, level } = entry
  const meta = TYPE_META[lesson.type]

  const finish = ({ accuracy, mistakes }) => {
    const stars = accuracy >= 85 ? 3 : accuracy >= 60 ? 2 : 1
    const info = completeLesson({ lessonId, accuracy, stars }) || { gained: 0, firstTime: true, streak: progress.streak }
    setPercent(1)
    setResult({ accuracy, mistakes: mistakes || [], stars, info })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const retry = () => {
    setResult(null)
    setPercent(0)
    setAttempt((a) => a + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const leave = () => {
    if (result) navigate('/courses')
    else setExitOpen(true)
  }

  const nextId = getNextLessonId(lessonId) || (entry.indexInLevel === 5 ? getNextLevelFirstLesson(lang.code, entry.levelIndex) : null)

  const common = {
    langCode: lang.code,
    onFinish: finish,
    onProgress: setPercent
  }

  let module = null
  if (lesson.type === 'vocab') {
    module = <VocabModule key={attempt} words={lesson.payload.words} {...common} />
  } else if (lesson.type === 'grammar') {
    module = <GrammarModule key={attempt} questions={lesson.payload.questions} {...common} />
  } else if (lesson.type === 'listening') {
    module = <ListeningModule key={attempt} items={lesson.payload.items} {...common} />
  } else {
    module = <SpeakingModule key={attempt} items={lesson.payload.items} {...common} />
  }

  const resultTitle =
    result?.stars === 3 ? '这一课，读得很稳。' : result?.stars === 2 ? '完成了，比刚才更清楚。' : '完成了，再把错的看一眼。'

  return (
    <div className={`lesson-page lesson-${lesson.type}`}>
      <header className="lesson-top">
        <button type="button" className="lesson-exit" onClick={leave}>
          <Icon name="arrow-left" size={16} /> 退出
        </button>
        <div className="lesson-heading">
          <span>{lang.name} · {level.code} · {meta.name}</span>
          <strong>{lesson.title}</strong>
        </div>
        <span className="lesson-percent">{Math.round(percent * 100)}%</span>
      </header>
      <div className="lesson-progress">
        <span style={{ width: `${Math.max(percent * 100, 2)}%` }} />
      </div>

      <main className="lesson-main">
        {result ? (
          <div className="lesson-result">
            <p className="kicker"><span>SESSION COMPLETE</span> {lang.name} · {level.code}</p>
            <h1>{resultTitle}</h1>

            <div className={`result-stars ${result.stars === 3 ? 'full' : ''}`} aria-label={`${result.stars} 星`}>
              {[0, 1, 2].map((i) => (
                <span key={i} className={`result-star ${i < result.stars ? 'on' : ''}`} style={{ '--i': i }}>
                  <Icon name="star" size={40} />
                </span>
              ))}
            </div>

            <div className="result-main">
              <Ring value={result.accuracy} size={124} stroke={7}>
                <strong>{result.accuracy}%</strong>
                <span>准确率</span>
              </Ring>
              <div className="result-stats">
                <div>
                  <strong>+{result.info.gained}</strong>
                  <span>获得 XP{result.info.firstTime === false ? ' · 复习' : ''}</span>
                </div>
                <div>
                  <strong>{result.info.streak || progress.streak}<em> 天</em></strong>
                  <span>连续学习</span>
                </div>
                <div>
                  <strong>{result.stars}<em> 星</em></strong>
                  <span>本课评价</span>
                </div>
              </div>
            </div>

            {result.mistakes.length > 0 ? (
              <section className="mistakes">
                <h2>值得再看一眼</h2>
                <ul>
                  {result.mistakes.map((m, i) => (
                    <li key={`${m.prompt}-${i}`}>
                      <p className="mistake-prompt">{m.prompt}</p>
                      <div className="mistake-answers">
                        <span className="wrong">你的作答：{m.yours}</span>
                        <span className="right">参考：{m.correct}</span>
                      </div>
                      <p className="mistake-explain">{m.explain}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : result.accuracy >= 95 ? (
              <p className="perfect-note"><Icon name="spark" size={17} /> 全部答对，这一课可以收进记忆了。</p>
            ) : (
              <p className="perfect-note neutral"><Icon name="spark" size={17} /> 本课已完成。可以再听一遍原句，把节奏和重音再磨一磨。</p>
            )}

            <div className="result-actions">
              <button type="button" className="btn btn-ghost" onClick={retry}>
                <Icon name="refresh" size={16} /> 再练一次
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/courses')}>
                返回课程
              </button>
              {nextId && (
                <button type="button" className="btn btn-primary" onClick={() => navigate(`/lesson/${nextId}`)}>
                  下一课 <Icon name="arrow-right" size={16} />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="lesson-arena">{module}</div>
        )}
      </main>

      {!result && <p className="lesson-foot">{FOOT_NOTES[lesson.type]} · {lesson.subtitle}</p>}

      <Modal open={exitOpen} title="离开这节课？" onClose={() => setExitOpen(false)}>
        <p className="modal-copy">当前作答不会保存，回到课程页后可以重新开始。</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setExitOpen(false)}>继续学习</button>
          <button type="button" className="btn btn-danger" onClick={() => navigate('/courses')}>离开课程</button>
        </div>
      </Modal>
    </div>
  )
}

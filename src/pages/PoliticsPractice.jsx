import React, { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon.jsx'
import { Bar, Modal, Ring, Tag } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { ALL_POLITICS_QUESTIONS } from '../data/politics/index.js'
import { getPoliticsMistakeList, getPoliticsPracticeStats } from '../lib/politics.js'

const TOTAL_SECONDS = 600

function shuffle(list) {
  const array = [...list]
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
  return array
}

function sameSet(a = [], b = []) {
  if (a.length !== b.length) return false
  const left = [...a].sort((x, y) => x - y)
  const right = [...b].sort((x, y) => x - y)
  return left.every((value, index) => value === right[index])
}

function formatTime(seconds) {
  const safe = Math.max(0, seconds)
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`
}

function chosenText(question, chosen = []) {
  if (!chosen.length) return '未作答'
  return chosen.map((i) => `${String.fromCharCode(65 + i)}. ${question.options[i]}`).join('；')
}

function correctText(question) {
  if (question.type === 'single') return `${String.fromCharCode(65 + question.answer)}. ${question.options[question.answer]}`
  return question.answers.map((i) => `${String.fromCharCode(65 + i)}. ${question.options[i]}`).join('；')
}

export default function PoliticsPractice({ scope = '' }) {
  const { progress, completePoliticsPractice } = useStore()
  const mistakeList = getPoliticsMistakeList(progress)
  const practiceStats = getPoliticsPracticeStats(progress)
  const isMistakeMode = scope === 'mistakes'

  const makeSet = () => {
    if (isMistakeMode) {
      return shuffle(getPoliticsMistakeList(progress)).slice(0, 10)
    }
    const singles = shuffle(ALL_POLITICS_QUESTIONS.filter((question) => question.type === 'single')).slice(0, 6)
    const multiples = shuffle(ALL_POLITICS_QUESTIONS.filter((question) => question.type === 'multiple')).slice(0, 4)
    return shuffle([...singles, ...multiples])
  }

  const [phase, setPhase] = useState('intro')
  const [questions, setQuestions] = useState(() => makeSet())
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS)
  const [result, setResult] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [exitOpen, setExitOpen] = useState(false)
  const submittedRef = useRef(false)

  const current = questions[index] || null
  const answeredCount = questions.filter((question, i) => (answers[i] || []).length > 0).length
  const unanswered = questions.length - answeredCount

  const start = (regenerate = false) => {
    const nextQuestions = regenerate ? makeSet() : questions
    if (!nextQuestions.length) {
      setPhase('empty')
      return
    }
    setQuestions(nextQuestions)
    setIndex(0)
    setAnswers({})
    setSecondsLeft(TOTAL_SECONDS)
    setResult(null)
    setPhase('quiz')
    submittedRef.current = false
    window.scrollTo({ top: 0 })
  }

  const submitQuiz = () => {
    if (submittedRef.current || !questions.length) return
    submittedRef.current = true
    const results = questions.map((question, questionIndex) => {
      const chosen = answers[questionIndex] || []
      const correctFlag =
        question.type === 'single'
          ? chosen[0] === question.answer
          : sameSet(chosen, question.answers)
      return { ...question, chosen, correctFlag }
    })
    const info = completePoliticsPractice({
      results,
      duration: TOTAL_SECONDS - secondsLeft
    })
    setResult({ ...info, results, duration: TOTAL_SECONDS - secondsLeft })
    setConfirmOpen(false)
    setPhase('result')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const requestSubmit = () => {
    if (unanswered > 0) setConfirmOpen(true)
    else submitQuiz()
  }

  useEffect(() => {
    if (phase !== 'quiz') return undefined
    const timer = window.setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [phase])

  useEffect(() => {
    if (phase === 'quiz' && secondsLeft === 0) submitQuiz()
  }, [secondsLeft, phase])

  const choose = (optionIndex) => {
    if (!current) return
    setAnswers((prev) => {
      const chosen = prev[index] || []
      if (current.type === 'single') return { ...prev, [index]: [optionIndex] }
      return {
        ...prev,
        [index]: chosen.includes(optionIndex) ? chosen.filter((i) => i !== optionIndex) : [...chosen, optionIndex]
      }
    })
  }

  if (isMistakeMode && phase === 'intro' && mistakeList.length === 0) {
    return (
      <div className="politics-page">
        <header className="page-head">
          <div>
            <p className="kicker"><span>REVIEW</span> 错题重练</p>
            <h1>错题本已经清空。</h1>
            <p className="page-sub">这很好。去随机自测里继续检验自己，或回到专题继续学习。</p>
          </div>
        </header>
        <div className="practice-empty">
          <span className="practice-empty-icon"><Icon name="check" size={22} /></span>
          <p>没有待订正的错题。</p>
          <div className="practice-actions">
            <button type="button" className="btn btn-primary" onClick={() => navigate('/politics/practice')}>
              随机自测 <Icon name="arrow-right" size={16} />
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/politics')}>返回专题</button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'empty') {
    return (
      <div className="politics-page">
        <header className="page-head">
          <div>
            <p className="kicker"><span>REVIEW</span> 错题重练</p>
            <h1>没有可以重练的题目。</h1>
          </div>
        </header>
        <div className="practice-empty">
          <p>错题已经全部订正，或还没有产生错题。</p>
          <div className="practice-actions">
            <button type="button" className="btn btn-primary" onClick={() => navigate('/politics/practice')}>随机自测</button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/politics/mistakes')}>查看错题本</button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'intro') {
    return (
      <div className="politics-page practice-page">
        <header className="page-head">
          <div>
            <p className="kicker"><span>SPRINT</span> {isMistakeMode ? '错题重练' : '随机自测'}</p>
            <h1>{isMistakeMode ? '把错题，变成得分点。' : '十道题，检验一次真实水平。'}</h1>
            <p className="page-sub">
              {isMistakeMode
                ? '从错题本随机抽题，答对即可订正清除。'
                : '从六门课程的已校对题库随机抽题，单选与多选混合，限时 10 分钟。'}
            </p>
          </div>
          <div className="head-badges">
            <Tag tone="soft"><Icon name="target" size={14} /> {isMistakeMode ? `${mistakeList.length} 道错题` : '10 道题'}</Tag>
            <Tag tone="line">10 分钟</Tag>
          </div>
        </header>

        <section className="practice-intro">
          <div className="practice-intro-main">
            <p className="kicker"><span>RULES</span> 自测规则</p>
            <h2>{isMistakeMode ? '重练错题，不追求速度。' : '先做题，再看解析。'}</h2>
            <ul className="practice-rules">
              <li><span>01</span> 共 {isMistakeMode ? Math.min(mistakeList.length, 10) : 10} 道题，单选与多选混合。</li>
              <li><span>02</span> 限时 10 分钟，时间到自动交卷。</li>
              <li><span>03</span> 交卷后统一显示答案、解析与依据。</li>
              <li><span>04</span> 答错的题会进入错题本；答对错题会订正清除。</li>
            </ul>
            <div className="practice-actions">
              <button type="button" className="btn btn-primary" onClick={() => start(false)}>
                开始自测 <Icon name="arrow-right" size={16} />
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/politics')}>返回专题</button>
            </div>
            <p className="practice-xp-note">练习 XP 每日上限 20，重点是把题做明白。</p>
          </div>
          <aside className="practice-side">
            <div className="practice-side-stats">
              <div><strong>{practiceStats.attempts.length}</strong><span>累计自测</span></div>
              <div><strong>{practiceStats.best}%</strong><span>最好成绩</span></div>
              <div><strong>{mistakeList.length}</strong><span>错题待订正</span></div>
            </div>
            <p>{isMistakeMode ? '答对后，这道题会自动从错题本移除。' : '每组题从题库随机抽取，建议隔几天重做。'}</p>
          </aside>
        </section>
      </div>
    )
  }

  if (phase === 'quiz' && current) {
    const isLast = index === questions.length - 1
    const selected = answers[index] || []
    return (
      <div className="politics-page practice-page practice-quiz-page">
        <div className="practice-quiz-top">
          <button type="button" className="practice-exit" onClick={() => setExitOpen(true)}>
            <Icon name="arrow-left" size={15} /> 退出
          </button>
          <div className="practice-quiz-title">
            <span>{isMistakeMode ? '错题重练' : '随机自测'}</span>
            <strong>{index + 1} / {questions.length}</strong>
          </div>
          <span className={`practice-timer ${secondsLeft <= 60 ? 'danger' : ''}`}>
            <Icon name="clock" size={15} /> {formatTime(secondsLeft)}
          </span>
        </div>
        <div className="practice-quiz-progress">
          <Bar value={Math.round(((index + 1) / questions.length) * 100)} />
        </div>

        <div className="practice-quiz-body">
          <div className="practice-question-meta">
            <Tag tone="soft">{current.type === 'single' ? '单项选择题' : '多项选择题'}</Tag>
            <span>{current.moduleName}</span>
            <em>{current.type === 'multiple' ? '至少两个选项正确，多选少选均不得分' : '只有一个选项正确'}</em>
          </div>
          <h1 className="practice-question">{current.stem}</h1>
          <div className="option-list">
            {current.options.map((option, optionIndex) => {
              const isSelected = selected.includes(optionIndex)
              return (
                <button
                  type="button"
                  key={option}
                  className={`option ${isSelected ? 'selected' : ''}`}
                  onClick={() => choose(optionIndex)}
                >
                  <span className="option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                  <span className="option-text">{option}</span>
                  {isSelected && <span className="option-mark"><Icon name="check" size={15} /></span>}
                </button>
              )
            })}
          </div>

          <div className="practice-nav">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              <Icon name="arrow-left" size={15} /> 上一题
            </button>
            <div className="practice-dots">
              {questions.map((question, i) => {
                const answered = (answers[i] || []).length > 0
                return (
                  <button
                    type="button"
                    key={question.id}
                    className={`${i === index ? 'current' : ''} ${answered ? 'answered' : ''}`}
                    onClick={() => setIndex(i)}
                    aria-label={`第 ${i + 1} 题`}
                  />
                )
              })}
            </div>
            {isLast ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={requestSubmit}>
                交卷 <Icon name="send" size={15} />
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setIndex((i) => i + 1)}>
                下一题 <Icon name="arrow-right" size={15} />
              </button>
            )}
          </div>
          <p className="practice-quiz-hint">已作答 {answeredCount} / {questions.length} · 交卷后统一显示解析</p>
        </div>

        <Modal open={confirmOpen} title="还有题目没有作答" onClose={() => setConfirmOpen(false)}>
          <p className="modal-copy">还有 {unanswered} 道题未作答，未作答将按错误计入成绩。确定交卷吗？</p>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmOpen(false)}>继续作答</button>
            <button type="button" className="btn btn-primary" onClick={submitQuiz}>确认交卷</button>
          </div>
        </Modal>

        <Modal open={exitOpen} title="退出本次自测？" onClose={() => setExitOpen(false)}>
          <p className="modal-copy">当前作答不会保存，退出后需要重新开始。</p>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setExitOpen(false)}>继续答题</button>
            <button type="button" className="btn btn-danger" onClick={() => navigate('/politics')}>退出自测</button>
          </div>
        </Modal>
      </div>
    )
  }

  if (phase === 'result' && result) {
    const wrongCount = result.results.filter((item) => !item.correctFlag).length
    return (
      <div className="politics-page practice-page">
        <header className="practice-result-head">
          <p className="kicker"><span>PRACTICE COMPLETE</span> {isMistakeMode ? '错题重练' : '随机自测'}</p>
          <h1>{result.accuracy >= 80 ? '这组题，基本拿住了。' : '这组题，先把错的处理掉。'}</h1>
        </header>

        <section className="practice-result-main">
          <Ring value={result.accuracy} size={118} stroke={7}>
            <strong>{result.accuracy}%</strong>
            <span>本组正确率</span>
          </Ring>
          <div className="practice-result-stats">
            <div><strong>{result.correct}<em>/{result.total}</em></strong><span>答对题数</span></div>
            <div><strong>{formatTime(result.duration)}</strong><span>用时</span></div>
            <div><strong>+{result.gained}</strong><span>获得 XP</span></div>
            <div><strong>{wrongCount}</strong><span>本组错题</span></div>
          </div>
        </section>

        <div className="practice-actions practice-result-actions">
          <button type="button" className="btn btn-primary" onClick={() => start(true)}>
            再来一组 <Icon name="refresh" size={16} />
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/politics/mistakes')}>
            查看错题本
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/politics')}>返回专题</button>
        </div>

        <div className="practice-review-list">
          {result.results.map((item, i) => (
            <article className={`practice-review ${item.correctFlag ? 'ok' : 'bad'}`} key={item.id}>
              <span className="practice-review-index">{String(i + 1).padStart(2, '0')}</span>
              <div className="practice-review-copy">
                <div className="practice-review-head">
                  <span>{item.moduleShort} · {item.type === 'single' ? '单选' : '多选'}</span>
                  <em>{item.correctFlag ? '答对' : '答错'}</em>
                </div>
                <h3>{item.stem}</h3>
                <p className="practice-review-answer">
                  <span>你的作答：{chosenText(item, item.chosen)}</span>
                  <span>正确答案：{correctText(item)}</span>
                </p>
                <p className="practice-review-explain">{item.explain}</p>
                <p className="practice-review-source">依据：{item.source}</p>
              </div>
              <span className="practice-review-icon">
                <Icon name={item.correctFlag ? 'check' : 'x'} size={16} />
              </span>
            </article>
          ))}
        </div>

        <p className="practice-xp-note practice-result-note">
          答错的题已自动进入错题本；答对错题会从错题本移除。每日练习 XP 上限 20。
        </p>
      </div>
    )
  }

  return null
}

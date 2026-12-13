import React, { useState } from 'react'
import { Icon } from '../components/Icon.jsx'
import { Bar, Ring, Tag } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { LANG_MAP } from '../data/curriculum.js'
import {
  RATINGS,
  REVIEW_XP,
  SRS_STEPS,
  dueLabel,
  getDueWords,
  getLexiconStats,
  getLexiconWords,
  levelLabel,
  previewRating
} from '../lib/srs.js'

const FILTERS = [
  { id: 'all', label: '全部' },
  { id: 'due', label: '到期' },
  { id: 'learning', label: '学习中' },
  { id: 'mastered', label: '已牢记' }
]

export default function Review() {
  const { progress, rateWord } = useStore()
  const [mode, setMode] = useState('overview')
  const [queue, setQueue] = useState([])
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [results, setResults] = useState([])
  const [filter, setFilter] = useState('all')

  const now = Date.now()
  const stats = getLexiconStats(progress)
  const allWords = getLexiconWords(progress).sort((a, b) => a.dueAt - b.dueAt)
  const shownWords = allWords.filter((item) => {
    if (filter === 'due') return item.dueAt <= now
    if (filter === 'learning') return item.level < 4
    if (filter === 'mastered') return item.level >= 4
    return true
  })
  const current = queue[index] || null

  const startReview = () => {
    const due = getDueWords(progress)
    const source = due.length ? due : getLexiconWords(progress).sort((a, b) => a.dueAt - b.dueAt)
    const nextQueue = source.slice(0, 12)
    if (!nextQueue.length) return
    setQueue(nextQueue)
    setIndex(0)
    setRevealed(false)
    setResults([])
    setMode('session')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const rate = (rating) => {
    if (!current) return
    rateWord(current.id, rating)
    const nextResults = [...results, { rating, word: current.word }]
    setResults(nextResults)
    if (index + 1 >= queue.length) {
      setMode('summary')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setIndex((i) => i + 1)
      setRevealed(false)
    }
  }

  const remembered = results.filter((item) => item.rating !== 'again').length
  const accuracy = results.length ? Math.round((remembered / results.length) * 100) : 0

  if (mode === 'session' && current) {
    return (
      <div className="review-page">
        <div className="review-session">
          <div className="review-session-head">
            <button type="button" onClick={() => setMode('overview')}>
              <Icon name="arrow-left" size={15} /> 退出本轮
            </button>
            <span>{index + 1} / {queue.length}</span>
          </div>
          <Bar value={Math.round((index / queue.length) * 100)} />

          <div className="review-card">
            <span className="review-lang">
              {LANG_MAP[current.word.lang]?.name} · {current.word.level} · {current.word.pos}
            </span>
            <h1 className="review-word">{current.word.word}</h1>
            <p className="review-reading">{current.word.reading}</p>

            {revealed ? (
              <div className="review-reveal">
                <h2 className="review-meaning">{current.word.meaning}</h2>
                <p className="review-example">{current.word.example}</p>
                <p className="review-example-cn">{current.word.exampleCn}</p>
              </div>
            ) : (
              <button type="button" className="btn btn-primary review-reveal-btn" onClick={() => setRevealed(true)}>
                显示释义 <Icon name="eye" size={16} />
              </button>
            )}

            <span className="review-meta">
              第 {Math.min((current.level || 0) + 1, 6)} 阶 · {dueLabel(current.dueAt)}
            </span>
          </div>

          {revealed ? (
            <div className="review-ratings">
              {RATINGS.map((rating) => {
                const preview = previewRating(current, rating.id)
                return (
                  <button
                    type="button"
                    key={rating.id}
                    className={`rating-btn ${rating.tone}`}
                    onClick={() => rate(rating.id)}
                  >
                    <strong>{rating.label}</strong>
                    <span>{preview.label}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="review-tip">先凭记忆回想，再显示释义。想不起来也没关系。</p>
          )}
        </div>
      </div>
    )
  }

  if (mode === 'summary') {
    return (
      <div className="review-page">
        <div className="review-summary">
          <p className="kicker"><span>REVIEW COMPLETE</span> {results.length} 张词卡</p>
          <h1>{accuracy >= 80 ? '这一轮，记忆很稳。' : '这一轮，又捞回来一些。'}</h1>

          <div className="review-summary-main">
            <Ring value={accuracy} size={118} stroke={7}>
              <strong>{accuracy}%</strong>
              <span>记住比例</span>
            </Ring>
            <div className="review-summary-stats">
              <div><strong>{results.length}</strong><span>复习词卡</span></div>
              <div><strong>+{results.length * REVIEW_XP}</strong><span>获得 XP</span></div>
              <div><strong>{stats.due}</strong><span>仍到期</span></div>
            </div>
          </div>

          <p className="review-summary-note">
            新的复习时间已经排好。答不上的词会更早回来，记住的词会慢慢拉长间隔。
          </p>

          <div className="review-summary-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setMode('overview')}>
              查看词库
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/home')}>
              返回首页
            </button>
            <button type="button" className="btn btn-primary" onClick={startReview}>
              再来一轮 <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="review-page">
      <header className="page-head">
        <div>
          <p className="kicker"><span>SPACED REPETITION</span> 词库复习</p>
          <h1>让记住的，不再忘记。</h1>
          <p className="page-sub">
            每个词都会根据你的记忆表现安排下一次出现：1、2、4、7、15、30 天，逐步变成长期记忆。
          </p>
        </div>
        <div className="head-badges">
          <Tag tone="soft"><Icon name="refresh" size={14} /> 今日 {stats.due} 个到期</Tag>
          <Tag tone="line">{stats.total} 张词卡</Tag>
        </div>
      </header>

      <section className="review-hero">
        <Ring value={stats.masteryPct} size={104} stroke={6}>
          <strong>{stats.masteryPct}%</strong>
          <span>牢记率</span>
        </Ring>
        <div className="review-hero-main">
          <p className="kicker"><span>TODAY'S REVIEW</span> 记忆曲线</p>
          <h2>
            {stats.total === 0
              ? '你的词库还没有卡片'
              : stats.due > 0
                ? `今天有 ${stats.due} 个词在等你`
                : '今天没有到期的词'}
          </h2>
          <p>
            {stats.total === 0
              ? '完成第一节词汇课后，系统会自动把 6 个词收进词库，并按记忆曲线安排复习。'
              : '复习不需要重新学一遍。看到词、想起意思，再用三个等级告诉系统你记得多牢。'}
          </p>
          <div className="review-hero-actions">
            {stats.total > 0 ? (
              <button type="button" className="btn btn-primary" onClick={startReview}>
                {stats.due > 0 ? `开始复习 ${Math.min(stats.due, 12)} 个词` : '自由复习最近的词'}
                <Icon name="arrow-right" size={16} />
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => navigate('/courses')}>
                去完成词汇课 <Icon name="arrow-right" size={16} />
              </button>
            )}
            <span className="review-curve">
              记忆间隔 <b>{SRS_STEPS.slice(1).join(' → ')}</b> 天
            </span>
          </div>
        </div>
        <div className="review-hero-stats">
          <div><strong>{stats.total}</strong><span>词库总量</span></div>
          <div><strong>{stats.due}</strong><span>今日到期</span></div>
          <div><strong>{stats.mastered}</strong><span>已牢记</span></div>
        </div>
      </section>

      <div className="review-list-head">
        <div>
          <p className="kicker"><span>WORD BANK</span> 我的词库</p>
          <h2>按记忆状态查看</h2>
        </div>
        <div className="review-filters">
          {FILTERS.map((item) => (
            <button
              type="button"
              key={item.id}
              className={filter === item.id ? 'active' : ''}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {stats.total === 0 ? (
        <div className="review-empty">
          <p>还没有词卡。完成任意一节词汇课，词库会自动建立。</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/courses')}>
            去课程页 <Icon name="arrow-right" size={15} />
          </button>
        </div>
      ) : (
        <div className="word-list">
          {shownWords.map((item) => (
            <div className="word-row" key={item.id}>
              <div className="word-row-main">
                <strong>{item.word.word}</strong>
                <span>{item.word.reading}</span>
              </div>
              <div className="word-row-meaning">
                {item.word.meaning}
                <em>{LANG_MAP[item.word.lang]?.name}</em>
              </div>
              <div className="word-level">
                <span className="level-pips">
                  {[0, 1, 2, 3, 4].map((dot) => (
                    <i key={dot} className={dot < Math.max(1, item.level) ? 'on' : ''} />
                  ))}
                </span>
                <em>{levelLabel(item.level)}</em>
              </div>
              <div className={`word-due ${item.dueAt <= now ? 'is-due' : ''}`}>
                {dueLabel(item.dueAt)}
              </div>
            </div>
          ))}
          {shownWords.length === 0 && (
            <div className="review-empty">
              <p>这个分类暂时没有词卡，换个筛选看看。</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

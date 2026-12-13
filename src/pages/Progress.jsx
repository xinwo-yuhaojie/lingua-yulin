import React from 'react'
import { Icon } from '../components/Icon.jsx'
import { Bar, Stars, Tag } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { getStats, getActivityDays, getLevelProgress, dateKey } from '../lib/progress.js'
import { getLexiconStats } from '../lib/srs.js'
import { POLITICS_MODULES, POLITICS_TOTAL_CARDS, getPoliticsModule } from '../data/politics/index.js'
import {
  getPoliticsProgress,
  getPoliticsRecord,
  getPoliticsPracticeStats,
  getPoliticsMistakeList,
  getPoliticsHandbookStats
} from '../lib/politics.js'
import { getTier } from '../data/achievements.js'
import { LANGUAGES, LEVEL_LESSON_IDS, TYPE_META, getLessonEntry } from '../data/curriculum.js'

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

const SKILL_COPY = {
  vocab: '记忆与词汇识别',
  grammar: '结构判断与准确度',
  listening: '真实语速理解',
  speaking: '发音与流利度'
}

function skillAdvice(value) {
  if (value <= 0) return '还没有练习记录，从一节课开始。'
  if (value >= 80) return '保持得不错，可以挑战更难的内容。'
  if (value >= 55) return '正在成形，每天安排一次专项练习。'
  return '目前是短板，今日路径会优先安排。'
}

export default function Progress({ track = 'language' }) {
  const { progress, updatePrefs } = useStore()
  const isPolitics = track === 'politics'
  const stats = getStats(progress)
  const lexStats = getLexiconStats(progress)
  const politicsStats = getPoliticsProgress(progress)
  const practiceStats = getPoliticsPracticeStats(progress)
  const mistakeCount = getPoliticsMistakeList(progress).length
  const handbookStats = getPoliticsHandbookStats(progress)
  const tier = getTier(progress.xp || 0)
  const goal = progress.prefs?.dailyGoal || 50
  const week = getActivityDays(progress, 7)
  const calendar = getActivityDays(progress, 35)
  const maxXp = Math.max(goal, ...week.map((d) => d.xp), 20)
  const goalLine = Math.round((goal / maxXp) * 100)
  const weekTotal = week.reduce((n, d) => n + d.xp, 0)
  const weakest = Object.entries(progress.skills || {}).sort((a, b) => a[1] - b[1])[0] || ['speaking', 0]

  const recent = Object.entries(progress.lessons)
    .map(([id, record]) => ({ id, record, entry: getLessonEntry(id) }))
    .filter((item) => item.entry)
    .sort((a, b) => new Date(b.record.at) - new Date(a.record.at))
    .slice(0, 8)

  const politicsRecent = Object.entries(progress.politicsLessons || {})
    .map(([lessonId, record]) => ({ lessonId, record, module: getPoliticsModule(record.moduleId) }))
    .filter((item) => item.module)
    .sort((a, b) => new Date(b.record.at) - new Date(a.record.at))
    .slice(0, 8)

  const openCourses = (langCode) => {
    updatePrefs({ lang: langCode })
    navigate('/courses')
  }

  return (
    <div className={`progress-page ${isPolitics ? 'track-politics' : 'track-language'}`}>
      <header className="page-head">
        <div>
          <p className="kicker"><span>PROGRESS</span> 学习进度 · {isPolitics ? '考研政治' : '语言学习'}</p>
          <h1>你的学习地图，正在展开。</h1>
          <p className="page-sub">
            {isPolitics
              ? '这里记录政治专题、随机自测、错题本与背诵手册的进展。'
              : '这里记录每一次练习的准确率、时长与能力变化。'}
          </p>
        </div>
        <div className="head-badges">
          <Tag tone="soft"><Icon name="award" size={14} /> {tier.current.name}</Tag>
          <Tag tone="line">{progress.xp || 0} XP</Tag>
        </div>
      </header>

      <section className="tier-banner">
        <div className="tier-seal">
          <Icon name="trophy" size={24} />
        </div>
        <div className="tier-copy">
          <p>当前阶段 · 第 {tier.current.n} 阶</p>
          <h2>{tier.current.name}</h2>
          <span>{tier.next ? `距离「${tier.next.name}」还差 ${tier.remaining} XP` : '你已抵达语林最高阶'}</span>
        </div>
        <div className="tier-progress">
          <div className="tier-progress-labels">
            <span>{progress.xp || 0} XP</span>
            <span>{tier.next ? `${tier.next.min} XP` : 'MAX'}</span>
          </div>
          <Bar value={tier.percent} />
          <span className="tier-percent">{tier.percent}%</span>
        </div>
      </section>

      <section className="stat-row">
        <div><strong>{progress.xp || 0}</strong><span>累计经验 XP</span></div>
        <div><strong>{progress.streak || 0}<em> 天</em></strong><span>连续学习</span></div>
        {isPolitics ? (
          <>
            <div><strong>{politicsStats.done}<em>/{politicsStats.total}</em></strong><span>完成专题</span></div>
            <div><strong>{politicsStats.minutes}<em> 分钟</em></strong><span>政治学习时长</span></div>
          </>
        ) : (
          <>
            <div><strong>{stats.lessonCount}</strong><span>完成课程</span></div>
            <div><strong>{stats.minutes}<em> 分钟</em></strong><span>累计学习时长</span></div>
          </>
        )}
      </section>

      <div className="analytics-grid">
        <section className="panel weekly-panel">
          <div className="panel-title">
            <div>
              <h2>本周节奏</h2>
              <p>过去 7 天的经验获取</p>
            </div>
            <span className="panel-badge">{weekTotal} XP</span>
          </div>
          <div className="chart-wrap">
            <div className="chart-area">
              <div className="chart-goal" style={{ bottom: `${goalLine}%` }}>
                <span>目标 {goal}</span>
              </div>
              {week.map((d) => {
                const height = Math.max(4, Math.round((d.xp / maxXp) * 100))
                const isToday = dateKey(d.date) === dateKey()
                return (
                  <div className="chart-col" key={d.key}>
                    <span className="chart-value">{d.xp > 0 ? d.xp : ''}</span>
                    <div className="chart-track">
                      <span className={`chart-fill ${isToday ? 'today' : ''}`} style={{ height: `${height}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="chart-days">
              {week.map((d) => (
                <span key={d.key} className={dateKey(d.date) === dateKey() ? 'today' : ''}>周{WEEKDAYS[d.date.getDay()]}</span>
              ))}
            </div>
          </div>
          <p className="panel-footnote">今日已获得 {progress.activity?.[dateKey()] || 0} XP，目标 {goal} XP。</p>
        </section>

        <section className="panel heat-panel">
          <div className="panel-title">
            <div>
              <h2>学习日历</h2>
              <p>最近 5 周的学习足迹</p>
            </div>
            <span className="panel-badge">
              {isPolitics ? `${politicsStats.done}/${politicsStats.total} 专题` : `${stats.languages} 门语言`}
            </span>
          </div>
          <div className="heatmap">
            {calendar.map((d) => {
              const level = d.xp === 0 ? 0 : d.xp <= 40 ? 1 : d.xp <= 80 ? 2 : 3
              return (
                <span
                  key={d.key}
                  className={`heat-cell heat-${level}`}
                  title={`${d.date.getMonth() + 1} 月 ${d.date.getDate()} 日 · ${d.xp} XP`}
                />
              )
            })}
          </div>
          <div className="heat-legend">
            <span>少</span>
            <i className="heat-cell heat-0" /><i className="heat-cell heat-1" /><i className="heat-cell heat-2" /><i className="heat-cell heat-3" />
            <span>多</span>
          </div>
          <p className="panel-footnote">保持每周 3 次以上的学习频率，记忆留存会更稳定。</p>
        </section>
      </div>

      {!isPolitics && (
        <>
          <section className="panel skills-panel">
            <div className="panel-title">
              <div>
                <h2>四维能力</h2>
                <p>基于最近练习的准确率估算，会随每次课程动态更新</p>
              </div>
              <span className="weak-chip">当前弱项 · {TYPE_META[weakest[0]]?.name}</span>
            </div>
            <div className="skills-grid">
              {Object.entries(TYPE_META).map(([key, meta]) => {
                const value = progress.skills?.[key] || 0
                return (
                  <div className={`skill-block ${weakest[0] === key ? 'is-weak' : ''}`} key={key}>
                    <div className="skill-block-head">
                      <span className="skill-block-icon"><Icon name={meta.icon} size={19} /></span>
                      <div>
                        <strong>{meta.name}</strong>
                        <span>{SKILL_COPY[key]}</span>
                      </div>
                      <em>{value}</em>
                    </div>
                    <Bar value={value} />
                    <p>{skillAdvice(value)}</p>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="panel lexicon-panel">
            <div className="panel-title">
              <div>
                <h2>词汇记忆</h2>
                <p>间隔复习让「学过」慢慢变成「记住」，复习会同步计入每日任务</p>
              </div>
              <button type="button" className="text-link" onClick={() => navigate('/review')}>
                去复习 <Icon name="arrow-right" size={14} />
              </button>
            </div>
            <div className="lexicon-summary">
              <div className="lexicon-stats">
                <div><strong>{lexStats.total}</strong><span>词库总量</span></div>
                <div><strong>{lexStats.due}</strong><span>今日到期</span></div>
                <div><strong>{lexStats.mastered}</strong><span>已牢记</span></div>
                <div><strong>{lexStats.masteryPct}%</strong><span>牢记率</span></div>
              </div>
              <div className="lexicon-progress">
                <div className="lexicon-progress-head">
                  <span>牢记进度</span>
                  <em>{lexStats.mastered} / {lexStats.total || '—'}</em>
                </div>
                <Bar value={lexStats.masteryPct} />
                <p>系统会按 1 / 2 / 4 / 7 / 15 / 30 天的间隔安排复习；答错的词会更早回来。</p>
              </div>
            </div>
          </section>

          <section className="panel language-panel">
            <div className="panel-title">
              <div>
                <h2>语言分布</h2>
                <p>三种语言的学习进度彼此独立，切换主学语言不会丢失记录</p>
              </div>
            </div>
            <div className="lang-progress-list">
              {LANGUAGES.map((lang) => {
                const done = lang.levels.reduce(
                  (n, level) => n + LEVEL_LESSON_IDS[level.id].filter((id) => progress.lessons[id]).length,
                  0
                )
                return (
                  <button type="button" className="lang-progress-row" key={lang.code} onClick={() => openCourses(lang.code)}>
                    <span className={`lang-progress-glyph mood-${lang.mood}`}>{lang.glyph}</span>
                    <span className="lang-progress-copy">
                      <span className="lang-progress-title">
                        <strong>{lang.name}</strong>
                        <em>{lang.native}</em>
                        {progress.prefs?.lang === lang.code && <Tag tone="soft">主学中</Tag>}
                      </span>
                      <span className="lang-level-bars">
                        {lang.levels.map((level) => {
                          const lp = getLevelProgress(progress, level.id, LEVEL_LESSON_IDS[level.id])
                          return (
                            <span className="lang-level-bar" key={level.id}>
                              <em>{level.code}</em>
                              <Bar value={lp.percent} />
                            </span>
                          )
                        })}
                      </span>
                    </span>
                    <span className="lang-progress-total">{done}<em>/18</em></span>
                    <Icon name="arrow-right" size={17} />
                  </button>
                )
              })}
            </div>
          </section>
        </>
      )}

      {isPolitics && (
        <section className="panel politics-progress-panel">
          <div className="panel-title">
            <div>
              <h2>考研政治 · 2027</h2>
              <p>六门课程专题进度，按 2027 年考试大纲整理</p>
            </div>
            <button type="button" className="text-link" onClick={() => navigate('/politics')}>
              进入专题 <Icon name="arrow-right" size={14} />
            </button>
          </div>
          <div className="politics-progress-body">
            <div className="politics-progress-stats">
              <div><strong>{politicsStats.done}<em>/{politicsStats.total}</em></strong><span>完成专题</span></div>
              <div><strong>{politicsStats.stars}</strong><span>累计星数</span></div>
              <div><strong>{politicsStats.avgAccuracy}%</strong><span>平均准确率</span></div>
            </div>
            <div className="politics-module-chips">
              {POLITICS_MODULES.map((module) => {
                const record = getPoliticsRecord(progress, module.id)
                return (
                  <button
                    type="button"
                    key={module.id}
                    className={`politics-chip ${record ? 'done' : ''}`}
                    onClick={() => navigate(`/politics/${module.id}`)}
                  >
                    <span className="politics-chip-glyph">{module.glyph}</span>
                    <span className="politics-chip-name">{module.short}</span>
                    {record ? <Icon name="check" size={12} /> : <em>未开始</em>}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="politics-extra-stats">
            <div><strong>{practiceStats.attempts.length}</strong><span>随机自测次数</span></div>
            <div><strong>{practiceStats.best}%</strong><span>自测最好成绩</span></div>
            <div><strong>{mistakeCount}</strong><span>错题待订正</span></div>
            <div><strong>{handbookStats.mastered}<em>/{POLITICS_TOTAL_CARDS}</em></strong><span>背诵手册已背</span></div>
          </div>
        </section>
      )}

      <section className="panel recent-panel">
        <div className="panel-title">
          <div>
            <h2>最近记录</h2>
            <p>
              {isPolitics
                ? (politicsStats.done ? `已完成 ${politicsStats.done} 个专题，累计 ${politicsStats.stars} 颗星` : '还没有记录')
                : (stats.lessonCount ? `已完成 ${stats.lessonCount} 节课，累计 ${stats.stars} 颗星` : '还没有记录')}
            </p>
          </div>
          <button type="button" className="text-link" onClick={() => navigate(isPolitics ? '/politics' : '/courses')}>
            {isPolitics ? '去专题' : '去上课'} <Icon name="arrow-right" size={14} />
          </button>
        </div>

        {isPolitics ? (
          politicsRecent.length === 0 ? (
            <div className="recent-empty">
              <p>完成第一个政治专题后，这里会长出你的第一条学习记录。</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/politics')}>
                选择第一个专题 <Icon name="arrow-right" size={15} />
              </button>
            </div>
          ) : (
            <ul className="recent-list">
              {politicsRecent.map(({ lessonId, record, module }) => (
                <li key={lessonId}>
                  <button type="button" className="recent-row" onClick={() => navigate(`/politics/${module.id}`)}>
                    <span className="lesson-type politics-type">{module.glyph}</span>
                    <span className="recent-copy">
                      <strong>{module.name}</strong>
                      <span>{new Date(record.at).toLocaleDateString('zh-CN')} · 准确率 {record.accuracy}%</span>
                    </span>
                    <Stars count={record.stars} size={13} />
                    <Icon name="arrow-right" size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )
        ) : recent.length === 0 ? (
          <div className="recent-empty">
            <p>完成第一节课后，这里会长出你的第一条学习记录。</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/courses')}>
              选择第一节课 <Icon name="arrow-right" size={15} />
            </button>
          </div>
        ) : (
          <ul className="recent-list">
            {recent.map(({ id, record, entry }) => (
              <li key={id}>
                <button type="button" className="recent-row" onClick={() => navigate(`/lesson/${id}`)}>
                  <span className={`lesson-type ${entry.lesson.type}`}>
                    <Icon name={TYPE_META[entry.lesson.type].icon} size={17} />
                  </span>
                  <span className="recent-copy">
                    <strong>{entry.lesson.title}</strong>
                    <span>
                      {entry.lang.name} {entry.level.code} · {new Date(record.at).toLocaleDateString('zh-CN')} · 准确率 {record.accuracy}%
                    </span>
                  </span>
                  <Stars count={record.stars} size={13} />
                  <Icon name="arrow-right" size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

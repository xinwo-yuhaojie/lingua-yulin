import React from 'react'
import { Icon } from '../components/Icon.jsx'
import { Avatar, Bar, Ring, Tag, formatRelative } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { getRecommendations, getLangEntries, entryUnlocked } from '../lib/path.js'
import { getStats, getActivityDays, dateKey, getDailyQuests } from '../lib/progress.js'
import { getLexiconStats } from '../lib/srs.js'
import { getNextPoliticsModule, getPoliticsProgress } from '../lib/politics.js'
import { getTier } from '../data/achievements.js'
import { LANG_MAP, TYPE_META, LEVEL_LESSON_IDS } from '../data/curriculum.js'

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

function greetingFor(hour) {
  if (hour < 6) return '夜深了'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

export default function Home() {
  const { user, progress, posts } = useStore()
  const name = user?.displayName || user?.username || '学习者'
  const now = new Date()
  const dailyXp = progress.activity?.[dateKey()] || 0
  const goal = progress.prefs?.dailyGoal || 50
  const goalPct = Math.min(100, Math.round((dailyXp / goal) * 100))
  const rec = getRecommendations(progress)
  const stats = getStats(progress)
  const tier = getTier(progress.xp || 0)
  const week = getActivityDays(progress, 7)
  const weekTotal = week.reduce((n, d) => n + d.xp, 0)
  const maxXp = Math.max(goal, ...week.map((d) => d.xp), 20)
  const entry = rec.nextEntry || rec.plan[0]?.entry || null
  const lesson = entry?.lesson
  const levelIds = lesson ? LEVEL_LESSON_IDS[entry.level.id] : []
  const levelDone = lesson ? levelIds.filter((id) => progress.lessons[id]).length : 0
  const langEntries = getLangEntries(progress.prefs?.lang)
  const weakest = rec.weakest
  const recentPosts = [...posts].sort((a, b) => b.createdAt - a.createdAt).slice(0, 2)
  const lexStats = getLexiconStats(progress)
  const questData = getDailyQuests(progress)
  const politicsStats = getPoliticsProgress(progress)
  const nextPolitics = getNextPoliticsModule(progress)

  const typeTargets = {}
  Object.keys(TYPE_META).forEach((type) => {
    const candidates = langEntries.filter((e) => e.lesson.type === type)
    const unlockedCandidates = candidates.filter((e) => entryUnlocked(progress, e))
    const target =
      unlockedCandidates.find((e) => !progress.lessons[e.lesson.id]) ||
      unlockedCandidates.find((e) => progress.lessons[e.lesson.id]) ||
      null
    typeTargets[type] = target ? { id: target.lesson.id, available: true } : { id: null, available: false }
  })

  const levelProgressPct = lesson ? Math.round((levelDone / 6) * 100) : 0

  return (
    <div className="home">
      <header className="page-head home-head">
        <div>
          <p className="kicker"><span>{now.getMonth() + 1} 月 {now.getDate()} 日 · 周{WEEKDAYS[now.getDay()]}</span> DAILY SESSION</p>
          <h1>{greetingFor(now.getHours())}，{name}。</h1>
          <p className="page-sub">今天想往前走一点，还是把昨天再听一遍？</p>
        </div>
        <div className="head-badges">
          <Tag tone="soft"><Icon name="flame" size={14} /> 连续 {progress.streak || 0} 天</Tag>
          <Tag tone="line">{tier.current.name} · {progress.xp || 0} XP</Tag>
        </div>
      </header>

      <section className="continue-band">
        <div className="continue-copy">
          <p className="band-eyebrow">
            <span className="band-pulse" />
            继续学习 · {rec.lang.name} {entry?.level?.code || progress.prefs?.level} {entry?.level?.label || ''}
          </p>
          {lesson ? (
            <>
              <h2>{lesson.title}</h2>
              <p className="band-desc">{TYPE_META[lesson.type].blurb}</p>
              <div className="band-meta">
                <span><Icon name="clock" size={15} /> {lesson.minutes} 分钟</span>
                <span><Icon name="spark" size={15} /> +{lesson.xp} XP</span>
                <span><Icon name="book" size={15} /> 本等级 {levelDone}/6 节</span>
              </div>
              <div className="band-actions">
                <button type="button" className="btn btn-light" onClick={() => navigate(`/lesson/${lesson.id}`)}>
                  {progress.lessons[lesson.id] ? '复习这一课' : '继续这一课'}
                  <Icon name="arrow-right" size={17} />
                </button>
                <button type="button" className="band-link" onClick={() => navigate('/courses')}>
                  查看完整课程 <Icon name="arrow-up-right" size={14} />
                </button>
              </div>
            </>
          ) : (
            <>
              <h2>所有课程都已完成。</h2>
              <p className="band-desc">去挑一节喜欢的课复习，或者切换到另一种语言重新开始。</p>
              <div className="band-actions">
                <button type="button" className="btn btn-light" onClick={() => navigate('/courses')}>
                  去课程页 <Icon name="arrow-right" size={17} />
                </button>
              </div>
            </>
          )}
        </div>
        <div className="continue-side">
          <Ring value={goalPct} size={112} stroke={7}>
            <strong>{dailyXp}<em>/{goal}</em></strong>
            <span>今日 XP</span>
          </Ring>
          <div className="continue-side-meta">
            <span>{goalPct >= 100 ? '今日目标已完成' : `再获得 ${goal - dailyXp} XP 达标`}</span>
            <span>{lesson ? `${lesson.minutes} 分钟就能前进一小步` : '保持节奏，明天见'}</span>
          </div>
        </div>
        <span className="band-watermark" aria-hidden="true">{rec.lang.glyph}</span>
      </section>

      <section className="review-strip">
        <span className="review-strip-icon"><Icon name="refresh" size={20} /></span>
        <div className="review-strip-copy">
          <p className="kicker"><span>REVIEW</span> 间隔复习</p>
          <h3>
            {lexStats.total === 0
              ? '完整的词库，从第一节词汇课开始'
              : lexStats.due > 0
                ? `${lexStats.due} 个词今天到期`
                : '今天的词卡已经复习完了'}
          </h3>
          <p>
            {lexStats.total === 0
              ? '每一次词汇课都会生成记忆卡片，按 1 / 2 / 4 / 7 / 15 / 30 天的节奏回到你面前。'
              : `共 ${lexStats.total} 个词 · 已牢记 ${lexStats.mastered} 个 · 复习会自动计入每日任务。`}
          </p>
        </div>
        <div className="review-strip-meter">
          <div>
            <span>牢记进度</span>
            <strong>{lexStats.mastered}/{lexStats.total || 0}</strong>
          </div>
          <Bar value={lexStats.masteryPct} />
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate(lexStats.total ? '/review' : '/courses')}
        >
          {lexStats.total === 0 ? '去建立词库' : lexStats.due > 0 ? '开始复习' : '查看词库'}
          <Icon name="arrow-right" size={15} />
        </button>
      </section>

      <section className="politics-strip">
        <span className="politics-strip-glyph">政</span>
        <div className="politics-strip-copy">
          <p className="kicker"><span>2027</span> 考研政治</p>
          <h3>六门课程，一张考卷。</h3>
          <p>
            {politicsStats.done === 0
              ? '按 2027 新考纲整理：6 个专题、30 道选择题、6 道材料分析，每题都有官方依据。'
              : `已完成 ${politicsStats.done}/6 个专题 · 平均准确率 ${politicsStats.avgAccuracy}% · 累计 ${politicsStats.stars} 星`}
          </p>
        </div>
        <div className="politics-strip-progress">
          <div>
            <span>专题进度</span>
            <strong>{politicsStats.done}/6</strong>
          </div>
          <Bar value={politicsStats.percent} />
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/politics')}>
          {politicsStats.done === 0 ? '进入专题' : politicsStats.done >= 6 ? '复习专题' : `继续 · ${nextPolitics?.short}`}
          <Icon name="arrow-right" size={15} />
        </button>
      </section>

      <div className="home-grid">
        <section className="home-block path-block">
          <div className="block-head">
            <div>
              <p className="kicker"><span>PATH</span> 今日路径</p>
              <h2>{rec.plan.length >= 3 ? '今天的三步' : rec.plan.length === 2 ? '今天的两步' : '从这一课开始'}</h2>
            </div>
            <button type="button" className="text-link" onClick={() => navigate('/progress')}>
              查看能力画像 <Icon name="arrow-up-right" size={14} />
            </button>
          </div>
          <p className="block-note">{rec.note}</p>
          <ol className="path-list">
            {rec.plan.map((item, i) => (
              <li key={`${item.entry.lesson.id}-${item.kind}`}>
                <button
                  type="button"
                  className={`path-item ${item.kind}`}
                  onClick={() => navigate(`/lesson/${item.entry.lesson.id}`)}
                >
                  <span className="path-number">0{i + 1}</span>
                  <span className="path-icon"><Icon name={TYPE_META[item.entry.lesson.type].icon} size={20} /></span>
                  <span className="path-copy">
                    <span className="path-meta">
                      {item.entry.lang.name} {item.entry.level.code} · {TYPE_META[item.entry.lesson.type].name}
                      {item.kind === 'focus' && <em className="path-focus">弱项强化</em>}
                      {item.kind === 'review' && <em className="path-focus review">复习</em>}
                    </span>
                    <strong>{item.entry.lesson.title}</strong>
                    <span className="path-reason">{item.reason}</span>
                  </span>
                  <span className="path-time">{item.entry.lesson.minutes} 分钟</span>
                  <span className="path-go"><Icon name="arrow-right" size={16} /></span>
                </button>
              </li>
            ))}
          </ol>
        </section>

        <aside className="home-side">
          <section className="side-block quest-block">
            <div className="side-block-head">
              <h3>今日任务</h3>
              <span>{questData.completed}/3 完成</span>
            </div>
            <div className="quest-list">
              {questData.quests.map((quest) => (
                <div className={`quest-row ${quest.done ? 'done' : ''}`} key={quest.id}>
                  <span className="quest-check">{quest.done ? <Icon name="check" size={10} /> : null}</span>
                  <div className="quest-copy">
                    <strong>{quest.label}</strong>
                    <Bar value={Math.round((quest.value / quest.target) * 100)} />
                  </div>
                  <span className="quest-progress">{quest.value}/{quest.target}</span>
                </div>
              ))}
            </div>
            <p className="side-footnote">
              {questData.completed === 3 ? '今日任务全部完成，节奏很好。' : '完成任务会让每日路径更准确。'}
            </p>
          </section>

          <section className="side-block">
            <div className="side-block-head">
              <h3>本周节奏</h3>
              <span>{weekTotal} XP</span>
            </div>
            <div className="week-bars">
              {week.map((d) => {
                const height = Math.max(6, Math.round((d.xp / maxXp) * 100))
                const isToday = dateKey(d.date) === dateKey()
                return (
                  <div className="week-bar" key={d.key}>
                    <div className="bar-track">
                      <span
                        className={`bar-fill ${isToday ? 'today' : ''} ${d.xp === 0 ? 'empty' : ''}`}
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="bar-day">{WEEKDAYS[d.date.getDay()]}</span>
                  </div>
                )
              })}
            </div>
            <p className="side-footnote">每日目标 {goal} XP · 今日完成 {Math.min(goalPct, 100)}%</p>
          </section>

          <section className="side-block">
            <div className="side-block-head">
              <h3>四维能力</h3>
              <span className="weak-chip">弱项 · {rec.weakestLabel}</span>
            </div>
            <div className="skill-mini">
              {Object.entries(TYPE_META).map(([key, meta]) => (
                <div className={`skill-row ${weakest === key ? 'is-weak' : ''}`} key={key}>
                  <span className="skill-name">{meta.name}</span>
                  <Bar value={progress.skills?.[key] || 0} />
                  <span className="skill-value">{progress.skills?.[key] || 0}</span>
                </div>
              ))}
            </div>
            <button type="button" className="side-action" onClick={() => navigate('/progress')}>
              查看详细进度 <Icon name="arrow-right" size={15} />
            </button>
          </section>

          <section className="side-block stat-block">
            <div>
              <strong>{stats.lessonCount}</strong>
              <span>完成课程</span>
            </div>
            <div>
              <strong>{stats.minutes}</strong>
              <span>学习分钟</span>
            </div>
            <div>
              <strong>{stats.stars}</strong>
              <span>累计星数</span>
            </div>
          </section>
        </aside>
      </div>

      <section className="home-train">
        <div className="block-head">
          <div>
            <p className="kicker"><span>TRAINING</span> 训练场</p>
            <h2>今天想练哪一项？</h2>
          </div>
          <span className="block-aside">按当前语言推荐</span>
        </div>
        <div className="train-grid">
          {Object.entries(TYPE_META).map(([key, meta]) => (
            <button
              type="button"
              className="train-card"
              key={key}
              onClick={() => (typeTargets[key]?.available ? navigate(`/lesson/${typeTargets[key].id}`) : navigate('/courses'))}
            >
              <span className="train-icon"><Icon name={meta.icon} size={22} /></span>
              <span className="train-name">{meta.name}</span>
              <span className="train-blurb">{meta.blurb}</span>
              <span className="train-go">
                {typeTargets[key]?.available ? '去练习' : '完成前置课程解锁'}
                <Icon name="arrow-right" size={15} />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="home-community">
        <div className="block-head">
          <div>
            <p className="kicker"><span>COMMUNITY</span> 社区回声</p>
            <h2>今天，别人也在学。</h2>
          </div>
          <button type="button" className="text-link" onClick={() => navigate('/community')}>
            进入社区 <Icon name="arrow-up-right" size={14} />
          </button>
        </div>
        <div className="home-posts">
          {recentPosts.map((post) => (
            <button type="button" key={post.id} className="home-post" onClick={() => navigate('/community')}>
              <div className="post-top">
                <Avatar name={post.author} size={32} />
                <div>
                  <strong>{post.author}</strong>
                  <span>{formatRelative(post.createdAt)} · {post.tag}</span>
                </div>
                {post.lang && <Tag tone="line">{LANG_MAP[post.lang]?.name}</Tag>}
              </div>
              <p>{post.content}</p>
              <div className="post-foot">
                <span><Icon name="heart" size={14} /> {(post.baseLikes || 0) + (post.likedBy?.length || 0)}</span>
                <span><Icon name="comment" size={14} /> {post.comments?.length || 0}</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

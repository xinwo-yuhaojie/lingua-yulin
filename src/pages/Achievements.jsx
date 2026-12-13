import React from 'react'
import { Icon } from '../components/Icon.jsx'
import { Bar, Tag, formatDate } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { getStats } from '../lib/progress.js'
import { ACHIEVEMENTS, getTier, LEVEL_TIERS } from '../data/achievements.js'

export default function Achievements() {
  const { progress } = useStore()
  const stats = getStats(progress)
  const tier = getTier(progress.xp || 0)
  const unlockedMap = new Map(
    (progress.achievements || []).map((a) => [typeof a === 'string' ? a.id : a.id, typeof a === 'string' ? null : a.at])
  )
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlockedMap.has(a.id)).length
  const nextLocked = ACHIEVEMENTS.filter((a) => !unlockedMap.has(a.id)).slice(0, 3)

  return (
    <div className="achievements">
      <header className="page-head">
        <div>
          <p className="kicker"><span>ACHIEVEMENTS</span> 成就徽章</p>
          <h1>每一个小坚持，都值得被记住。</h1>
          <p className="page-sub">成就由学习行为自动解锁，不需要额外领取。</p>
        </div>
        <div className="head-badges">
          <Tag tone="soft"><Icon name="award" size={14} /> 已解锁 {unlockedCount}/{ACHIEVEMENTS.length}</Tag>
          <Tag tone="line">{progress.xp || 0} XP</Tag>
        </div>
      </header>

      <section className="tier-banner">
        <div className="tier-seal"><Icon name="trophy" size={24} /></div>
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

      <section className="achievement-summary">
        <div>
          <strong>{unlockedCount}</strong>
          <span>已解锁徽章</span>
        </div>
        <div>
          <strong>{stats.perfect}</strong>
          <span>满星课程</span>
        </div>
        <div>
          <strong>{stats.stars}</strong>
          <span>累计星数</span>
        </div>
        <div>
          <strong>{stats.languages}</strong>
          <span>学习的语言</span>
        </div>
      </section>

      <div className="badge-grid">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = unlockedMap.has(ach.id)
          const at = unlockedMap.get(ach.id)
          return (
            <article key={ach.id} className={`badge ${unlocked ? 'unlocked' : 'locked'} tier-${ach.tier}`}>
              <span className="badge-medal">
                <Icon name={unlocked ? ach.icon : 'lock'} size={24} />
              </span>
              <div className="badge-copy">
                <strong>{ach.name}</strong>
                <span>{ach.desc}</span>
                <em>{unlocked ? (at ? `${formatDate(at)} 解锁` : '已解锁') : '尚未解锁'}</em>
              </div>
              {unlocked && <span className="badge-check"><Icon name="check" size={13} /></span>}
            </article>
          )
        })}
      </div>

      <section className="next-achievements">
        <div className="panel-title">
          <div>
            <h2>接下来可以拿到</h2>
            <p>继续当前节奏，最近的三枚徽章会先亮起来。</p>
          </div>
          <button type="button" className="text-link" onClick={() => navigate('/courses')}>
            去学习 <Icon name="arrow-right" size={14} />
          </button>
        </div>
        <div className="next-list">
          {nextLocked.length === 0 ? (
            <p className="all-done">所有徽章都已点亮。接下来，去挑战更高的星级吧。</p>
          ) : (
            nextLocked.map((ach) => (
              <div className="next-item" key={ach.id}>
                <span className="next-icon"><Icon name={ach.icon} size={18} /></span>
                <div>
                  <strong>{ach.name}</strong>
                  <span>{ach.desc}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <div className="tier-ladder">
        {LEVEL_TIERS.map((t) => (
          <div key={t.n} className={`ladder-step ${tier.current.n >= t.n ? 'reached' : ''} ${tier.current.n === t.n ? 'current' : ''}`}>
            <span className="ladder-dot">{t.n}</span>
            <strong>{t.name}</strong>
            <span>{t.min} XP</span>
          </div>
        ))}
      </div>
    </div>
  )
}

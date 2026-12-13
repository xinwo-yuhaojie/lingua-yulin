import React, { useMemo, useState } from 'react'
import { Icon } from '../components/Icon.jsx'
import { Bar, Tag } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { ALL_POLITICS_CARDS, POLITICS_MODULES, POLITICS_TOTAL_CARDS } from '../data/politics/index.js'
import { getPoliticsHandbookStats } from '../lib/politics.js'

export default function PoliticsHandbook() {
  const { progress, togglePoliticsCardMastered } = useStore()
  const [query, setQuery] = useState('')
  const [moduleFilter, setModuleFilter] = useState('all')
  const { mastered } = getPoliticsHandbookStats(progress)
  const masteredMap = progress.politicsCards || {}

  const filteredCards = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return ALL_POLITICS_CARDS.filter((card) => {
      if (moduleFilter !== 'all' && card.moduleId !== moduleFilter) return false
      if (!keyword) return true
      const haystack = [
        card.title,
        card.body,
        ...(card.points || []),
        card.note || '',
        card.source || ''
      ].join(' ').toLowerCase()
      return haystack.includes(keyword)
    })
  }, [query, moduleFilter])

  return (
    <div className="politics-page handbook-page">
      <header className="page-head">
        <div>
          <p className="kicker"><span>HANDBOOK</span> 背诵手册</p>
          <h1>把核心表述，背成自己的话。</h1>
          <p className="page-sub">六门课程的核心考点集中在这里。可搜索、可标记已背，也可直接打印成纸质手册。</p>
        </div>
        <div className="head-badges">
          <Tag tone="soft"><Icon name="book" size={14} /> 已背 {mastered}/{POLITICS_TOTAL_CARDS}</Tag>
          <Tag tone="line">已校对</Tag>
        </div>
      </header>

      <div className="handbook-toolbar">
        <div className="handbook-search">
          <Icon name="book" size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索考点、关键词，例如“两个结合”“高质量发展”"
            aria-label="搜索背诵手册"
          />
        </div>
        <button type="button" className="btn btn-outline btn-sm handbook-print" onClick={() => window.print()}>
          <Icon name="download" size={15} /> 打印手册
        </button>
      </div>

      <div className="handbook-filters">
        <button
          type="button"
          className={moduleFilter === 'all' ? 'active' : ''}
          onClick={() => setModuleFilter('all')}
        >
          全部
        </button>
        {POLITICS_MODULES.map((module) => (
          <button
            type="button"
            key={module.id}
            className={moduleFilter === module.id ? 'active' : ''}
            onClick={() => setModuleFilter(module.id)}
          >
            {module.short}
          </button>
        ))}
      </div>

      <div className="handbook-progress">
        <div>
          <span>背诵进度</span>
          <strong>{mastered} / {POLITICS_TOTAL_CARDS}</strong>
        </div>
        <Bar value={Math.round((mastered / POLITICS_TOTAL_CARDS) * 100)} />
        <button type="button" className="text-link" onClick={() => navigate('/politics')}>
          返回专题 <Icon name="arrow-right" size={14} />
        </button>
      </div>

      {filteredCards.length === 0 ? (
        <div className="practice-empty">
          <p>没有匹配的考点，换个关键词试试。</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setQuery(''); setModuleFilter('all') }}>
            清除筛选
          </button>
        </div>
      ) : (
        <div className="handbook-list">
          {filteredCards.map((card) => {
            const isMastered = Boolean(masteredMap[card.id])
            return (
              <article className={`handbook-card ${isMastered ? 'is-mastered' : ''}`} key={card.id}>
                <div className="handbook-card-head">
                  <span>{card.moduleShort} · {card.moduleName}</span>
                  <button
                    type="button"
                    className={isMastered ? 'mastered' : ''}
                    onClick={() => togglePoliticsCardMastered(card.id)}
                  >
                    <Icon name={isMastered ? 'check' : 'plus'} size={13} />
                    {isMastered ? '已背' : '标记已背'}
                  </button>
                </div>
                <h2>{card.title}</h2>
                <p className="handbook-card-body">{card.body}</p>
                {card.points && (
                  <ul className="handbook-card-points">
                    {card.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
                {card.note && (
                  <p className="handbook-card-note"><Icon name="spark" size={14} /> {card.note}</p>
                )}
                <p className="handbook-card-source">依据：{card.source}</p>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

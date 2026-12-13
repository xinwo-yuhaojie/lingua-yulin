import React from 'react'
import { BrandMark, Icon } from './Icon.jsx'
import { Avatar } from './ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { getTier } from '../data/achievements.js'
import { TRACKS } from '../lib/track.js'

const NAV_BY_TRACK = {
  language: [
    { id: 'home', label: '学习首页', short: '首页', icon: 'home' },
    { id: 'courses', label: '分级课程', short: '课程', icon: 'book' },
    { id: 'review', label: '词库复习', short: '复习', icon: 'refresh' },
    { id: 'progress', label: '学习进度', short: '进度', icon: 'chart' },
    { id: 'community', label: '学习者社区', short: '社区', icon: 'users' },
    { id: 'achievements', label: '成就徽章', short: '成就', icon: 'award' }
  ],
  politics: [
    { id: 'politics', label: '政治概览', short: '概览', icon: 'flag' },
    { id: 'politics-practice', label: '随机自测', short: '自测', icon: 'target', path: '/politics/practice' },
    { id: 'politics-mistakes', label: '错题本', short: '错题', icon: 'refresh', path: '/politics/mistakes' },
    { id: 'politics-handbook', label: '背诵手册', short: '手册', icon: 'book', path: '/politics/handbook' },
    { id: 'progress', label: '学习进度', short: '进度', icon: 'chart' },
    { id: 'achievements', label: '成就徽章', short: '成就', icon: 'award' }
  ]
}

export default function AppShell({ active, track = 'language', onSwitchTrack, children }) {
  const { user, progress } = useStore()
  const tier = getTier(progress?.xp || 0)
  const name = user?.displayName || user?.username || '学习者'
  const nav = NAV_BY_TRACK[track] || NAV_BY_TRACK.language
  const otherTrack = track === 'politics' ? 'language' : 'politics'
  const goTrack = (id) => onSwitchTrack?.(id)
  const openPath = (item) => navigate(item.path || `/${item.id}`)

  return (
    <div className="shell">
      <aside className="side">
        <button type="button" className="brand side-brand" onClick={() => navigate(TRACKS[track].home)}>
          <BrandMark size={28} />
          <span className="brand-name">语林 <em>LINGUA</em></span>
        </button>

        <div className="track-switch" role="tablist" aria-label="学习方向">
          {Object.values(TRACKS).map((item) => (
            <button
              type="button"
              key={item.id}
              role="tab"
              aria-selected={track === item.id}
              className={track === item.id ? 'active' : ''}
              onClick={() => goTrack(item.id)}
            >
              <Icon name={item.icon} size={14} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <nav className="side-nav" aria-label="应用导航">
          {nav.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`side-link ${active === item.id ? 'active' : ''}`}
              onClick={() => openPath(item)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              {active === item.id && <i className="side-dot" />}
            </button>
          ))}
        </nav>

        <div className="side-bottom">
          <div className="side-streak">
            <span className="streak-icon"><Icon name="flame" size={18} /></span>
            <div>
              <strong>{progress?.streak || 0} 天</strong>
              <span>连续学习</span>
            </div>
            <span className="side-xp">{progress?.xp || 0} XP</span>
          </div>

          <button type="button" className="side-user" onClick={() => navigate('/profile')}>
            <Avatar name={name} size={38} />
            <span className="side-user-copy">
              <strong>{name}</strong>
              <span>{tier.current.name} · {tier.next ? `距下一阶 ${tier.remaining} XP` : '已达最高阶'}</span>
            </span>
            <Icon name="settings" size={17} />
          </button>
          <p className="side-foot">语林 · 语言学习与考研政治</p>
        </div>
      </aside>

      <div className="shell-main">
        <header className="mobile-bar">
          <button type="button" className="brand" onClick={() => navigate(TRACKS[track].home)}>
            <BrandMark size={26} />
            <span className="brand-name">语林</span>
          </button>
          <div className="mobile-bar-right">
            <button
              type="button"
              className="mobile-track"
              onClick={() => goTrack(otherTrack)}
              aria-label={`切换到${TRACKS[otherTrack].label}`}
            >
              <Icon name={TRACKS[track].icon} size={14} />
              <span>{TRACKS[track].short}</span>
              <Icon name="refresh" size={12} />
            </button>
            <span className="mobile-streak"><Icon name="flame" size={15} /> {progress?.streak || 0}</span>
            <button type="button" className="avatar-btn" onClick={() => navigate('/profile')} aria-label="个人中心">
              <Avatar name={name} size={32} />
            </button>
          </div>
        </header>

        <main className={`page-wrap page-${active}`}>{children}</main>

        <nav className="tabbar" aria-label="移动端导航">
          {nav.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`tab-link ${active === item.id ? 'active' : ''}`}
              onClick={() => openPath(item)}
            >
              <Icon name={item.icon} size={20} />
              <span>{item.short}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}

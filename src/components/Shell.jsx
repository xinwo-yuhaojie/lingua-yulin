import React from 'react'
import { BrandMark, Icon } from './Icon.jsx'
import { Avatar } from './ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { getTier } from '../data/achievements.js'

const NAV = [
  { id: 'home', label: '学习首页', short: '首页', icon: 'home' },
  { id: 'courses', label: '分级课程', short: '课程', icon: 'book' },
  { id: 'politics', label: '考研政治', short: '政治', icon: 'flag' },
  { id: 'review', label: '词库复习', short: '复习', icon: 'refresh' },
  { id: 'progress', label: '学习进度', short: '进度', icon: 'chart' },
  { id: 'community', label: '学习者社区', short: '社区', icon: 'users' },
  { id: 'achievements', label: '成就徽章', short: '成就', icon: 'award' }
]

export default function AppShell({ active, children }) {
  const { user, progress } = useStore()
  const tier = getTier(progress?.xp || 0)
  const name = user?.displayName || user?.username || '学习者'

  return (
    <div className="shell">
      <aside className="side">
        <button type="button" className="brand side-brand" onClick={() => navigate('/home')}>
          <BrandMark size={28} />
          <span className="brand-name">语林 <em>LINGUA</em></span>
        </button>

        <nav className="side-nav" aria-label="应用导航">
          {NAV.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`side-link ${active === item.id ? 'active' : ''}`}
              onClick={() => navigate(`/${item.id}`)}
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
          <p className="side-foot">语林 · 沉浸式语言学习</p>
        </div>
      </aside>

      <div className="shell-main">
        <header className="mobile-bar">
          <button type="button" className="brand" onClick={() => navigate('/home')}>
            <BrandMark size={26} />
            <span className="brand-name">语林</span>
          </button>
          <div className="mobile-bar-right">
            <span className="mobile-streak"><Icon name="flame" size={15} /> {progress?.streak || 0}</span>
            <button type="button" className="avatar-btn" onClick={() => navigate('/profile')} aria-label="个人中心">
              <Avatar name={name} size={32} />
            </button>
          </div>
        </header>

        <main className={`page-wrap page-${active}`}>{children}</main>

        <nav className="tabbar" aria-label="移动端导航">
          {NAV.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`tab-link ${active === item.id ? 'active' : ''}`}
              onClick={() => navigate(`/${item.id}`)}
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

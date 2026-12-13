import React, { useRef, useState } from 'react'
import { Icon } from '../components/Icon.jsx'
import { Avatar, Modal, Tag, formatDate } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { getStats, dateKey } from '../lib/progress.js'
import { getTier } from '../data/achievements.js'
import { LANGUAGES, LANG_MAP, TYPE_META } from '../data/curriculum.js'
import { GOALS } from '../data/languages.js'

const DAILY = [
  { xp: 30, label: '轻量', desc: '每天约 15 分钟' },
  { xp: 50, label: '标准', desc: '每天约 30 分钟' },
  { xp: 100, label: '沉浸', desc: '每天约 60 分钟' }
]

export default function Profile() {
  const { user, progress, updatePrefs, logout, resetProgress, importProgress, pushToast } = useStore()
  const stats = getStats(progress)
  const tier = getTier(progress.xp || 0)
  const fileInputRef = useRef(null)
  const [draft, setDraft] = useState({
    lang: progress.prefs?.lang || 'en',
    level: progress.prefs?.level || 'A1',
    goal: progress.prefs?.goal || 'travel',
    dailyGoal: progress.prefs?.dailyGoal || 50
  })
  const [resetOpen, setResetOpen] = useState(false)
  const name = user?.displayName || user?.username || '学习者'
  const lang = LANG_MAP[draft.lang] || LANGUAGES[0]
  const dirty =
    draft.lang !== progress.prefs?.lang ||
    draft.level !== progress.prefs?.level ||
    draft.goal !== progress.prefs?.goal ||
    draft.dailyGoal !== progress.prefs?.dailyGoal

  const save = () => {
    updatePrefs(draft)
    pushToast('学习偏好已保存', 'success', 'check')
  }

  const doLogout = () => {
    logout()
    navigate('/')
  }

  const confirmReset = () => {
    resetProgress()
    setResetOpen(false)
    pushToast('学习记录已清空，可以从第一课重新开始', 'info', 'refresh')
  }

  const exportArchive = () => {
    const payload = {
      app: 'yulin-lingua',
      version: 1,
      exportedAt: new Date().toISOString(),
      progress
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `yulin-${user?.username || 'learner'}-${dateKey()}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    pushToast('学习档案已导出', 'success', 'download')
  }

  const importArchive = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      importProgress(data.progress || data)
      pushToast('学习档案已导入，进度已更新', 'success', 'upload')
    } catch (err) {
      pushToast(`导入失败：${err.message || '文件无法解析'}`, 'info', 'x')
    }
  }

  return (
    <div className="profile-page">
      <header className="page-head">
        <div>
          <p className="kicker"><span>PROFILE</span> 个人中心</p>
          <h1>你的学习档案。</h1>
          <p className="page-sub">调整节奏、切换语言，或回看这段学习旅程。</p>
        </div>
      </header>

      <section className="profile-identity">
        <Avatar name={name} size={76} />
        <div className="identity-copy">
          <h2>{name}</h2>
          <p>@{user?.username} · {user?.email || '未填写邮箱'}</p>
          <div className="identity-tags">
            <Tag tone="soft">{tier.current.name}</Tag>
            <Tag tone="line">{progress.xp || 0} XP</Tag>
            <Tag tone="line">加入于 {formatDate(user?.createdAt)}</Tag>
          </div>
        </div>
        <div className="identity-stats">
          <div><strong>{stats.lessonCount}</strong><span>完成课程</span></div>
          <div><strong>{progress.streak || 0}</strong><span>连续天数</span></div>
          <div><strong>{stats.lexiconCount}</strong><span>词库词卡</span></div>
          <div><strong>{progress.achievements?.length || 0}</strong><span>成就徽章</span></div>
        </div>
      </section>

      <div className="profile-grid">
        <section className="panel profile-panel">
          <div className="panel-title">
            <div>
              <h2>学习偏好</h2>
              <p>影响首页推荐、训练场与今日路径</p>
            </div>
            {dirty && <span className="dirty-chip">未保存</span>}
          </div>

          <div className="pref-group">
            <p className="pref-label">主学语言</p>
            <div className="pref-langs">
              {LANGUAGES.map((l) => (
                <button
                  type="button"
                  key={l.code}
                  className={`pref-lang ${draft.lang === l.code ? 'active' : ''}`}
                  onClick={() => setDraft({ ...draft, lang: l.code })}
                >
                  <span>{l.glyph}</span>
                  <strong>{l.name}</strong>
                  <em>{l.native}</em>
                </button>
              ))}
            </div>
          </div>

          <div className="pref-group">
            <p className="pref-label">当前起点</p>
            <div className="pref-chips">
              {lang.levels.map((lv) => (
                <button
                  type="button"
                  key={lv.code}
                  className={draft.level === lv.code ? 'active' : ''}
                  onClick={() => setDraft({ ...draft, level: lv.code })}
                >
                  {lv.code} {lv.label}
                </button>
              ))}
            </div>
            <p className="pref-hint">起点仅用于路径排序，课程解锁仍按实际完成情况推进。</p>
          </div>

          <div className="pref-group">
            <p className="pref-label">学习目标</p>
            <div className="pref-goals">
              {GOALS.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  className={draft.goal === g.id ? 'active' : ''}
                  onClick={() => setDraft({ ...draft, goal: g.id })}
                >
                  <strong>{g.label}</strong>
                  <span>{g.focus.map((f) => TYPE_META[f].short).join(' · ')}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pref-group">
            <p className="pref-label">每日目标</p>
            <div className="pref-chips">
              {DAILY.map((d) => (
                <button
                  type="button"
                  key={d.xp}
                  className={draft.dailyGoal === d.xp ? 'active' : ''}
                  onClick={() => setDraft({ ...draft, dailyGoal: d.xp })}
                >
                  {d.label} · {d.xp} XP
                </button>
              ))}
            </div>
          </div>

          <div className="pref-actions">
            <button type="button" className="btn btn-primary" onClick={save} disabled={!dirty}>
              保存偏好
            </button>
            {dirty && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setDraft({
                  lang: progress.prefs?.lang || 'en',
                  level: progress.prefs?.level || 'A1',
                  goal: progress.prefs?.goal || 'travel',
                  dailyGoal: progress.prefs?.dailyGoal || 50
                })}
              >
                撤销更改
              </button>
            )}
          </div>
        </section>

        <aside className="profile-side">
          <section className="panel account-panel">
            <div className="panel-title">
              <div>
                <h2>账号</h2>
                <p>本地演示账号</p>
              </div>
            </div>
            <dl className="account-list">
              <div><dt>用户名</dt><dd>{user?.username}</dd></div>
              <div><dt>邮箱</dt><dd>{user?.email || '未填写'}</dd></div>
              <div><dt>数据存储</dt><dd>当前浏览器 localStorage</dd></div>
              <div><dt>账号类型</dt><dd>{user?.username === 'demo' ? '演示账号' : '本地账号'}</dd></div>
            </dl>
            <button type="button" className="btn btn-outline btn-block" onClick={doLogout}>
              <Icon name="logout" size={16} /> 退出登录
            </button>
          </section>

          <section className="panel archive-panel">
            <div className="panel-title">
              <div>
                <h2>学习档案</h2>
                <p>导出备份，或迁移到另一台设备</p>
              </div>
            </div>
            <div className="archive-actions">
              <button type="button" className="btn btn-outline btn-block" onClick={exportArchive}>
                <Icon name="download" size={16} /> 导出 JSON 档案
              </button>
              <button type="button" className="btn btn-outline btn-block" onClick={() => fileInputRef.current?.click()}>
                <Icon name="upload" size={16} /> 导入学习档案
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="archive-input"
              onChange={importArchive}
            />
            <p className="archive-note">
              包含课程、词库、XP 与成就，不包含账号密码和社区内容。导入会覆盖当前学习进度。
            </p>
          </section>

          <section className="panel danger-panel">
            <div className="panel-title">
              <div>
                <h2>数据</h2>
                <p>仅影响本机学习记录</p>
              </div>
            </div>
            <p className="danger-copy">
              重置会清空全部课程记录、XP、连续天数与成就，但保留账号与已发布的社区内容。
            </p>
            <button type="button" className="btn btn-danger btn-block" onClick={() => setResetOpen(true)}>
              重置学习进度
            </button>
          </section>
        </aside>
      </div>

      <Modal open={resetOpen} title="确定重置学习进度？" onClose={() => setResetOpen(false)}>
        <p className="modal-copy">
          这会永久清除你在这台设备上的课程完成记录、经验值与成就，操作不可撤销。
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setResetOpen(false)}>保留记录</button>
          <button type="button" className="btn btn-danger" onClick={confirmReset}>确认重置</button>
        </div>
      </Modal>
    </div>
  )
}

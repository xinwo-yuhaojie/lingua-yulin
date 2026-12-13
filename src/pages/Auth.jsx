import React, { useEffect, useState } from 'react'
import { BrandMark, Icon } from '../components/Icon.jsx'
import { navigate, useRoute } from '../lib/router.js'
import { TRACKS, readTrack } from '../lib/track.js'
import { AUTH_IMAGE } from '../lib/images.js'
import { useStore } from '../lib/store.jsx'

export default function Auth() {
  const route = useRoute()
  const { session, progress, login, register, loginDemo } = useStore()
  const [mode, setMode] = useState(route.query.get('mode') === 'register' ? 'register' : 'login')
  const [account, setAccount] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (session && progress) {
      navigate(progress.onboardingDone ? TRACKS[readTrack()].home : '/onboarding')
    }
  }, [session, progress])

  const switchMode = (next) => {
    setMode(next)
    setError('')
  }

  const submit = async (e) => {
    e.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(account, password)
      } else {
        await register({ username: account, email, password })
      }
    } catch (err) {
      setError(err.message || '操作失败，请稍后再试')
    } finally {
      setLoading(false)
    }
  }

  const useDemo = async () => {
    if (loading) return
    setError('')
    setLoading(true)
    try {
      await loginDemo()
    } catch (err) {
      setError(err.message || '演示账号暂时不可用')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <img src={AUTH_IMAGE} alt="窗边书桌上的笔记本与茶杯" />
        <div className="auth-aside-scrim" />
        <div className="auth-aside-content">
          <button type="button" className="brand brand-light" onClick={() => navigate('/')}>
            <BrandMark size={30} />
            <span className="brand-name">语林 <em>LINGUA</em></span>
          </button>
          <div className="auth-quote">
            <p className="kicker light">A QUIET PLACE TO BEGIN</p>
            <h1>语言不是知识，<br />是一种生活方式。</h1>
            <p>每天 15 分钟，听一句，说一句。让新的语言，慢慢住进你的日常。</p>
          </div>
          <ul className="auth-points">
            <li><Icon name="book" size={17} /> 英 / 日 / 韩 分级课程</li>
            <li><Icon name="mic" size={17} /> 口语跟读与语音评分</li>
            <li><Icon name="target" size={17} /> 个性化学习路径</li>
            <li><Icon name="award" size={17} /> 社区与成就激励</li>
          </ul>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-box">
          <button type="button" className="auth-back" onClick={() => navigate('/')}>
            <Icon name="arrow-left" size={16} /> 返回首页
          </button>

          <div className="auth-heading">
            <p className="kicker">{mode === 'login' ? 'WELCOME BACK' : 'BEGIN HERE'}</p>
            <h2>{mode === 'login' ? '回到你的学习桌' : '创建你的语林账号'}</h2>
            <p>{mode === 'login' ? '继续昨天停下的那一课。' : '三步设置，开始一条属于你的学习路径。'}</p>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'active' : ''}
              onClick={() => switchMode('login')}
            >
              登录
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={mode === 'register' ? 'active' : ''}
              onClick={() => switchMode('register')}
            >
              注册
            </button>
          </div>

          <form className="auth-form" onSubmit={submit} noValidate>
            <label className="field">
              <span>{mode === 'login' ? '用户名' : '用户名'}</span>
              <input
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder={mode === 'login' ? '输入用户名，例如 demo' : '2–16 个字符，支持中英文'}
                autoComplete="username"
                maxLength={16}
              />
            </label>

            {mode === 'register' && (
              <label className="field">
                <span>邮箱 <em>选填</em></span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="用于识别你的学习档案"
                  autoComplete="email"
                />
              </label>
            )}

            <label className="field">
              <span>密码</span>
              <div className="pw-wrap">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'login' ? '输入密码' : '至少 6 位'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)} aria-label="显示或隐藏密码">
                  <Icon name="eye" size={17} />
                </button>
              </div>
            </label>

            {error && <p className="form-error" role="alert">{error}</p>}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? '处理中…' : mode === 'login' ? '登录并继续学习' : '创建账号，开始设置'}
              {!loading && <Icon name="arrow-right" size={17} />}
            </button>
          </form>

          <div className="demo-box">
            <div>
              <strong>想先看看？</strong>
              <span>演示账号 demo / lingua2026，含 13 节已完成课程与社区记录。</span>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={useDemo} disabled={loading}>
              一键体验
            </button>
          </div>

          <p className="auth-note">
            本演示版将账号与学习数据保存在当前浏览器本地，不会上传服务器。
          </p>
        </div>
      </main>
    </div>
  )
}

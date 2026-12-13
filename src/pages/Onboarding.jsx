import React, { useState } from 'react'
import { BrandMark, Icon } from '../components/Icon.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { LANGUAGES } from '../data/curriculum.js'
import { GOALS } from '../data/languages.js'
import { TYPE_META } from '../data/curriculum.js'

const DAILY_OPTIONS = [
  { xp: 30, label: '轻量', minutes: '每天约 15 分钟' },
  { xp: 50, label: '标准', minutes: '每天约 30 分钟' },
  { xp: 100, label: '沉浸', minutes: '每天约 60 分钟' }
]

const STEP_LABELS = ['选择语言', '确定起点', '设定目标']

export default function Onboarding() {
  const { progress, completeOnboarding, pushToast } = useStore()
  const [step, setStep] = useState(0)
  const [lang, setLang] = useState(progress?.prefs?.lang || 'en')
  const [level, setLevel] = useState(progress?.prefs?.level || 'A1')
  const [goal, setGoal] = useState(progress?.prefs?.goal || 'travel')
  const [dailyGoal, setDailyGoal] = useState(progress?.prefs?.dailyGoal || 50)

  if (!progress) return null

  const langData = LANGUAGES.find((l) => l.code === lang)
  const levelData = langData?.levels.find((l) => l.code === level)
  const goalData = GOALS.find((g) => g.id === goal)
  const dailyData = DAILY_OPTIONS.find((d) => d.xp === dailyGoal) || DAILY_OPTIONS[1]

  const finish = () => {
    completeOnboarding({ lang, level, goal, dailyGoal })
    pushToast('学习路径已生成，去上第一节课吧', 'success', 'spark')
    navigate('/home')
  }

  const next = () => {
    if (step < 2) setStep(step + 1)
    else finish()
  }

  return (
    <div className="onboard">
      <header className="onboard-top">
        <button type="button" className="brand" onClick={() => navigate('/')}>
          <BrandMark size={28} />
          <span className="brand-name">语林 <em>LINGUA</em></span>
        </button>
        <span className="onboard-top-note">初次设置 · 之后的每一步都可以在个人中心调整</span>
      </header>

      <div className="onboard-progress">
        {STEP_LABELS.map((label, i) => (
          <div key={label} className={`onboard-step ${i === step ? 'current' : ''} ${i < step ? 'done' : ''}`}>
            <span className="dot">{i < step ? <Icon name="check" size={12} /> : i + 1}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <main className="onboard-main">
        {step === 0 && (
          <section className="onboard-section">
            <p className="kicker"><span>STEP 01</span> FIRST LANGUAGE</p>
            <h1>先从哪一种语言开始？</h1>
            <p className="onboard-lead">你随时可以在个人中心切换主学语言，其他语言的进度会被保留。</p>
            <div className="lang-choices">
              {LANGUAGES.map((l) => (
                <button
                  type="button"
                  key={l.code}
                  className={`lang-choice ${lang === l.code ? 'selected' : ''}`}
                  onClick={() => setLang(l.code)}
                >
                  <span className="choice-glyph">{l.glyph}</span>
                  <span className="choice-name">
                    {l.name}
                    <em>{l.native}</em>
                  </span>
                  <span className="choice-tagline">{l.tagline}</span>
                  <span className="choice-sample">{l.sample}</span>
                  <span className="choice-check"><Icon name={lang === l.code ? 'check' : 'plus'} size={15} /></span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="onboard-section">
            <p className="kicker"><span>STEP 02</span> STARTING POINT</p>
            <h1>你现在的{langData?.name}，大概在哪一层？</h1>
            <p className="onboard-lead">
              不确定也没关系。选 A1 会从最常用的句子开始，难度会根据你的正确率自动变化。
            </p>
            <div className="level-choices">
              {langData?.levels.map((lv) => (
                <button
                  type="button"
                  key={lv.code}
                  className={`level-choice ${level === lv.code ? 'selected' : ''}`}
                  onClick={() => setLevel(lv.code)}
                >
                  <span className="level-choice-code">{lv.code}</span>
                  <span className="level-choice-body">
                    <strong>{lv.label} <em>{lv.en}</em></strong>
                    <span>{lv.desc}</span>
                  </span>
                  <span className="level-choice-meta">2 个单元 · 6 节课</span>
                  <span className="choice-check"><Icon name={level === lv.code ? 'check' : 'plus'} size={15} /></span>
                </button>
              ))}
            </div>
            <div className="onboard-hint">
              <Icon name="spark" size={16} />
              从 A1 开始往往比想象中更快：前两节课会带你重新熟悉发音与节奏。
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="onboard-section">
            <p className="kicker"><span>STEP 03</span> YOUR INTENTION</p>
            <h1>为什么想学{langData?.name}？</h1>
            <p className="onboard-lead">目标会影响每日路径的推荐顺序，让你先练最需要练的那一项。</p>

            <div className="goal-grid">
              {GOALS.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  className={`goal-choice ${goal === g.id ? 'selected' : ''}`}
                  onClick={() => setGoal(g.id)}
                >
                  <strong>{g.label}</strong>
                  <span>{g.desc}</span>
                  <em>{g.focus.map((f) => TYPE_META[f].name).join(' · ')}</em>
                </button>
              ))}
            </div>

            <p className="sub-label">每天的节奏</p>
            <div className="daily-choices">
              {DAILY_OPTIONS.map((d) => (
                <button
                  type="button"
                  key={d.xp}
                  className={`daily-choice ${dailyGoal === d.xp ? 'selected' : ''}`}
                  onClick={() => setDailyGoal(d.xp)}
                >
                  <strong>{d.label}</strong>
                  <span>{d.minutes}</span>
                  <em>{d.xp} XP / 天</em>
                </button>
              ))}
            </div>

            <div className="onboard-summary">
              <Icon name="target" size={18} />
              <span>
                你的起点：<strong>{langData?.name} · {levelData?.code} {levelData?.label}</strong>
                <em>目标 {goalData?.label} · {dailyData.minutes}</em>
              </span>
            </div>
          </section>
        )}
      </main>

      <footer className="onboard-footer">
        <button type="button" className="btn btn-ghost" onClick={() => (step === 0 ? navigate('/auth') : setStep(step - 1))}>
          <Icon name="arrow-left" size={16} /> {step === 0 ? '返回' : '上一步'}
        </button>
        <span className="onboard-count">{step + 1} / 3</span>
        <button type="button" className="btn btn-primary" onClick={next}>
          {step === 2 ? '生成我的学习路径' : '下一步'} <Icon name="arrow-right" size={17} />
        </button>
      </footer>
    </div>
  )
}

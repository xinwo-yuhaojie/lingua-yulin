import React from 'react'
import { Icon } from '../components/Icon.jsx'
import { Tag } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { getPoliticsMistakeList } from '../lib/politics.js'

function chosenText(mistake) {
  if (!mistake.chosen || !mistake.chosen.length) return '未作答'
  return mistake.chosen
    .map((i) => `${String.fromCharCode(65 + i)}. ${mistake.options[i]}`)
    .join('；')
}

function correctAnswerText(mistake) {
  if (mistake.type === 'single') {
    return `${String.fromCharCode(65 + mistake.answer)}. ${mistake.options[mistake.answer]}`
  }
  return (mistake.answers || [])
    .map((i) => `${String.fromCharCode(65 + i)}. ${mistake.options[i]}`)
    .join('；')
}

export default function PoliticsMistakes() {
  const { progress } = useStore()
  const mistakes = getPoliticsMistakeList(progress)

  return (
    <div className="politics-page">
      <header className="page-head">
        <div>
          <p className="kicker"><span>MISTAKES</span> 政治错题本</p>
          <h1>错题不是污点，是提分点。</h1>
          <p className="page-sub">专题与自测中的错题会自动收录；在错题重练中答对，就会从本子中移除。</p>
        </div>
        <div className="head-badges">
          <Tag tone="soft"><Icon name="refresh" size={14} /> {mistakes.length} 道待订正</Tag>
          <Tag tone="line">自动收录</Tag>
        </div>
      </header>

      <div className="mistake-book-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/politics/practice?scope=mistakes')}
          disabled={mistakes.length === 0}
        >
          重练错题 <Icon name="arrow-right" size={16} />
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/politics/practice')}>
          随机自测
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/politics')}>
          返回专题
        </button>
      </div>

      {mistakes.length === 0 ? (
        <div className="practice-empty">
          <span className="practice-empty-icon"><Icon name="check" size={22} /></span>
          <h2>错题本是空的。</h2>
          <p>做一次随机自测，或回到专题完成选择题，错题会自动出现在这里。</p>
          <div className="practice-actions">
            <button type="button" className="btn btn-primary" onClick={() => navigate('/politics/practice')}>
              开始随机自测 <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="mistake-book">
          {mistakes.map((mistake, index) => (
            <article className="mistake-book-item" key={mistake.id}>
              <div className="mistake-book-head">
                <span className="mistake-book-index">{String(index + 1).padStart(2, '0')}</span>
                <Tag tone="line">{mistake.moduleShort}</Tag>
                <span>{mistake.type === 'single' ? '单项选择题' : '多项选择题'}</span>
                <em>已错 {mistake.wrongCount || 1} 次</em>
              </div>
              <h2>{mistake.stem}</h2>
              <div className="mistake-book-answers">
                <span className="wrong">你的作答：{chosenText(mistake)}</span>
                <span className="right">正确答案：{correctAnswerText(mistake)}</span>
              </div>
              <p className="mistake-book-explain">{mistake.explain}</p>
              <p className="mistake-book-source">
                依据：{mistake.source}
                {mistake.sourceUrl && (
                  <a className="source-link" href={mistake.sourceUrl} target="_blank" rel="noreferrer">
                    查看原文
                  </a>
                )}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

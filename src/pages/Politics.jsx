import React from 'react'
import { Icon } from '../components/Icon.jsx'
import { Ring, Stars, Tag } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import {
  POLITICS_EXAM,
  POLITICS_MODULES,
  POLITICS_SOURCES,
  POLITICS_TOTAL_ANALYSES,
  POLITICS_TOTAL_CARDS,
  POLITICS_TOTAL_CHOICES
} from '../data/politics/index.js'
import { getNextPoliticsModule, getPoliticsProgress, getPoliticsRecord } from '../lib/politics.js'
import { getPoliticsHandbookStats, getPoliticsMistakeList, getPoliticsPracticeStats } from '../lib/politics.js'

const SOURCE_GROUPS = ['考试文件', '理论依据', '时政文件', '历史与法治']

export default function Politics() {
  const { progress } = useStore()
  const politics = getPoliticsProgress(progress)
  const nextModule = getNextPoliticsModule(progress)
  const mistakes = getPoliticsMistakeList(progress)
  const practiceStats = getPoliticsPracticeStats(progress)
  const handbookStats = getPoliticsHandbookStats(progress)
  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(`${POLITICS_EXAM.examDateISO}T00:00:00+08:00`).getTime() - Date.now()) / 86400000)
  )

  const scrollToSources = () => {
    document.getElementById('politics-sources')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="politics-page">
      <header className="page-head">
        <div>
          <p className="kicker"><span>{POLITICS_EXAM.year}</span> POSTGRADUATE POLITICS · 考研政治</p>
          <h1>把理论，学成自己的判断。</h1>
          <p className="page-sub">
            按 2027 年考试大纲整理六门课程。先读核心考点，再做单选、多选与材料分析，最后回到官方文件核对。
          </p>
        </div>
        <div className="head-badges">
          <Tag tone="soft"><Icon name="clock" size={14} /> 距初试 {daysLeft} 天</Tag>
          <Tag tone="line">2027 新考纲</Tag>
          <Tag tone="line">100 分 · 180 分钟</Tag>
        </div>
      </header>

      <section className="politics-overview">
        <span className="politics-overview-watermark" aria-hidden="true">政</span>
        <div className="politics-overview-main">
          <p className="kicker"><span>EXAM</span> 思想政治理论</p>
          <h2>六门课程，<br />一张考卷。</h2>
          <p>
            2027 年试卷内容按六门课程列出：“习近平新时代中国特色社会主义思想概论”单列，约占 13%；
            中国近现代史纲要约占 22%。这门课不是背口号，而是学会用原理分析材料、用事实支撑判断。
          </p>
          <div className="politics-exam-stats">
            <div><strong>100</strong><span>满分</span></div>
            <div><strong>180</strong><span>分钟</span></div>
            <div><strong>33</strong><span>道选择题</span></div>
            <div><strong>50</strong><span>材料分析分值</span></div>
          </div>
          <div className="politics-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => nextModule && navigate(`/politics/${nextModule.id}`)}
            >
              {politics.done > 0 ? '继续学习' : '开始第一个专题'} · {nextModule?.short}
              <Icon name="arrow-right" size={16} />
            </button>
            <button type="button" className="btn btn-ghost" onClick={scrollToSources}>
              查看资料来源
            </button>
          </div>
        </div>

        <div className="politics-overview-side">
          <Ring value={politics.percent} size={104} stroke={6}>
            <strong>{politics.done}<em>/{politics.total}</em></strong>
            <span>专题完成</span>
          </Ring>
          <div className="politics-overview-small">
            <div><strong>{politics.stars}</strong><span>累计星数</span></div>
            <div><strong>{politics.avgAccuracy}%</strong><span>平均准确率</span></div>
          </div>
          <p>初试 {POLITICS_EXAM.examDate}<br />单选 16 分 · 多选 34 分<br />材料分析 50 分</p>
        </div>
      </section>

      <section className="politics-structure">
        <div className="block-head">
          <div>
            <p className="kicker"><span>SYLLABUS</span> 2027 内容结构</p>
            <h2>六门课程，分值不同。</h2>
          </div>
          <span className="block-aside">约占试卷分值</span>
        </div>
        <div className="politics-weights">
          {POLITICS_MODULES.map((module) => (
            <div className="politics-weight" key={module.id}>
              <span className="politics-weight-glyph">{module.glyph}</span>
              <div className="politics-weight-copy">
                <strong>{module.name}</strong>
                <span>{module.short}</span>
              </div>
              <div className="politics-weight-bar">
                <span style={{ width: `${(module.weight / 25) * 100}%` }} />
              </div>
              <em>约 {module.weight}%</em>
            </div>
          ))}
        </div>
        <p className="politics-syllabus-note">
          内容结构依据 2027 年思想政治理论考试大纲。复习顺序建议：先马原与习思想建立原理框架，再用史纲与毛中特补充历史逻辑，最后用时政把理论连接到当年材料。
        </p>
      </section>

      <section className="politics-modules">
        <div className="block-head">
          <div>
            <p className="kicker"><span>COURSE</span> 专题精练</p>
            <h2>六个专题，逐门攻克。</h2>
          </div>
          <span className="block-aside">
            {POLITICS_TOTAL_CARDS} 个考点 · {POLITICS_TOTAL_CHOICES} 道选择题 · {POLITICS_TOTAL_ANALYSES} 道材料分析
          </span>
        </div>
        <div className="politics-module-list">
          {POLITICS_MODULES.map((module, index) => {
            const record = getPoliticsRecord(progress, module.id)
            return (
              <button
                type="button"
                className={`politics-module ${record ? 'done' : ''}`}
                key={module.id}
                onClick={() => navigate(`/politics/${module.id}`)}
              >
                <span className="politics-module-glyph">{module.glyph}</span>
                <span className="politics-module-copy">
                  <span className="politics-module-meta">
                    专题 {String(index + 1).padStart(2, '0')} · 约 {module.weight}% · {module.minutes} 分钟
                  </span>
                  <strong>{module.name}</strong>
                  <span>{module.tagline}</span>
                </span>
                <span className="politics-module-status">
                  {record ? (
                    <>
                      <Stars count={record.stars} size={13} />
                      <em>{record.accuracy}%</em>
                      <span>再练</span>
                    </>
                  ) : (
                    <span className="politics-start">开始 <Icon name="play" size={13} /></span>
                  )}
                </span>
                <span className="politics-module-arrow"><Icon name="arrow-right" size={16} /></span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="politics-tools">
        <div className="block-head">
          <div>
            <p className="kicker"><span>SPRINT</span> 冲刺工具</p>
            <h2>把输入，变成输出。</h2>
          </div>
          <span className="block-aside">距初试 {daysLeft} 天 · 先做题，再背表述</span>
        </div>
        <div className="politics-tool-grid">
          <button type="button" className="politics-tool" onClick={() => navigate('/politics/practice')}>
            <span className="politics-tool-icon"><Icon name="target" size={20} /></span>
            <strong>随机自测</strong>
            <span>10 道题 · 10 分钟 · 交卷后统一解析</span>
            <em>
              {practiceStats.attempts.length
                ? `${practiceStats.attempts.length} 次练习 · 最好 ${practiceStats.best}%`
                : '还没有自测记录'}
            </em>
            <i><Icon name="arrow-right" size={16} /></i>
          </button>
          <button type="button" className="politics-tool" onClick={() => navigate('/politics/mistakes')}>
            <span className="politics-tool-icon"><Icon name="refresh" size={20} /></span>
            <strong>错题本</strong>
            <span>自动收录错题 · 重练答对即订正</span>
            <em>{mistakes.length ? `${mistakes.length} 道待订正` : '暂无错题'}</em>
            <i><Icon name="arrow-right" size={16} /></i>
          </button>
          <button type="button" className="politics-tool" onClick={() => navigate('/politics/handbook')}>
            <span className="politics-tool-icon"><Icon name="book" size={20} /></span>
            <strong>背诵手册</strong>
            <span>{POLITICS_TOTAL_CARDS} 个核心考点 · 可搜索 · 可打印</span>
            <em>已背 {handbookStats.mastered} / {POLITICS_TOTAL_CARDS}</em>
            <i><Icon name="arrow-right" size={16} /></i>
          </button>
        </div>
      </section>

      <section className="politics-verify">
        <span className="politics-verify-icon"><Icon name="flag" size={20} /></span>
        <div>
          <h3>这份课程如何校对</h3>
          <p>
            考纲结构、题型与官方文件逐条核对；时政内容只采用中国政府网、教育部、中国教育考试院等公开来源。
            材料分析题提供的是“要点式参考思路”，不是官方标准答案；考试内容以正式出版大纲为准。
          </p>
        </div>
        <Tag tone="line">最后校对 {POLITICS_EXAM.updatedAt}</Tag>
      </section>

      <section className="politics-sources" id="politics-sources">
        <div className="block-head">
          <div>
            <p className="kicker"><span>SOURCES</span> 资料来源与校对</p>
            <h2>每一条，都有出处。</h2>
          </div>
          <span className="block-aside">官方公开文件</span>
        </div>
        <div className="politics-source-groups">
          {SOURCE_GROUPS.map((group) => {
            const items = POLITICS_SOURCES.filter((source) => source.group === group)
            if (!items.length) return null
            return (
              <div className="politics-source-group" key={group}>
                <h3>{group}</h3>
                <ul>
                  {items.map((source) => (
                    <li key={source.label}>
                      {source.url ? (
                        <a href={source.url} target="_blank" rel="noreferrer">
                          <span>{source.label}</span>
                          <Icon name="arrow-up-right" size={13} />
                        </a>
                      ) : (
                        <span className="politics-source-plain">
                          {source.label}
                          <Icon name="book" size={13} />
                        </span>
                      )}
                      {source.note && <em>{source.note}</em>}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
        <div className="politics-source-warning">
          <Icon name="spark" size={15} />
          <p>{POLITICS_EXAM.warning}</p>
        </div>
      </section>
    </div>
  )
}

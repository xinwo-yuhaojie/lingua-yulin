import React from 'react'
import { BrandMark, Icon } from '../components/Icon.jsx'
import { useReveal, Ring, Bar, Avatar } from '../components/ui.jsx'
import { navigate } from '../lib/router.js'
import { TRACKS, readTrack } from '../lib/track.js'
import { HERO_IMAGE, COMMUNITY_IMAGE } from '../lib/images.js'
import { LANGUAGES, TOTAL_LESSONS, TOTAL_WORDS, TYPE_META } from '../data/curriculum.js'
import { useStore } from '../lib/store.jsx'

const LEVEL_ROWS = [
  {
    code: 'A1',
    label: '入门',
    en: 'Beginner',
    desc: '从第一句问候开始，建立发音、词汇与最常用句型的底气。',
    samples: [
      ['EN', 'Hello! Nice to meet you.'],
      ['JA', 'はじめまして。'],
      ['KO', '안녕하세요.']
    ]
  },
  {
    code: 'A2',
    label: '基础',
    en: 'Elementary',
    desc: '把词连成句子，在校园、出行与城市生活里完成完整的交流。',
    samples: [
      ['EN', 'Could you tell me how to get there?'],
      ['JA', '乗り換えは どこですか。'],
      ['KO', '갈아타는 곳이 어디예요?']
    ]
  },
  {
    code: 'B1',
    label: '进阶',
    en: 'Intermediate',
    desc: '听懂更长的内容，也能用自己的话表达观点、理由与判断。',
    samples: [
      ['EN', 'In my opinion, it opens a new perspective.'],
      ['JA', 'この計画に ついて、意見を 聞かせてください。'],
      ['KO', '이 계획에 대해 의견을 들려주세요.']
    ]
  }
]

const COMMUNITY_QUOTES = [
  {
    name: '陈砚',
    text: '从 A1 到 B1，最大的变化是敢在听不懂的时候说一句：すみません、もう一度お願いします。',
    meta: '日语 · 连续学习 18 天'
  },
  {
    name: 'Kaito',
    text: 'Don\u2019t aim for perfect — aim for finished. 每天早上的影子跟读，让我不再害怕开口。',
    meta: '英语 · 连续学习 12 天'
  },
  {
    name: '苏沐',
    text: '韩语的收音真的磨人，但语音评分从 70 到 92 的那一刻，值得。',
    meta: '韩语 · 连续学习 4 天'
  }
]

export default function Landing() {
  useReveal()
  const { session, progress } = useStore()

  const homePath = TRACKS[readTrack()].home
  const enterApp = () => {
    if (!session) navigate('/auth?mode=register')
    else navigate(progress?.onboardingDone ? homePath : '/onboarding')
  }
  const openLogin = () => navigate(session ? homePath : '/auth')
  const openSecondary = () => navigate(session ? homePath : '/auth')
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="landing">
      <header className="site-nav">
        <button type="button" className="brand brand-light" onClick={() => scrollTo('top')}>
          <BrandMark size={30} />
          <span className="brand-name">
            语林 <em>LINGUA</em>
          </span>
        </button>
        <nav className="site-links" aria-label="页面导航">
          <button type="button" onClick={() => scrollTo('curriculum')}>分级课程</button>
          <button type="button" onClick={() => scrollTo('modules')}>四维训练</button>
          <button type="button" onClick={() => scrollTo('community')}>学习者社区</button>
        </nav>
        <div className="site-actions">
          <button type="button" className="nav-login" onClick={openLogin}>
            {session ? '进入学习' : '登录'}
          </button>
          <button type="button" className="btn btn-light btn-sm" onClick={enterApp}>
            {session ? '继续学习' : '免费开始'}
          </button>
        </div>
      </header>

      <section className="hero" id="top">
        <img className="hero-img" src={HERO_IMAGE} alt="窗边洒满晨光的学习桌，摊开的笔记本、书与耳机" />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-inner">
          <p className="hero-eyebrow">IMMERSIVE LANGUAGE LEARNING · 沉浸式语言学习</p>
          <h1>
            在语林里，
            <br />
            学会开口说世界。
          </h1>
          <p className="hero-sub">
            英语、日语、韩语。分级课程搭配单词、语法、听力与口语四维训练，
            让每一次学习，都变成可以听见的进步。
          </p>
          <div className="hero-cta">
            <button type="button" className="btn btn-accent btn-lg" onClick={enterApp}>
              {session ? '回到我的学习桌' : '免费开始学习'}
              <Icon name="arrow-right" size={18} />
            </button>
            <button type="button" className="btn btn-ghost-light btn-lg" onClick={openSecondary}>
              {session ? '浏览课程' : '已有账号，登录'}
            </button>
          </div>
          <ul className="hero-meta">
            <li>{LANGUAGES.length} 门语言</li>
            <li>{TOTAL_LESSONS} 节分级课程</li>
            <li>{TOTAL_WORDS} 个高频词</li>
            <li>语音跟读评分</li>
          </ul>
        </div>
        <div className="hero-langs" aria-hidden="true">
          {LANGUAGES.map((lang, i) => (
            <span key={lang.code} style={{ '--i': i }}>
              <em>{lang.glyph}</em>
              {lang.native}
            </span>
          ))}
        </div>
      </section>

      <section className="sec sec-curriculum" id="curriculum">
        <div className="wrap">
          <div className="sec-head reveal">
            <p className="kicker"><span>01</span> LEVELED CURRICULUM · 分级课程</p>
            <h2>从第一句问候，<br />走到完整表达。</h2>
            <p className="sec-lead">
              三个等级、两个主题单元、六节课为一组。每一节只做一件事，学完就被安排一次真实使用。
            </p>
          </div>

          <div className="level-table reveal" style={{ '--d': '80ms' }}>
            {LEVEL_ROWS.map((level) => (
              <article className="level-row" key={level.code}>
                <div className="level-code">{level.code}</div>
                <div className="level-title">
                  <h3>{level.label}</h3>
                  <span>{level.en}</span>
                </div>
                <p className="level-desc">{level.desc}</p>
                <ul className="level-samples">
                  {level.samples.map(([tag, text]) => (
                    <li key={tag}>
                      <span className="sample-tag">{tag}</span>
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="curriculum-notes reveal" style={{ '--d': '140ms' }}>
            <div>
              <strong>{LANGUAGES.map((l) => l.name).join(' · ')}</strong>
              <p>同一套方法，三种语言气质。每门语言 18 节课，从 A1 到 B1。</p>
            </div>
            <div>
              <strong>每节 6–8 分钟</strong>
              <p>短到可以塞进通勤，完整到能留下一个可以被调用的句子。</p>
            </div>
            <div>
              <strong>学完即测</strong>
              <p>词汇小测、语法反馈、听力理解与口语评分，构成学习的闭环。</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-modules" id="modules">
        <div className="wrap">
          <div className="sec-head reveal">
            <p className="kicker"><span>02</span> FOUR DIMENSIONS · 四维训练</p>
            <h2>四种练习，<br />一个闭环。</h2>
            <p className="sec-lead">
              记住一个词、理解一条规则、听懂一句话、说出一个完整的句子。四种能力互相喂养。
            </p>
          </div>

          <div className="module-rows reveal" style={{ '--d': '80ms' }}>
            {Object.entries(TYPE_META).map(([key, meta], i) => (
              <div className="module-row" key={key}>
                <span className="module-index">0{i + 1}</span>
                <span className="module-icon"><Icon name={meta.icon} size={24} /></span>
                <div className="module-copy">
                  <h3>{meta.name}</h3>
                  <p>{meta.blurb}</p>
                </div>
                <span className="module-meta">{meta.minutes} 分钟 · +{meta.xp} XP</span>
                <span className="module-arrow"><Icon name="arrow-up-right" size={18} /></span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec-path">
        <div className="wrap path-split">
          <div className="sec-head reveal">
            <p className="kicker"><span>03</span> PERSONAL PATH · 个性化路径</p>
            <h2>系统知道，<br />你下一步该学什么。</h2>
            <p className="sec-lead">
              每个答案、每次跟读都在更新你的能力画像。今日路径会按薄弱环节调整，
              不用自己纠结先学哪一节。
            </p>
            <ul className="path-points">
              <li><Icon name="target" size={17} /> 四维能力持续校准</li>
              <li><Icon name="calendar" size={17} /> 每日目标与周节奏</li>
              <li><Icon name="refresh" size={17} /> 到期内容自动进入复习</li>
            </ul>
          </div>

          <div className="path-panel reveal" style={{ '--d': '100ms' }}>
            <div className="panel-head">
              <div>
                <p>今日路径 · 日语 A2</p>
                <h3>把「换乘」说清楚</h3>
              </div>
              <Ring value={68} size={68} stroke={5}>
                <strong>68%</strong>
                <span>今日</span>
              </Ring>
            </div>
            <div className="panel-plan">
              {[
                ['cards', '词汇 · 场景词集 II', '复习 6 个出行词汇', '6 分钟', 'done'],
                ['headphones', '听力 · 耳朵先出发', '换乘广播与站内对话', '6 分钟', 'current'],
                ['mic', '口语 · 开口练习', '把问路句读顺', '8 分钟', 'next']
              ].map(([icon, title, desc, time, state], i) => (
                <div className={`panel-step ${state}`} key={title}>
                  <span className="step-dot">{state === 'done' ? <Icon name="check" size={13} /> : i + 1}</span>
                  <span className="step-icon"><Icon name={icon} size={18} /></span>
                  <div>
                    <h4>{title}</h4>
                    <p>{desc}</p>
                  </div>
                  <span className="step-time">{time}</span>
                </div>
              ))}
            </div>
            <div className="panel-foot">
              <div className="panel-skill">
                <span>口语能力</span>
                <Bar value={48} />
                <em>今日重点</em>
              </div>
              <div className="panel-skill">
                <span>听力能力</span>
                <Bar value={63} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-community" id="community">
        <div className="wrap">
          <div className="community-split">
            <div className="community-media reveal">
              <img src={COMMUNITY_IMAGE} alt="不同文化背景的年轻人在咖啡馆里边喝咖啡边交流学习" />
              <div className="media-badge">
                <span className="pulse-dot" />
                今日 128 位学习者在社区留下脚印
              </div>
            </div>
            <div className="community-copy reveal" style={{ '--d': '80ms' }}>
              <p className="kicker"><span>04</span> LEARNER COMMUNITY · 学习者社区</p>
              <h2>一个人学得快，<br />一群人学得久。</h2>
              <p className="sec-lead">
                分享今天的突破，也坦白今天的卡壳。打卡、提问、互相纠音，
                每一条真实的记录都在提醒你：你不是一个人。
              </p>
              <ul className="quote-list">
                {COMMUNITY_QUOTES.map((q) => (
                  <li key={q.name}>
                    <Avatar name={q.name} size={34} />
                    <div>
                      <p>“{q.text}”</p>
                      <span>{q.name} · {q.meta}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="achievement-strip">
                <span><Icon name="flame" size={16} /> 连续学习</span>
                <span><Icon name="star" size={16} /> 星级评价</span>
                <span><Icon name="award" size={16} /> 成就徽章</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="final-cta">
        <div className="wrap final-inner reveal">
          <p className="kicker light"><span>START HERE</span> · 从今天开始</p>
          <h2>今天，先学会一句。</h2>
          <p>不需要准备好一切。打开一节课，听一句，跟一遍，就已经在路上了。</p>
          <div className="hero-cta">
            <button type="button" className="btn btn-accent btn-lg" onClick={enterApp}>
              {session ? '继续我的学习' : '免费开始学习'}
              <Icon name="arrow-right" size={18} />
            </button>
            <button type="button" className="btn btn-ghost-light btn-lg" onClick={openSecondary}>
              {session ? '浏览课程体系' : '登录已有账号'}
            </button>
          </div>
          <div className="final-foot">
            <span className="brand brand-light">
              <BrandMark size={24} /> 语林 LINGUA
            </span>
            <span>English · 日本語 · 한국어</span>
          </div>
        </div>
      </section>
    </div>
  )
}

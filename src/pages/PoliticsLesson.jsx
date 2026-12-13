import React, { useEffect, useState } from 'react'
import { Icon } from '../components/Icon.jsx'
import { Modal, Ring, Tag } from '../components/ui.jsx'
import { Feedback, OptionList } from '../components/lessonKit.jsx'
import { navigate } from '../lib/router.js'
import { useStore } from '../lib/store.jsx'
import { getPoliticsModule } from '../data/politics/index.js'
import { getNextPoliticsModuleAfter } from '../lib/politics.js'

const PHASE_LABELS = {
  cards: '核心考点',
  single: '单项选择题',
  multiple: '多项选择题',
  analysis: '材料分析题',
  result: '结果'
}

const RATE_OPTIONS = [
  { score: 60, label: '还没抓住', hint: '需要回看' },
  { score: 80, label: '基本掌握', hint: '能写出主干' },
  { score: 100, label: '能完整复述', hint: '要点齐全' }
]

function sameSet(a, b) {
  if (a.length !== b.length) return false
  const left = [...a].sort((x, y) => x - y)
  const right = [...b].sort((x, y) => x - y)
  return left.every((value, index) => value === right[index])
}

export default function PoliticsLesson({ moduleId }) {
  const { progress, completePoliticsLesson } = useStore()
  const module = getPoliticsModule(moduleId)
  const [phase, setPhase] = useState('cards')
  const [cardIndex, setCardIndex] = useState(0)
  const [singleIndex, setSingleIndex] = useState(0)
  const [multiIndex, setMultiIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [selected, setSelected] = useState([])
  const [submitted, setSubmitted] = useState(false)
  const [objectiveResults, setObjectiveResults] = useState([])
  const [analysisRevealed, setAnalysisRevealed] = useState(false)
  const [analysisScore, setAnalysisScore] = useState(null)
  const [result, setResult] = useState(null)
  const [exitOpen, setExitOpen] = useState(false)

  useEffect(() => {
    if (!module) navigate('/politics')
  }, [module])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  if (!module) return null

  const cards = module.cards
  const singles = module.singles
  const multiples = module.multiples
  const total = module.totalSteps

  const completedSteps =
    phase === 'cards'
      ? cardIndex + 1
      : phase === 'single'
        ? cards.length + singleIndex + (picked !== null ? 1 : 0)
        : phase === 'multiple'
          ? cards.length + singles.length + multiIndex + (submitted ? 1 : 0)
          : phase === 'analysis'
            ? cards.length + singles.length + multiples.length + (analysisScore !== null ? 1 : 0)
            : total
  const percent = Math.min(100, Math.round((completedSteps / total) * 100))

  const leave = () => {
    if (phase === 'result') navigate('/politics')
    else setExitOpen(true)
  }

  const resetAll = () => {
    setPhase('cards')
    setCardIndex(0)
    setSingleIndex(0)
    setMultiIndex(0)
    setPicked(null)
    setSelected([])
    setSubmitted(false)
    setObjectiveResults([])
    setAnalysisRevealed(false)
    setAnalysisScore(null)
    setResult(null)
    window.scrollTo({ top: 0 })
  }

  const chooseSingle = (index) => {
    if (picked !== null) return
    const question = singles[singleIndex]
    setPicked(index)
    setObjectiveResults((prev) => [
      ...prev,
      {
        id: question.id,
        moduleId: module.id,
        moduleName: module.name,
        moduleShort: module.short,
        type: 'single',
        stem: question.stem,
        options: question.options,
        answer: question.answer,
        chosen: [index],
        prompt: question.stem,
        yours: question.options[index],
        correct: question.options[question.answer],
        explain: question.explain,
        source: question.source,
        sourceUrl: question.sourceUrl,
        correctFlag: index === question.answer
      }
    ])
  }

  const nextSingle = () => {
    if (singleIndex === singles.length - 1) {
      setPhase('multiple')
      setSingleIndex(0)
      setPicked(null)
      return
    }
    setSingleIndex((i) => i + 1)
    setPicked(null)
  }

  const toggleMultiple = (index) => {
    if (submitted) return
    setSelected((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]))
  }

  const submitMultiple = () => {
    if (submitted || selected.length === 0) return
    const question = multiples[multiIndex]
    const correctFlag = sameSet(selected, question.answers)
    setSubmitted(true)
    setObjectiveResults((prev) => [
      ...prev,
      {
        id: question.id,
        moduleId: module.id,
        moduleName: module.name,
        moduleShort: module.short,
        type: 'multiple',
        stem: question.stem,
        options: question.options,
        answers: question.answers,
        chosen: [...selected],
        prompt: question.stem,
        yours: selected.map((i) => question.options[i]).join('；'),
        correct: question.answers.map((i) => question.options[i]).join('；'),
        explain: question.explain,
        source: question.source,
        sourceUrl: question.sourceUrl,
        correctFlag
      }
    ])
  }

  const nextMultiple = () => {
    if (multiIndex === multiples.length - 1) {
      setPhase('analysis')
      setMultiIndex(0)
      return
    }
    setMultiIndex((i) => i + 1)
    setSelected([])
    setSubmitted(false)
  }

  const finish = () => {
    if (analysisScore === null) return
    const objectiveTotal = singles.length + multiples.length
    const objectiveCorrect = objectiveResults.filter((item) => item.correctFlag).length
    const accuracy = Math.round(((objectiveCorrect + analysisScore / 100) / (objectiveTotal + 1)) * 100)
    const stars = accuracy >= 85 ? 3 : accuracy >= 65 ? 2 : 1
    const info = completePoliticsLesson({
      lessonId: module.lessonId,
      moduleId: module.id,
      accuracy,
      stars,
      minutes: module.minutes,
      xp: module.xp,
      questionResults: objectiveResults
    })
    setResult({ accuracy, stars, objectiveCorrect, objectiveTotal, analysisScore, info })
    setPhase('result')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const nextModule = getNextPoliticsModuleAfter(module.id)
  const wrongAnswers = objectiveResults.filter((item) => !item.correctFlag)

  const singleQuestion = singles[singleIndex]
  const multipleQuestion = multiples[multiIndex]

  return (
    <div className={`lesson-page politics-player politics-phase-${phase}`}>
      <header className="lesson-top">
        <button type="button" className="lesson-exit" onClick={leave}>
          <Icon name="arrow-left" size={16} /> 退出
        </button>
        <div className="lesson-heading">
          <span>考研政治 · 专题 {String(module.index + 1).padStart(2, '0')} · {PHASE_LABELS[phase]}</span>
          <strong>{module.name}</strong>
        </div>
        <span className="lesson-percent">{percent}%</span>
      </header>
      <div className="lesson-progress">
        <span style={{ width: `${Math.max(percent, 2)}%` }} />
      </div>

      <main className="lesson-main">
        <div className="lesson-arena">
          {phase === 'cards' && (
            <div className="politics-card-stage">
              <div className="stage-topline">
                <span className="stage-label">核心考点</span>
                <span className="stage-count">{cardIndex + 1} / {cards.length}</span>
              </div>

              <article className="politics-card">
                <div className="politics-card-head">
                  <Tag tone="soft">{module.short} · 约 {module.weight}%</Tag>
                  <span>2027 考纲</span>
                </div>
                <h1>{cards[cardIndex].title}</h1>
                <p className="politics-card-body">{cards[cardIndex].body}</p>
                {cards[cardIndex].points && (
                  <ul className="politics-card-points">
                    {cards[cardIndex].points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
                {cards[cardIndex].note && (
                  <div className="politics-card-note">
                    <Icon name="spark" size={15} />
                    <span>{cards[cardIndex].note}</span>
                  </div>
                )}
                <p className="politics-card-source">
                  <Icon name="book" size={14} /> 依据：{cards[cardIndex].source}
                  {cards[cardIndex].sourceUrl && (
                    <a className="source-link" href={cards[cardIndex].sourceUrl} target="_blank" rel="noreferrer">
                      查看原文
                    </a>
                  )}
                </p>
              </article>

              <div className="politics-card-nav">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
                  disabled={cardIndex === 0}
                >
                  <Icon name="arrow-left" size={15} /> 上一张
                </button>
                <div className="study-dots">
                  {cards.map((card, i) => (
                    <span key={card.title} className={i === cardIndex ? 'active' : i < cardIndex ? 'seen' : ''} />
                  ))}
                </div>
                {cardIndex < cards.length - 1 ? (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setCardIndex((i) => i + 1)}>
                    下一张 <Icon name="arrow-right" size={15} />
                  </button>
                ) : (
                  <button type="button" className="btn btn-accent btn-sm" onClick={() => setPhase('single')}>
                    进入选择题 <Icon name="arrow-right" size={15} />
                  </button>
                )}
              </div>
            </div>
          )}

          {phase === 'single' && (
            <div className="quiz-stage politics-quiz">
              <div className="stage-topline">
                <span className="stage-label">单项选择题</span>
                <span className="stage-count">{singleIndex + 1} / {singles.length}</span>
              </div>
              <p className="quiz-instruction">下列每题给出的四个选项中，只有一个选项符合题目要求。</p>
              <h1 className="politics-question">{singleQuestion.stem}</h1>
              <OptionList
                options={singleQuestion.options}
                selected={picked}
                answer={singleQuestion.answer}
                locked={picked !== null}
                onSelect={chooseSingle}
              />
              {picked !== null && (
                <>
                  <Feedback correct={picked === singleQuestion.answer} correctText={singleQuestion.options[singleQuestion.answer]}>
                    <p className="feedback-explain">{singleQuestion.explain}</p>
                    <p className="feedback-tip">
                      <Icon name="book" size={14} /> 依据：{singleQuestion.source}
                      {singleQuestion.sourceUrl && (
                        <a className="source-link" href={singleQuestion.sourceUrl} target="_blank" rel="noreferrer">
                          查看原文
                        </a>
                      )}
                    </p>
                  </Feedback>
                  <div className="stage-actions">
                    <button type="button" className="btn btn-primary btn-block" onClick={nextSingle}>
                      {singleIndex === singles.length - 1 ? '进入多项选择题' : '下一题'}
                      <Icon name="arrow-right" size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {phase === 'multiple' && (
            <div className="quiz-stage politics-quiz">
              <div className="stage-topline">
                <span className="stage-label">多项选择题</span>
                <span className="stage-count">{multiIndex + 1} / {multiples.length}</span>
              </div>
              <p className="quiz-instruction">下列每题给出的四个选项中，至少有两个选项符合题目要求。多选、少选或错选均不得分。</p>
              <h1 className="politics-question">{multipleQuestion.stem}</h1>

              <div className="option-list">
                {multipleQuestion.options.map((option, i) => {
                  const isAnswer = multipleQuestion.answers.includes(i)
                  const isChosen = selected.includes(i)
                  let state = ''
                  if (submitted) state = isAnswer ? 'correct' : isChosen ? 'wrong' : 'dim'
                  else if (isChosen) state = 'selected'
                  return (
                    <button
                      type="button"
                      key={option}
                      className={`option ${state}`}
                      disabled={submitted}
                      onClick={() => toggleMultiple(i)}
                    >
                      <span className="option-letter">
                        {submitted ? (isAnswer ? <Icon name="check" size={14} /> : isChosen ? <Icon name="x" size={14} /> : String.fromCharCode(65 + i)) : String.fromCharCode(65 + i)}
                      </span>
                      <span className="option-text">{option}</span>
                    </button>
                  )
                })}
              </div>

              {!submitted && (
                <div className="stage-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={submitMultiple}
                    disabled={selected.length === 0}
                  >
                    提交答案
                  </button>
                </div>
              )}

              {submitted && (
                <>
                  <Feedback
                    correct={sameSet(selected, multipleQuestion.answers)}
                    correctText={multipleQuestion.answers.map((i) => multipleQuestion.options[i]).join('；')}
                  >
                    <p className="feedback-explain">{multipleQuestion.explain}</p>
                    <p className="feedback-tip">
                      <Icon name="book" size={14} /> 依据：{multipleQuestion.source}
                      {multipleQuestion.sourceUrl && (
                        <a className="source-link" href={multipleQuestion.sourceUrl} target="_blank" rel="noreferrer">
                          查看原文
                        </a>
                      )}
                    </p>
                  </Feedback>
                  <div className="stage-actions">
                    <button type="button" className="btn btn-primary btn-block" onClick={nextMultiple}>
                      {multiIndex === multiples.length - 1 ? '进入材料分析' : '下一题'}
                      <Icon name="arrow-right" size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {phase === 'analysis' && (
            <div className="politics-analysis-stage">
              <div className="stage-topline">
                <span className="stage-label">材料分析题</span>
                <span className="stage-count">1 / 1</span>
              </div>

              <article className="politics-analysis-card">
                <span className="politics-analysis-label">材料</span>
                <p className="politics-analysis-material">{module.analysis.material}</p>
              </article>

              <h1 className="politics-analysis-question">{module.analysis.question}</h1>

              {!analysisRevealed ? (
                <div className="politics-analysis-cta">
                  <button type="button" className="btn btn-primary" onClick={() => setAnalysisRevealed(true)}>
                    展开参考要点 <Icon name="eye" size={16} />
                  </button>
                  <p>先在纸上列出“原理—材料—方法论”，再展开核对。</p>
                </div>
              ) : (
                <>
                  <section className="politics-analysis-points">
                    <div className="politics-analysis-points-head">
                      <h2>参考要点</h2>
                      <span>按点给分思路，非官方标准答案</span>
                    </div>
                    <ol>
                      {module.analysis.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ol>
                    <p className="politics-analysis-tip">
                      <Icon name="spark" size={15} /> {module.analysis.tip}
                    </p>
                    <p className="politics-card-source">
                      <Icon name="book" size={14} /> 依据：{module.analysis.source}
                    </p>
                  </section>

                  <section className="politics-self-rate">
                    <div className="politics-self-rate-head">
                      <h2>自评这一题</h2>
                      <span>用于调整复习节奏，不影响官方成绩</span>
                    </div>
                    <div className="politics-rate-buttons">
                      {RATE_OPTIONS.map((option) => (
                        <button
                          type="button"
                          key={option.score}
                          className={analysisScore === option.score ? 'active' : ''}
                          onClick={() => setAnalysisScore(option.score)}
                        >
                          <strong>{option.label}</strong>
                          <span>{option.hint} · {option.score} 分</span>
                        </button>
                      ))}
                    </div>
                    {analysisScore !== null && (
                      <button type="button" className="btn btn-primary politics-finish-btn" onClick={finish}>
                        查看本专题结果 <Icon name="arrow-right" size={16} />
                      </button>
                    )}
                  </section>
                </>
              )}
            </div>
          )}

          {phase === 'result' && result && (
            <div className="lesson-result politics-result">
              <p className="kicker"><span>POLITICS SESSION COMPLETE</span> 专题 {String(module.index + 1).padStart(2, '0')} · {module.short}</p>
              <h1>
                {result.stars === 3 ? '这一专题，逻辑很稳。' : result.stars === 2 ? '基本掌握，再补一处细节。' : '先回看考点，再练一次。'}
              </h1>

              <div className={`result-stars ${result.stars === 3 ? 'full' : ''}`}>
                {[0, 1, 2].map((i) => (
                  <span key={i} className={`result-star ${i < result.stars ? 'on' : ''}`} style={{ '--i': i }}>
                    <Icon name="star" size={38} />
                  </span>
                ))}
              </div>

              <div className="result-main">
                <Ring value={result.accuracy} size={118} stroke={7}>
                  <strong>{result.accuracy}%</strong>
                  <span>本专题准确率</span>
                </Ring>
                <div className="result-stats">
                  <div>
                    <strong>{result.objectiveCorrect}<em>/{result.objectiveTotal}</em></strong>
                    <span>选择题正确</span>
                  </div>
                  <div>
                    <strong>{result.analysisScore}<em> 分</em></strong>
                    <span>材料分析自评</span>
                  </div>
                  <div>
                    <strong>+{result.info?.gained || 0}</strong>
                    <span>获得 XP{result.info?.firstTime === false ? ' · 复习' : ''}</span>
                  </div>
                  <div>
                    <strong>{result.info?.streak || progress.streak}<em> 天</em></strong>
                    <span>连续学习</span>
                  </div>
                </div>
              </div>

              {wrongAnswers.length > 0 ? (
                <section className="mistakes">
                  <h2>值得再看一眼</h2>
                  <ul>
                    {wrongAnswers.map((item, i) => (
                      <li key={`${item.prompt}-${i}`}>
                        <p className="mistake-prompt">{item.prompt}</p>
                        <div className="mistake-answers">
                          <span className="wrong">你的作答：{item.yours}</span>
                          <span className="right">正确答案：{item.correct}</span>
                        </div>
                        <p className="mistake-explain">{item.explain}</p>
                        <p className="politics-mistake-source">依据：{item.source}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : (
                <p className={`perfect-note ${result.analysisScore < 100 ? 'neutral' : ''}`}>
                  <Icon name="spark" size={17} />
                  {result.analysisScore >= 80
                    ? '选择题全部答对，材料分析的要点也基本到位。'
                    : '选择题全部答对。材料分析还可以再回看一遍参考要点。'}
                </p>
              )}

              <p className="politics-result-note">
                材料分析得分来自你的自评，用于调整复习节奏，不构成官方评分。
              </p>

              <div className="result-actions">
                <button type="button" className="btn btn-ghost" onClick={resetAll}>
                  <Icon name="refresh" size={16} /> 再练一次
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => navigate('/politics')}>
                  返回专题
                </button>
                {nextModule && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigate(`/politics/${nextModule.id}`)}
                  >
                    下一个专题 <Icon name="arrow-right" size={16} />
                  </button>
                )}
              </div>

              <p className="politics-result-sources">
                本专题依据：{module.sources.map((source) => source.label).join('；')}
              </p>
            </div>
          )}
        </div>
      </main>

      {phase !== 'result' && (
        <p className="lesson-foot">
          {module.short} · {module.cardCount} 个考点 · {module.choiceCount} 道选择题 · 材料分析参考要点
        </p>
      )}

      <Modal open={exitOpen} title="离开这个专题？" onClose={() => setExitOpen(false)}>
        <p className="modal-copy">当前作答不会保存，回到专题页后可以重新开始。</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setExitOpen(false)}>继续学习</button>
          <button type="button" className="btn btn-danger" onClick={() => navigate('/politics')}>离开专题</button>
        </div>
      </Modal>
    </div>
  )
}

import React, { useEffect, useMemo, useState } from 'react'
import { Icon } from '../Icon.jsx'
import { OptionList, Feedback } from '../lessonKit.jsx'
import { speak, stopSpeaking } from '../../lib/speech.js'

function seededShuffle(list, seed) {
  const arr = [...list]
  let s = seed
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
}

function buildQuestions(words) {
  const indexes = words.length > 6 ? [0, 3, 1, 4, 6, 8] : [0, 3, 1, 4]
  const picks = indexes.map((i) => words[i]).filter(Boolean)
  const half = Math.ceil(picks.length / 2)
  return picks.map((word, i) => {
    const reverse = i >= half
    const correct = reverse ? word.word : word.meaning
    const pool = words
      .filter((w) => w.id !== word.id)
      .map((w) => (reverse ? w.word : w.meaning))
      .filter((value) => value !== correct)
    const distractors = []
    for (const candidate of seededShuffle(pool, i + 11)) {
      if (distractors.length === 3) break
      if (!distractors.includes(candidate)) distractors.push(candidate)
    }
    const options = seededShuffle([correct, ...distractors], i + 3)
    return {
      word,
      reverse,
      prompt: reverse ? word.meaning : word.word,
      reading: reverse ? '' : word.reading,
      options,
      answer: options.indexOf(correct)
    }
  })
}

export default function VocabModule({ words, langCode, onFinish, onProgress }) {
  const questions = useMemo(() => buildQuestions(words), [words])
  const [stage, setStage] = useState('study')
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [qIdx, setQIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [answers, setAnswers] = useState([])

  const totalSteps = words.length + questions.length + 1

  useEffect(() => {
    if (stage === 'study') onProgress((idx + 1) / totalSteps)
    else onProgress((words.length + qIdx + (picked !== null ? 1 : 0)) / totalSteps)
  }, [stage, idx, qIdx, picked, words.length, totalSteps, onProgress])

  useEffect(() => () => stopSpeaking(), [])

  const question = questions[qIdx]

  const flip = () => setFlipped((f) => !f)

  const go = (delta) => {
    setFlipped(false)
    setIdx((i) => Math.max(0, Math.min(words.length - 1, i + delta)))
  }

  const choose = (i) => {
    if (picked !== null) return
    setPicked(i)
    setAnswers((prev) => [...prev, { ok: i === question.answer, chosen: i }])
  }

  const nextQuestion = () => {
    if (qIdx === questions.length - 1) {
      const correctCount = answers.filter((a) => a.ok).length
      const mistakes = questions
        .map((q, i) => ({ q, a: answers[i] }))
        .filter(({ a }) => a && !a.ok)
        .map(({ q, a }) => ({
          prompt: q.reverse ? q.prompt : `${q.word.word} · ${q.word.reading}`,
          yours: q.options[a.chosen],
          correct: q.options[q.answer],
          explain: `${q.word.example} ${q.word.exampleCn}`
        }))
      onFinish({
        accuracy: Math.round((correctCount / questions.length) * 100),
        mistakes
      })
      return
    }
    setQIdx((i) => i + 1)
    setPicked(null)
  }

  if (stage === 'study') {
    const word = words[idx]
    return (
      <div className="vocab-stage">
        <div className="stage-topline">
          <span className="stage-label">先认识它们</span>
          <span className="stage-count">{idx + 1} / {words.length}</span>
        </div>

        <div
          className={`flashcard ${flipped ? 'is-flipped' : ''}`}
          onClick={flip}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              flip()
            }
          }}
          aria-label={flipped ? '查看单词正面' : '查看单词释义'}
        >
          <div className="flash-inner">
            <div className="flash-face flash-front">
              <span className="word-pos">{word.pos}</span>
              <h2 className="word-main">{word.word}</h2>
              <p className="word-reading">{word.reading}</p>
              <button
                type="button"
                className="word-audio"
                onClick={(e) => {
                  e.stopPropagation()
                  speak(word.word, langCode)
                }}
              >
                <Icon name="volume" size={16} /> 听发音
              </button>
              <span className="flash-hint">点击卡片，翻到释义</span>
            </div>
            <div className="flash-face flash-back">
              <span className="word-pos">释义</span>
              <h2 className="word-meaning">{word.meaning}</h2>
              <p className="word-example">{word.example}</p>
              <p className="word-example-cn">{word.exampleCn}</p>
              {word.sourceUrl && (
                <a
                  className="source-link"
                  href={word.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                >
                  查看词典释义
                </a>
              )}
              <span className="flash-hint">点击翻回，再看一眼</span>
            </div>
          </div>
        </div>

        <div className="study-nav">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(-1)} disabled={idx === 0}>
            <Icon name="arrow-left" size={15} /> 上一个
          </button>
          <div className="study-dots">
            {words.map((w, i) => (
              <span key={w.id} className={i === idx ? 'active' : i < idx ? 'seen' : ''} />
            ))}
          </div>
          {idx < words.length - 1 ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => go(1)}>
              下一个 <Icon name="arrow-right" size={15} />
            </button>
          ) : (
            <button type="button" className="btn btn-accent btn-sm" onClick={() => setStage('quiz')}>
              开始小测 <Icon name="arrow-right" size={15} />
            </button>
          )}
        </div>
        <p className="stage-note">先建立印象，再用 {questions.length} 道小测把它们留下来。</p>
      </div>
    )
  }

  return (
    <div className="quiz-stage">
      <div className="stage-topline">
        <span className="stage-label">词汇小测</span>
        <span className="stage-count">{qIdx + 1} / {questions.length}</span>
      </div>

      {question.reverse ? (
        <>
          <p className="quiz-instruction">选择对应的{langCode === 'en' ? '英文' : langCode === 'ja' ? '日语' : '韩语'}表达</p>
          <h2 className="quiz-prompt is-meaning">{question.prompt}</h2>
        </>
      ) : (
        <>
          <p className="quiz-instruction">这个单词是什么意思？</p>
          <h2 className="quiz-prompt">{question.prompt}</h2>
          <p className="quiz-subline">
            {question.reading}
            <button type="button" className="inline-audio" onClick={() => speak(question.word.word, langCode)}>
              <Icon name="volume" size={15} />
            </button>
          </p>
        </>
      )}

      <OptionList
        options={question.options}
        selected={picked}
        answer={question.answer}
        locked={picked !== null}
        onSelect={choose}
      />

      {picked !== null && (
        <>
          <Feedback correct={picked === question.answer} correctText={question.options[question.answer]}>
            <p className="feedback-example">{question.word.example}</p>
            <p className="feedback-example-cn">{question.word.exampleCn}</p>
          </Feedback>
          <div className="stage-actions">
            <button type="button" className="btn btn-primary btn-block" onClick={nextQuestion}>
              {qIdx === questions.length - 1 ? '查看结果' : '下一题'} <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}


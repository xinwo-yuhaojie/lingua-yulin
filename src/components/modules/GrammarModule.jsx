import React, { useEffect, useState } from 'react'
import { Icon } from '../Icon.jsx'
import { OptionList, Feedback, ChoiceHint } from '../lessonKit.jsx'

export default function GrammarModule({ questions, onFinish, onProgress }) {
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [answers, setAnswers] = useState([])
  const q = questions[idx]

  useEffect(() => {
    onProgress((idx + (picked !== null ? 1 : 0)) / questions.length)
  }, [idx, picked, questions.length, onProgress])

  const choose = (i) => {
    if (picked !== null) return
    setPicked(i)
    setAnswers((prev) => [...prev, { ok: i === q.a, chosen: i }])
  }

  const next = () => {
    if (idx === questions.length - 1) {
      const correctCount = answers.filter((a) => a.ok).length
      const mistakes = questions
        .map((question, i) => ({ question, a: answers[i] }))
        .filter(({ a }) => a && !a.ok)
        .map(({ question, a }) => ({
          prompt: question.s,
          yours: question.o[a.chosen],
          correct: question.o[question.a],
          explain: `${question.h}。${question.e}`
        }))
      onFinish({
        accuracy: Math.round((correctCount / questions.length) * 100),
        mistakes
      })
      return
    }
    setIdx((i) => i + 1)
    setPicked(null)
  }

  const parts = q.s.split(/_{2,}|＿{2,}/)

  return (
    <div className="quiz-stage grammar-stage">
      <div className="stage-topline">
        <span className="stage-label">语法练习</span>
        <span className="stage-count">{idx + 1} / {questions.length}</span>
      </div>

      <p className="quiz-instruction">选出最合适的一项，把句子补完整</p>
      <div className="grammar-block">
        <p className="grammar-sentence">
          {parts.length > 1 ? (
            <>
              {parts[0]}
              <span className={`grammar-blank ${picked !== null ? 'filled' : ''}`}>
                {picked !== null ? q.o[q.a] : '　　　'}
              </span>
              {parts.slice(1).join('')}
            </>
          ) : (
            q.s
          )}
        </p>
        <ChoiceHint>{q.h}</ChoiceHint>
      </div>

      <OptionList options={q.o} selected={picked} answer={q.a} locked={picked !== null} onSelect={choose} />

      {picked !== null && (
        <>
          <Feedback correct={picked === q.a} correctText={q.o[q.a]}>
            <p className="feedback-explain">{q.e}</p>
            {q.src && (
              <a className="source-link" href={q.src} target="_blank" rel="noreferrer">
                查看语法说明
              </a>
            )}
          </Feedback>
          <div className="stage-actions">
            <button type="button" className="btn btn-primary btn-block" onClick={next}>
              {idx === questions.length - 1 ? '查看结果' : '下一题'} <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}


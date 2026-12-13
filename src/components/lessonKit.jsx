import React from 'react'
import { Icon } from '../components/Icon.jsx'

export function OptionList({ options = [], selected = null, answer = 0, onSelect, locked = false }) {
  return (
    <div className="option-list">
      {options.map((option, i) => {
        let state = ''
        if (locked) {
          if (i === answer) state = 'correct'
          else if (i === selected) state = 'wrong'
          else state = 'dim'
        }
        return (
          <button
            type="button"
            key={`${option}-${i}`}
            className={`option ${state}`}
            onClick={() => !locked && onSelect?.(i)}
            disabled={locked}
          >
            <span className="option-letter">{String.fromCharCode(65 + i)}</span>
            <span className="option-text">{option}</span>
            {state === 'correct' && <span className="option-mark"><Icon name="check" size={16} /></span>}
            {state === 'wrong' && <span className="option-mark"><Icon name="x" size={16} /></span>}
          </button>
        )
      })}
    </div>
  )
}

export function Feedback({ correct, correctText, children }) {
  return (
    <div className={`feedback ${correct ? 'ok' : 'bad'}`}>
      <div className="feedback-head">
        <span className="feedback-icon"><Icon name={correct ? 'check' : 'x'} size={15} /></span>
        <strong>{correct ? '答对了' : '再看一眼'}</strong>
        {!correct && correctText && <span className="feedback-answer">正确答案：{correctText}</span>}
      </div>
      {children && <div className="feedback-body">{children}</div>}
    </div>
  )
}

export function ChoiceHint({ children }) {
  return <p className="choice-hint"><Icon name="spark" size={15} /> {children}</p>
}

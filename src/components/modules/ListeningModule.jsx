import React, { useEffect, useState } from 'react'
import { Icon } from '../Icon.jsx'
import { OptionList, Feedback } from '../lessonKit.jsx'
import { useSpeechVoices } from '../ui.jsx'
import { speak, stopSpeaking } from '../../lib/speech.js'

const PREFIX = { en: 'en', ja: 'ja', ko: 'ko' }

export default function ListeningModule({ items, langCode, onFinish, onProgress }) {
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState(null)
  const [answers, setAnswers] = useState([])
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState(0.92)
  const [reveal, setReveal] = useState(false)
  const voices = useSpeechVoices()
  const item = items[idx]

  const hasVoice = voices.length === 0 || voices.some((v) => v.lang.toLowerCase().startsWith(PREFIX[langCode] || 'en'))

  useEffect(() => {
    onProgress((idx + (picked !== null ? 1 : 0)) / items.length)
  }, [idx, picked, items.length, onProgress])

  useEffect(() => () => stopSpeaking(), [])

  const play = () => {
    const ok = speak(item.t, langCode, {
      rate,
      onStart: () => setPlaying(true),
      onEnd: () => setPlaying(false)
    })
    if (!ok) setPlaying(false)
  }

  const choose = (i) => {
    if (picked !== null) return
    setPicked(i)
    setAnswers((prev) => [...prev, { ok: i === item.a, chosen: i }])
  }

  const next = () => {
    stopSpeaking()
    setPlaying(false)
    if (idx === items.length - 1) {
      const correctCount = answers.filter((a) => a.ok).length
      const mistakes = items
        .map((it, i) => ({ it, a: answers[i], no: i + 1 }))
        .filter(({ a }) => a && !a.ok)
        .map(({ it, a, no }) => ({
          prompt: `听力第 ${no} 句`,
          yours: it.o[a.chosen],
          correct: it.o[it.a],
          explain: `${it.t} — ${it.cn}。${it.tip}`
        }))
      onFinish({
        accuracy: Math.round((correctCount / items.length) * 100),
        mistakes
      })
      return
    }
    setIdx((i) => i + 1)
    setPicked(null)
    setReveal(false)
  }

  return (
    <div className="listen-stage">
      <div className="stage-topline">
        <span className="stage-label">听力训练</span>
        <span className="stage-count">{idx + 1} / {items.length}</span>
      </div>

      <p className="quiz-instruction">听一段真实语速的短句，选出它表达的意思</p>

      <div className={`audio-card ${playing ? 'is-playing' : ''}`}>
        <button type="button" className="audio-orb" onClick={play} aria-label="播放录音">
          <span className="orb-ring" />
          <span className="orb-ring delay" />
          <Icon name="headphones" size={30} />
        </button>
        <p className="audio-label">{playing ? '正在播放…' : '点击播放录音'}</p>
        <div className="audio-controls">
          <button type="button" className={`speed-btn ${rate < 0.8 ? 'active' : ''}`} onClick={() => setRate(rate < 0.8 ? 0.92 : 0.75)}>
            {rate < 0.8 ? '慢速 0.75×' : '原速'}
          </button>
          <span className="audio-sep">·</span>
          <button type="button" className="speed-btn" onClick={() => setReveal((r) => !r)}>
            {reveal ? '收起原文' : '需要帮助？看原文'}
          </button>
        </div>
        {!hasVoice && (
          <p className="audio-note">当前浏览器没有安装{langCode === 'ja' ? '日语' : langCode === 'ko' ? '韩语' : '英语'}语音包，可看原文完成本题。</p>
        )}
        {reveal && (
          <div className="audio-transcript">
            <p>{item.t}</p>
            <span>{item.cn}</span>
          </div>
        )}
      </div>

      <OptionList options={item.o} selected={picked} answer={item.a} locked={picked !== null} onSelect={choose} />

      {picked !== null && (
        <>
          <Feedback correct={picked === item.a} correctText={item.o[item.a]}>
            <p className="feedback-example">{item.t}</p>
            <p className="feedback-example-cn">{item.cn}</p>
            <p className="feedback-tip"><Icon name="spark" size={14} /> {item.tip}</p>
          </Feedback>
          <div className="stage-actions">
            <button type="button" className="btn btn-primary btn-block" onClick={next}>
              {idx === items.length - 1 ? '查看结果' : '下一句'} <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}


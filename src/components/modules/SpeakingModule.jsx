import React, { useEffect, useRef, useState } from 'react'
import { Icon } from '../Icon.jsx'
import { Ring, useSpeechVoices } from '../ui.jsx'
import { createRecognition, similarity, speak, speechRecognitionSupported, stopSpeaking } from '../../lib/speech.js'

const PREFIX = { en: 'en', ja: 'ja', ko: 'ko' }

export default function SpeakingModule({ items, langCode, onFinish, onProgress }) {
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState('idle')
  const [transcript, setTranscript] = useState('')
  const [interim, setInterim] = useState('')
  const [score, setScore] = useState(null)
  const [scores, setScores] = useState([])
  const [error, setError] = useState('')
  const [showCn, setShowCn] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [selfMode, setSelfMode] = useState(false)
  const recRef = useRef(null)
  const spokenRef = useRef('')
  const item = items[idx]
  const voices = useSpeechVoices()
  const supported = speechRecognitionSupported()
  const hasVoice = voices.length === 0 || voices.some((v) => v.lang.toLowerCase().startsWith(PREFIX[langCode] || 'en'))

  useEffect(() => {
    onProgress((idx + (phase === 'result' ? 1 : 0)) / items.length)
  }, [idx, phase, items.length, onProgress])

  useEffect(() => () => {
    try {
      recRef.current?.abort()
    } catch {
      /* noop */
    }
    stopSpeaking()
  }, [])

  const play = () => {
    speak(item.t, langCode, {
      rate: 0.88,
      onStart: () => setPlaying(true),
      onEnd: () => setPlaying(false)
    })
  }

  const selfAssess = () => {
    try {
      recRef.current?.abort()
    } catch {
      /* noop */
    }
    recRef.current = null
    stopSpeaking()
    setPlaying(false)
    setScore(80)
    setTranscript('')
    setInterim('')
    setSelfMode(true)
    setError('')
    setPhase('result')
  }

  const startRecording = () => {
    if (!supported) {
      selfAssess()
      return
    }
    setError('')
    setTranscript('')
    setInterim('')
    setScore(null)
    setSelfMode(false)
    spokenRef.current = ''
    const rec = createRecognition(langCode)
    if (!rec) {
      setError('当前浏览器无法启用语音识别，可以使用自评完成这一句。')
      return
    }
    recRef.current = rec
    let finalText = ''
    rec.onresult = (event) => {
      let interimText = ''
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i]
        if (result.isFinal) finalText += result[0].transcript
        else interimText += result[0].transcript
      }
      spokenRef.current = (finalText || interimText).trim()
      setTranscript(finalText.trim())
      setInterim(interimText.trim())
    }
    rec.onerror = (event) => {
      recRef.current = null
      const denied = event.error === 'not-allowed' || event.error === 'service-not-allowed'
      setError(
        denied
          ? '麦克风权限被拒绝，允许访问后再试，或使用自评完成这一句。'
          : event.error === 'no-speech'
            ? '没有听到声音，靠近麦克风再读一次。'
            : '语音识别中断了，可以再试一次。'
      )
      setPhase((prev) => (prev === 'result' ? prev : 'idle'))
    }
    rec.onend = () => {
      recRef.current = null
      const spoken = spokenRef.current.trim()
      if (!spoken) {
        setPhase((prev) => (prev === 'result' ? prev : 'idle'))
        setInterim('')
        return
      }
      const similarityResult = similarity(spoken, item.t, langCode)
      setTranscript(spoken)
      setInterim('')
      setScore(similarityResult.score)
      setPhase('result')
    }
    try {
      setPhase('recording')
      rec.start()
    } catch {
      setError('无法启动录音，请稍后再试。')
      setPhase('idle')
    }
  }

  const stopRecording = () => {
    try {
      recRef.current?.stop()
    } catch {
      /* noop */
    }
  }

  const retry = () => {
    stopSpeaking()
    setPlaying(false)
    setPhase('idle')
    setScore(null)
    setTranscript('')
    setInterim('')
    setError('')
    setSelfMode(false)
    spokenRef.current = ''
  }

  const next = () => {
    const allScores = [...scores, score ?? 0]
    if (idx === items.length - 1) {
      const avg = Math.round(allScores.reduce((a, b) => a + b, 0) / items.length)
      const mistakes = items
        .map((it, i) => ({ it, value: allScores[i] }))
        .filter(({ value }) => value < 75)
        .map(({ it, value }) => ({
          prompt: it.t,
          yours: `${value} 分`,
          correct: '再听一次原句，注意停顿与重音',
          explain: it.tip
        }))
      onFinish({ accuracy: avg, mistakes })
      return
    }
    setScores(allScores)
    setIdx((i) => i + 1)
    setPhase('idle')
    setScore(null)
    setTranscript('')
    setInterim('')
    setError('')
    setSelfMode(false)
    setShowCn(false)
    setPlaying(false)
    spokenRef.current = ''
    stopSpeaking()
  }

  const scoreLabel = score >= 85 ? '非常接近' : score >= 65 ? '已经不错' : '再打磨一下'

  return (
    <div className="speak-stage">
      <div className="stage-topline">
        <span className="stage-label">口语跟读</span>
        <span className="stage-count">{idx + 1} / {items.length}</span>
      </div>

      <p className="quiz-instruction">听一句，说一句。尽量贴近原句的节奏与重音。</p>

      <div className="speak-card">
        <div className="speak-head">
          <span className="speak-eyebrow">跟读原句</span>
          <button type="button" className="listen-pill" onClick={play}>
            <Icon name="volume" size={16} /> {playing ? '播放中…' : '听原句'}
          </button>
        </div>
        <h2 className="speak-target">{item.t}</h2>
        {item.reading && <p className="speak-reading">{item.reading}</p>}
        <div className="speak-sub">
          <button type="button" className="reveal-cn" onClick={() => setShowCn((v) => !v)}>
            {showCn ? '隐藏中文' : '查看中文'}
          </button>
          {!hasVoice && <span className="audio-note">此语言语音包可能缺失，可看中文辅助。</span>}
        </div>
        {showCn && <p className="speak-cn">{item.cn}</p>}
        <p className="speak-tip"><Icon name="spark" size={14} /> {item.tip}</p>
      </div>

      <div className="mic-area">
        {phase === 'idle' && (
          <button type="button" className="mic-orb" onClick={startRecording}>
            <span className="mic-pulse" />
            <Icon name="mic" size={28} />
            <span>{supported ? '点击开始跟读' : '使用自评跟读'}</span>
          </button>
        )}

        {phase === 'recording' && (
          <button type="button" className="mic-orb is-recording" onClick={stopRecording}>
            <span className="wave-bars" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ '--i': i }} />)}
            </span>
            <span>正在聆听，点击结束</span>
          </button>
        )}

        {phase === 'recording' && (transcript || interim) && (
          <p className="live-transcript">{transcript} <em>{interim}</em></p>
        )}

        {phase === 'result' && (
          <div className="speak-result">
            <Ring value={score} size={116} stroke={7}>
              <strong>{score}</strong>
              <span>{selfMode ? '自评' : '相似度'}</span>
            </Ring>
            <div className="speak-result-copy">
              <span className={`score-label ${score >= 85 ? 'good' : score >= 65 ? 'mid' : 'low'}`}>{scoreLabel}</span>
              <p className="speak-heard-label">识别结果</p>
              <p className="speak-heard">{transcript || (selfMode ? '（自评模式，无自动识别文本）' : '—')}</p>
              <p className="speak-target-line">原句 · {item.t}</p>
            </div>
          </div>
        )}
      </div>

      {error && <p className="form-error">{error}</p>}
      {error && (
        <button type="button" className="btn btn-outline btn-sm self-btn" onClick={selfAssess}>
          使用自评完成这一句
        </button>
      )}
      {!supported && phase === 'idle' && (
        <div className="fallback-note">
          <Icon name="mic" size={15} />
          当前浏览器不支持语音识别（建议 Chrome / Edge），仍可用自评模式完成口语课。
        </div>
      )}
      {supported && phase === 'idle' && !error && (
        <>
          <p className="mic-note">录音只用于实时比对，不会上传服务器。</p>
          <button type="button" className="self-link" onClick={selfAssess}>
            无法使用麦克风？改为自评完成这一句
          </button>
        </>
      )}

      {phase === 'result' && (
        <div className="stage-actions two">
          <button type="button" className="btn btn-ghost" onClick={retry}>
            <Icon name="refresh" size={16} /> 再读一次
          </button>
          <button type="button" className="btn btn-primary" onClick={next}>
            {idx === items.length - 1 ? '查看结果' : '下一句'} <Icon name="arrow-right" size={16} />
          </button>
        </div>
      )}
    </div>
  )
}


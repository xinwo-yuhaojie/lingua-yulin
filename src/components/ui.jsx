import React, { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon.jsx'

export function Ring({ value = 0, size = 76, stroke = 6, tone = '', children, className = '' }) {
  const clamped = Math.max(0, Math.min(100, value))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference
  return (
    <div className={`ring ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle className="ring-bg" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} fill="none" />
        <circle
          className={`ring-fg ${tone}`}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-label">{children}</div>
    </div>
  )
}

export function Stars({ count = 0, size = 15, className = '' }) {
  return (
    <span className={`stars ${className}`} aria-label={`${count} 星`}>
      {[0, 1, 2].map((i) => (
        <Icon key={i} name="star" size={size} className={i < count ? 'on' : 'off'} />
      ))}
    </span>
  )
}

export function Bar({ value = 0, tone = '', className = '' }) {
  return (
    <div className={`bar ${className}`} role="presentation">
      <span className={tone} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  )
}

function hashName(name = '') {
  let h = 0
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) % 997
  return h
}

export function Avatar({ name = '学习者', size = 38, className = '' }) {
  const tone = hashName(name) % 5
  return (
    <span
      className={`avatar tone-${tone} ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {name.slice(0, 1)}
    </span>
  )
}

export function Tag({ children, tone = '', className = '' }) {
  return <span className={`tag ${tone} ${className}`}>{children}</span>
}

export function Modal({ open, title, children, onClose }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="关闭">
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

export function Toasts({ toasts, onDismiss }) {
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <button type="button" key={t.id} className={`toast ${t.kind}`} onClick={() => onDismiss(t.id)}>
          <span className="toast-icon">
            <Icon name={t.icon || 'spark'} size={18} />
          </span>
          <span>{t.text}</span>
        </button>
      ))}
    </div>
  )
}

export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.reveal'))
    if (!els.length) return undefined
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

export function useSpeechVoices() {
  const [voices, setVoices] = useState([])
  const mounted = useRef(true)
  useEffect(() => {
    if (!('speechSynthesis' in window)) return undefined
    const load = () => {
      if (!mounted.current) return
      setVoices(window.speechSynthesis.getVoices())
    }
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
    return () => {
      mounted.current = false
      window.speechSynthesis.removeEventListener('voiceschanged', load)
    }
  }, [])
  return voices
}

export function formatRelative(ts) {
  const diff = Date.now() - ts
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} 小时前`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} 天前`
  return formatDate(ts)
}

export function formatDate(ts) {
  if (!ts) return '—'
  const d = new Date(ts)
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

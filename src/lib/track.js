import { useEffect, useState } from 'react'
import { navigate } from './router.js'

export const TRACKS = {
  language: { id: 'language', label: '语言学习', short: '语言', icon: 'globe', home: '/home' },
  politics: { id: 'politics', label: '考研政治', short: '政治', icon: 'flag', home: '/politics' }
}

const TRACK_KEY = 'yl.track.v1'

export function readTrack() {
  try {
    const value = localStorage.getItem(TRACK_KEY)
    return value === 'politics' ? 'politics' : 'language'
  } catch {
    return 'language'
  }
}

function writeTrack(track) {
  try {
    localStorage.setItem(TRACK_KEY, track)
  } catch {
    /* 演示环境可能禁用本地存储 */
  }
}

/**
 * 根据路由判断该页面属于哪个方向。
 * 返回 null 表示「中性页面」（进度、成就、社区、个人中心），沿用当前方向。
 */
export function trackForRoute(segments = []) {
  const page = segments[0] || ''
  if (page === 'politics') return 'politics'
  if (['home', 'courses', 'review', 'lesson'].includes(page)) return 'language'
  return null
}

export function useTrack(segments) {
  const [stored, setStored] = useState(readTrack)
  const required = trackForRoute(segments)

  useEffect(() => {
    if (required && required !== stored) {
      setStored(required)
      writeTrack(required)
    }
  }, [required, stored])

  const switchTrack = (next) => {
    const target = TRACKS[next]
    if (!target) return
    navigate(target.home)
  }

  return [required || stored, switchTrack]
}

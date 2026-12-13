import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { buildSeedPosts } from '../data/community.js'
import { getLessonEntry, LEVEL_LESSON_IDS } from '../data/curriculum.js'
import { defaultProgress, evaluateAchievements, getStats, getStreakAfter, dateKey } from '../lib/progress.js'
import { REVIEW_XP, rateLexiconEntry, seedLessonWords } from '../lib/srs.js'
import { updatePoliticsMistakes } from '../lib/politics.js'

const USERS_KEY = 'yl.users.v3'
const SESSION_KEY = 'yl.session.v8'
const PROGRESS_PREFIX = 'yl.progress.v9.'
const POSTS_KEY = 'yl.posts.v3'
const DEMO_PASS = 'lingua2026'
const DEMO_HASH = '511c71bdb7cf2dba4d22797baa12c3ce766a039e81a822ad31a8f571373c8e55'

const StoreContext = createContext(null)

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* demo storage may be unavailable */
  }
}

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password)
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  let h = 2166136261
  for (const b of bytes) {
    h ^= b
    h = Math.imul(h, 16777619)
  }
  return `fnv${(h >>> 0).toString(16)}`
}

function normalizeProgress(p, username) {
  if (!p || typeof p !== 'object') return defaultProgress(username)
  const base = defaultProgress(username)
  const objectOr = (value, fallback) => (value && typeof value === 'object' && !Array.isArray(value) ? value : fallback)
  return {
    ...base,
    ...p,
    username,
    activity: objectOr(p.activity, {}),
    lessons: objectOr(p.lessons, {}),
    skills: { ...base.skills, ...objectOr(p.skills, {}) },
    prefs: { ...base.prefs, ...objectOr(p.prefs, {}) },
    lexicon: objectOr(p.lexicon, {}),
    reviewLog: objectOr(p.reviewLog, {}),
    politicsLessons: objectOr(p.politicsLessons, {}),
    politicsMistakes: objectOr(p.politicsMistakes, {}),
    politicsCards: objectOr(p.politicsCards, {}),
    politicsPractice: objectOr(p.politicsPractice, base.politicsPractice),
    politicsMistakeFixes: Number.isFinite(p.politicsMistakeFixes) ? p.politicsMistakeFixes : 0,
    achievements: Array.isArray(p.achievements) ? p.achievements : []
  }
}

function makeDemoProgress() {
  const p = defaultProgress('demo')
  p.onboardingDone = true
  p.prefs = { lang: 'ja', level: 'A2', goal: 'interest', dailyGoal: 50 }
  p.streak = 6
  p.lastActive = dateKey()

  const seeds = [
    ['ko-A1-v1', 3, 96, 13],
    ['en-A1-v1', 3, 100, 12],
    ['en-A1-g1', 2, 78, 10],
    ['en-A1-l1', 3, 92, 9],
    ['ja-A1-v1', 3, 100, 8],
    ['ja-A1-g1', 3, 96, 7],
    ['ja-A1-l1', 2, 74, 6],
    ['ja-A1-v2', 3, 100, 5],
    ['ja-A1-g2', 2, 70, 4],
    ['ja-A1-s1', 3, 88, 3],
    ['ja-A2-v1', 3, 94, 2],
    ['ja-A2-g1', 2, 76, 1],
    ['ja-A2-l1', 3, 90, 0]
  ]

  let xp = 0
  seeds.forEach(([id, stars, accuracy, daysAgo]) => {
    const entry = getLessonEntry(id)
    if (!entry) return
    const at = new Date()
    at.setDate(at.getDate() - daysAgo)
    const gained = entry.lesson.xp + stars * 5
    xp += gained
    p.lessons[id] = {
      type: entry.lesson.type,
      stars,
      accuracy,
      xp: gained,
      minutes: entry.lesson.minutes,
      at: at.toISOString()
    }
  })
  p.xp = xp
  p.skills = { vocab: 82, grammar: 71, listening: 63, speaking: 48 }

  const values = [55, 40, 0, 65, 50, 0, 80, 45, 60, 0, 70, 55, 155, 50]
  values.forEach((value, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (values.length - 1 - i))
    p.activity[dateKey(d)] = value
  })

  const vocabEntries = seeds
    .map(([id]) => getLessonEntry(id))
    .filter((entry) => entry && entry.lesson.type === 'vocab')
  const levelPattern = [1, 2, 4, 3, 4, 2]
  let wordIndex = 0
  vocabEntries.forEach((entry) => {
    entry.lesson.payload.words.forEach((word) => {
      const level = levelPattern[wordIndex % levelPattern.length]
      const offsetDays = wordIndex < 8 ? -(1 + (wordIndex % 3)) : (wordIndex % 9) + 1
      p.lexicon[word.id] = {
        wordId: word.id,
        lang: entry.lang.code,
        level,
        dueAt: Date.now() + offsetDays * 86400000,
        lastReview: Date.now() - (wordIndex + 1) * 86400000,
        seen: 2,
        correct: level >= 2 ? 2 : 1
      }
      wordIndex += 1
    })
  })
  p.reviewedTotal = 24
  p.reviewLog = {}
  p.reviewSessions = 6

  const newly = evaluateAchievements(p, getStats(p), 1)
  p.achievements = newly.map((a, i) => ({ id: a.id, at: Date.now() - (i + 1) * 86400000 }))
  return p
}

function ensureSeed() {
  const users = read(USERS_KEY, null)
  if (!Array.isArray(users) || users.length === 0) {
    write(USERS_KEY, [
      {
        username: 'demo',
        displayName: '林夕',
        email: 'demo@lingua.app',
        passHash: DEMO_HASH,
        createdAt: new Date('2026-09-18').getTime()
      }
    ])
  }
  const posts = read(POSTS_KEY, null)
  if (!Array.isArray(posts) || posts.length === 0) {
    write(POSTS_KEY, buildSeedPosts())
  }
  const demoProgress = read(`${PROGRESS_PREFIX}demo`, null)
  if (!demoProgress) {
    write(`${PROGRESS_PREFIX}demo`, makeDemoProgress())
  }
}

export function StoreProvider({ children }) {
  const [accounts, setAccounts] = useState([])
  const [session, setSession] = useState(null)
  const [progress, setProgress] = useState(null)
  const [posts, setPosts] = useState([])
  const [toasts, setToasts] = useState([])
  const [ready, setReady] = useState(false)
  const progressRef = useRef(null)
  const postsRef = useRef([])
  const toastSeq = useRef(0)

  useEffect(() => {
    ensureSeed()
    const users = read(USERS_KEY, [])
    const storedPosts = read(POSTS_KEY, [])
    setAccounts(users)
    setPosts(storedPosts)
    postsRef.current = storedPosts
    const active = read(SESSION_KEY, null)
    if (active && users.some((u) => u.username === active)) {
      const stored = read(`${PROGRESS_PREFIX}${active}`, null)
      const p = normalizeProgress(stored || (active === 'demo' ? makeDemoProgress() : defaultProgress(active)), active)
      setSession(active)
      setProgress(p)
      progressRef.current = p
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (session && progress) write(`${PROGRESS_PREFIX}${session}`, progress)
  }, [session, progress])

  useEffect(() => {
    if (ready) write(POSTS_KEY, posts)
    postsRef.current = posts
  }, [posts, ready])

  const pushToast = useCallback((text, kind = 'info', icon = 'spark') => {
    toastSeq.current += 1
    const id = toastSeq.current
    setToasts((t) => [...t, { id, text, kind, icon }])
    window.setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id))
    }, 4200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])

  const currentUser = accounts.find((u) => u.username === session) || null

  const applyProgress = useCallback((next) => {
    progressRef.current = next
    setProgress(next)
  }, [])

  const grantAchievements = useCallback((next, postCount) => {
    const stats = getStats(next)
    const newly = evaluateAchievements(next, stats, postCount)
    if (!newly.length) return next
    const updated = {
      ...next,
      achievements: [...(next.achievements || []), ...newly.map((a) => ({ id: a.id, at: Date.now() }))]
    }
    applyProgress(updated)
    newly.forEach((a) => pushToast(`成就解锁 · ${a.name}`, 'achievement', a.icon))
    return updated
  }, [applyProgress, pushToast])

  const login = useCallback(async (username, password) => {
    const users = read(USERS_KEY, [])
    const clean = String(username || '').trim().toLowerCase()
    const user = users.find((u) => u.username.toLowerCase() === clean)
    if (!user) throw new Error('没有找到这个账号，可以先注册一个')
    const hash = await hashPassword(password)
    if (hash !== user.passHash) throw new Error('密码不正确，请再试一次')
    const stored = read(`${PROGRESS_PREFIX}${user.username}`, null)
    const p = normalizeProgress(stored || (user.username === 'demo' ? makeDemoProgress() : defaultProgress(user.username)), user.username)
    setAccounts(users)
    setSession(user.username)
    write(SESSION_KEY, user.username)
    applyProgress(p)
    return { needsOnboarding: !p.onboardingDone, username: user.username }
  }, [applyProgress])

  const loginDemo = useCallback(() => login('demo', DEMO_PASS), [login])

  const register = useCallback(async ({ username, password, email }) => {
    const name = String(username || '').trim()
    if (name.length < 2 || name.length > 16) throw new Error('用户名需要 2–16 个字符')
    if (!/^[\w\u4e00-\u9fa5-]+$/.test(name)) throw new Error('用户名只能包含中英文、数字、下划线或短横线')
    if (String(password || '').length < 6) throw new Error('密码至少需要 6 位')
    const users = read(USERS_KEY, [])
    if (users.some((u) => u.username.toLowerCase() === name.toLowerCase())) throw new Error('这个用户名已被使用')
    const passHash = await hashPassword(password)
    const user = {
      username: name,
      displayName: name,
      email: String(email || '').trim(),
      passHash,
      createdAt: Date.now()
    }
    const nextUsers = [...users, user]
    write(USERS_KEY, nextUsers)
    setAccounts(nextUsers)
    const p = defaultProgress(name)
    write(`${PROGRESS_PREFIX}${name}`, p)
    setSession(name)
    write(SESSION_KEY, name)
    applyProgress(p)
    return { needsOnboarding: true }
  }, [applyProgress])

  const logout = useCallback(() => {
    setSession(null)
    setProgress(null)
    progressRef.current = null
    write(SESSION_KEY, null)
  }, [])

  const completeOnboarding = useCallback((prefs) => {
    const p = progressRef.current
    if (!p) return
    const next = {
      ...p,
      onboardingDone: true,
      prefs: { ...p.prefs, ...prefs }
    }
    applyProgress(next)
  }, [applyProgress])

  const updatePrefs = useCallback((patch) => {
    const p = progressRef.current
    if (!p) return
    applyProgress({ ...p, prefs: { ...p.prefs, ...patch } })
  }, [applyProgress])

  const completeLesson = useCallback(({ lessonId, accuracy, stars }) => {
    const p = progressRef.current
    const entry = getLessonEntry(lessonId)
    if (!p || !entry) return null
    const type = entry.lesson.type
    const previous = p.lessons[lessonId]
    const firstTime = !previous
    const finalStars = Math.max(previous?.stars || 0, stars)
    const gained = firstTime ? entry.lesson.xp + finalStars * 5 : 8
    const today = dateKey()
    const newStreak = getStreakAfter(p)
    const accuracyPct = Math.max(0, Math.min(100, Math.round(accuracy)))
    const old = p.skills[type] || 0
    const newSkills = {
      ...p.skills,
      [type]: old === 0 ? accuracyPct : Math.round(old * 0.7 + accuracyPct * 0.3)
    }

    let next = {
      ...p,
      xp: p.xp + gained,
      streak: newStreak,
      lastActive: today,
      activity: { ...p.activity, [today]: (p.activity[today] || 0) + gained },
      skills: newSkills,
      lessons: {
        ...p.lessons,
        [lessonId]: {
          type,
          stars: finalStars,
          accuracy: accuracyPct,
          xp: gained,
          minutes: entry.lesson.minutes,
          at: new Date().toISOString()
        }
      }
    }

    if (type === 'vocab') {
      next.lexicon = seedLessonWords(
        p.lexicon || {},
        entry.lesson.payload.words.map((word) => ({ ...word, lang: entry.lang.code })),
        accuracyPct
      )
    }

    const postCount = (postsRef.current || []).filter((post) => post.author === (currentUser?.displayName || currentUser?.username)).length
    next = grantAchievements(next, postCount) || next
    applyProgress(next)
    if (newStreak > (p.streak || 0) && p.lastActive !== today) {
      pushToast(`连续学习 ${newStreak} 天，节奏很好`, 'streak', 'flame')
    }
    return { gained, firstTime, stars: finalStars, streak: newStreak, skills: newSkills }
  }, [applyProgress, currentUser, grantAchievements, pushToast])

  const rateWord = useCallback((wordId, rating) => {    const p = progressRef.current
    const entry = p?.lexicon?.[wordId]
    if (!p || !entry) return null
    const now = Date.now()
    const rated = rateLexiconEntry(entry, rating, now)
    const today = dateKey()
    const newStreak = getStreakAfter(p)
    let next = {
      ...p,
      xp: (p.xp || 0) + REVIEW_XP,
      streak: newStreak,
      lastActive: today,
      activity: { ...p.activity, [today]: (p.activity?.[today] || 0) + REVIEW_XP },
      lexicon: { ...p.lexicon, [wordId]: rated },
      reviewedTotal: (p.reviewedTotal || 0) + 1,
      reviewLog: { ...p.reviewLog, [today]: (p.reviewLog?.[today] || 0) + 1 },
      lastReviewAt: now
    }

    const postCount = (postsRef.current || []).filter((post) => post.author === (currentUser?.displayName || currentUser?.username)).length
    next = grantAchievements(next, postCount) || next
    applyProgress(next)
    if (newStreak > (p.streak || 0) && p.lastActive !== today) {
      pushToast(`连续学习 ${newStreak} 天，节奏很好`, 'streak', 'flame')
    }
    return { entry: rated, gained: REVIEW_XP, streak: newStreak }
  }, [applyProgress, currentUser, grantAchievements, pushToast])

  const completePoliticsLesson = useCallback(({ lessonId, moduleId, accuracy, stars, minutes, xp, questionResults = [] }) => {
    const p = progressRef.current
    if (!p) return null
    const previous = p.politicsLessons?.[lessonId]
    const firstTime = !previous
    const finalStars = Math.max(previous?.stars || 0, stars)
    const gained = firstTime ? (xp || 80) + finalStars * 5 : 8
    const accuracyPct = Math.max(0, Math.min(100, Math.round(accuracy)))
    const today = dateKey()
    const newStreak = getStreakAfter(p)

    let next = {
      ...p,
      xp: (p.xp || 0) + gained,
      streak: newStreak,
      lastActive: today,
      activity: { ...p.activity, [today]: (p.activity?.[today] || 0) + gained },
      politicsLessons: {
        ...(p.politicsLessons || {}),
        [lessonId]: {
          moduleId,
          stars: finalStars,
          accuracy: accuracyPct,
          xp: gained,
          minutes: minutes || 28,
          at: new Date().toISOString()
        }
      }
    }

    const postCount = (postsRef.current || []).filter((post) => post.author === (currentUser?.displayName || currentUser?.username)).length
    const mistakeUpdate = updatePoliticsMistakes(p.politicsMistakes, questionResults)
    next.politicsMistakes = mistakeUpdate.mistakes
    next.politicsMistakeFixes = (p.politicsMistakeFixes || 0) + mistakeUpdate.fixes
    next = grantAchievements(next, postCount) || next
    applyProgress(next)
    if (newStreak > (p.streak || 0) && p.lastActive !== today) {
      pushToast(`连续学习 ${newStreak} 天，节奏很好`, 'streak', 'flame')
    }
    return { gained, firstTime, stars: finalStars, streak: newStreak }
  }, [applyProgress, currentUser, grantAchievements, pushToast])

  const completePoliticsPractice = useCallback(({ results = [], duration = 0 }) => {
    const p = progressRef.current
    if (!p || !results.length) return null
    const correctCount = results.filter((result) => result.correctFlag).length
    const total = results.length
    const accuracy = Math.round((correctCount / total) * 100)
    const today = dateKey()
    const newStreak = getStreakAfter(p)
    const practice = p.politicsPractice || { attempts: [], best: 0, lastAt: null, dailyXp: {} }
    const dailyXp = practice.dailyXp || {}
    const usedToday = dailyXp[today] || 0
    const gained = Math.max(0, Math.min(correctCount, 20 - usedToday))
    const mistakeUpdate = updatePoliticsMistakes(p.politicsMistakes, results)
    const attempts = [
      { at: Date.now(), correct: correctCount, total, accuracy, duration },
      ...(practice.attempts || [])
    ].slice(0, 20)

    let next = {
      ...p,
      xp: (p.xp || 0) + gained,
      streak: newStreak,
      lastActive: today,
      activity: { ...p.activity, [today]: (p.activity?.[today] || 0) + gained },
      politicsPractice: {
        ...practice,
        attempts,
        best: Math.max(practice.best || 0, accuracy),
        lastAt: Date.now(),
        dailyXp: { ...dailyXp, [today]: usedToday + gained }
      },
      politicsMistakes: mistakeUpdate.mistakes,
      politicsMistakeFixes: (p.politicsMistakeFixes || 0) + mistakeUpdate.fixes
    }

    const postCount = (postsRef.current || []).filter((post) => post.author === (currentUser?.displayName || currentUser?.username)).length
    next = grantAchievements(next, postCount) || next
    applyProgress(next)
    if (newStreak > (p.streak || 0) && p.lastActive !== today) {
      pushToast(`连续学习 ${newStreak} 天，节奏很好`, 'streak', 'flame')
    }
    return { gained, accuracy, correct: correctCount, total }
  }, [applyProgress, currentUser, grantAchievements, pushToast])

  const togglePoliticsCardMastered = useCallback((cardId) => {
    const p = progressRef.current
    if (!p || !cardId) return null
    const cards = { ...(p.politicsCards || {}) }
    const wasMastered = Boolean(cards[cardId])
    if (wasMastered) delete cards[cardId]
    else cards[cardId] = { at: Date.now() }

    let next = { ...p, politicsCards: cards }
    const postCount = (postsRef.current || []).filter((post) => post.author === (currentUser?.displayName || currentUser?.username)).length
    next = grantAchievements(next, postCount) || next
    applyProgress(next)
    return !wasMastered
  }, [applyProgress, currentUser, grantAchievements])

  const importProgress = useCallback((incoming) => {
    const p = progressRef.current
    if (!p) throw new Error('当前没有登录账号')
    if (!incoming || typeof incoming !== 'object' || typeof incoming.lessons !== 'object' || Array.isArray(incoming.lessons)) {
      throw new Error('不是有效的语林学习档案')
    }
    const numberOr = (value, fallback) => (Number.isFinite(Number(value)) ? Number(value) : fallback)
    const objectOr = (value, fallback) => (value && typeof value === 'object' && !Array.isArray(value) ? value : fallback)
    const next = {
      ...p,
      xp: Math.max(0, numberOr(incoming.xp, p.xp)),
      streak: Math.max(0, numberOr(incoming.streak, p.streak)),
      lastActive: typeof incoming.lastActive === 'string' ? incoming.lastActive : p.lastActive,
      activity: objectOr(incoming.activity, p.activity),
      lessons: incoming.lessons,
      skills: { ...p.skills, ...objectOr(incoming.skills, {}) },
      prefs: { ...p.prefs, ...objectOr(incoming.prefs, {}) },
      lexicon: objectOr(incoming.lexicon, p.lexicon || {}),
      reviewedTotal: Math.max(0, numberOr(incoming.reviewedTotal, 0)),
      reviewLog: objectOr(incoming.reviewLog, {}),
      reviewSessions: Math.max(0, numberOr(incoming.reviewSessions, 0)),
      politicsLessons: objectOr(incoming.politicsLessons, p.politicsLessons || {}),
      politicsMistakes: objectOr(incoming.politicsMistakes, p.politicsMistakes || {}),
      politicsCards: objectOr(incoming.politicsCards, p.politicsCards || {}),
      politicsPractice: objectOr(incoming.politicsPractice, p.politicsPractice || {}),
      politicsMistakeFixes: Math.max(0, numberOr(incoming.politicsMistakeFixes, 0)),
      achievements: Array.isArray(incoming.achievements) ? incoming.achievements : p.achievements
    }
    applyProgress(next)
    return true
  }, [applyProgress])

  const resetProgress = useCallback(() => {
    const p = progressRef.current
    if (!p) return
    const fresh = defaultProgress(p.username)
    fresh.onboardingDone = true
    fresh.prefs = p.prefs
    applyProgress(fresh)
  }, [applyProgress])

  const addPost = useCallback(({ content, lang, tag }) => {
    const text = String(content || '').trim()
    if (text.length < 2) return null
    const author = currentUser?.displayName || currentUser?.username || '学习者'
    const post = {
      id: `post-${Date.now()}`,
      author,
      lang: lang || null,
      tag: tag || '分享',
      content: text.slice(0, 500),
      createdAt: Date.now(),
      baseLikes: 0,
      likedBy: [],
      comments: []
    }
    setPosts((prev) => [post, ...prev])
    const p = progressRef.current
    if (p) {
      const count = (postsRef.current || []).filter((x) => x.author === author).length + 1
      const updated = grantAchievements({ ...p }, count)
      applyProgress(updated)
    }
    return post
  }, [applyProgress, currentUser, grantAchievements])

  const toggleLike = useCallback((postId) => {
    const name = currentUser?.username
    if (!name) return
    setPosts((prev) => prev.map((post) => {
      if (post.id !== postId) return post
      const liked = post.likedBy?.includes(name)
      return {
        ...post,
        likedBy: liked ? post.likedBy.filter((n) => n !== name) : [...(post.likedBy || []), name]
      }
    }))
  }, [currentUser])

  const addComment = useCallback((postId, text) => {
    const clean = String(text || '').trim()
    if (!clean) return
    const author = currentUser?.displayName || currentUser?.username || '学习者'
    setPosts((prev) => prev.map((post) => {
      if (post.id !== postId) return post
      return {
        ...post,
        comments: [...(post.comments || []), {
          id: `c-${Date.now()}`,
          author,
          text: clean.slice(0, 200),
          createdAt: Date.now()
        }]
      }
    }))
  }, [currentUser])

  const value = {
    ready,
    user: currentUser,
    session,
    progress,
    posts,
    toasts,
    login,
    loginDemo,
    register,
    logout,
    completeOnboarding,
    updatePrefs,
    completeLesson,
    completePoliticsLesson,
    completePoliticsPractice,
    togglePoliticsCardMastered,
    rateWord,
    importProgress,
    resetProgress,
    addPost,
    toggleLike,
    addComment,
    pushToast,
    dismissToast
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

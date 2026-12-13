import React, { useEffect } from 'react'
import { StoreProvider, useStore } from './lib/store.jsx'
import { navigate, useRoute } from './lib/router.js'
import { TRACKS, useTrack } from './lib/track.js'
import { BrandMark } from './components/Icon.jsx'
import { Toasts } from './components/ui.jsx'
import AppShell from './components/Shell.jsx'
import Landing from './pages/Landing.jsx'
import Auth from './pages/Auth.jsx'
import Onboarding from './pages/Onboarding.jsx'
import Home from './pages/Home.jsx'
import Courses from './pages/Courses.jsx'
import Lesson from './pages/Lesson.jsx'
import Progress from './pages/Progress.jsx'
import Community from './pages/Community.jsx'
import Achievements from './pages/Achievements.jsx'
import Profile from './pages/Profile.jsx'
import Review from './pages/Review.jsx'
import Politics from './pages/Politics.jsx'
import PoliticsLesson from './pages/PoliticsLesson.jsx'
import PoliticsPractice from './pages/PoliticsPractice.jsx'
import PoliticsMistakes from './pages/PoliticsMistakes.jsx'
import PoliticsHandbook from './pages/PoliticsHandbook.jsx'

const APP_PAGES = ['home', 'courses', 'review', 'politics', 'progress', 'community', 'achievements', 'profile']

function Splash() {
  return (
    <div className="splash">
      <BrandMark size={40} />
      <p>语林 <em>LINGUA</em></p>
      <span className="splash-line" />
    </div>
  )
}

function RoutedApp() {
  const { ready, session, progress, toasts, dismissToast } = useStore()
  const route = useRoute()
  const page = route.segments[0] || ''
  const isAppPage = APP_PAGES.includes(page) || page === 'lesson'
  const [track, switchTrack] = useTrack(route.segments)
  const toolId = page === 'politics' && ['practice', 'mistakes', 'handbook'].includes(route.segments[1])
    ? `politics-${route.segments[1]}`
    : null
  const activeId = toolId || page

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [route.segments.join('/')])

  useEffect(() => {
    if (!ready) return
    const known = APP_PAGES.includes(page) || ['lesson', '', 'auth', 'onboarding'].includes(page)
    if (!known) {
      navigate(session ? TRACKS[track].home : '/')
      return
    }
    if (!session) {
      if (isAppPage || page === 'onboarding') navigate('/auth')
      return
    }
    if (!progress) return
    if (!progress.onboardingDone) {
      if (page !== 'onboarding' && page !== '' && page !== 'auth') navigate('/onboarding')
      return
    }
    if (page === 'onboarding' || page === 'auth') navigate(TRACKS[track].home)
  }, [ready, session, progress, isAppPage, page, track])

  if (!ready) return <Splash />

  if (page === '' ) return (
    <>
      <Landing />
      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </>
  )

  if (page === 'auth') {
    if (session) return null
    return (
      <>
        <Auth />
        <Toasts toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  if (page === 'onboarding') {
    if (!session) return null
    if (progress?.onboardingDone) return null
    return (
      <>
        <Onboarding />
        <Toasts toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  if (!APP_PAGES.includes(page) && page !== 'lesson') {
    return null
  }

  if (!session || !progress) return null
  if (!progress.onboardingDone) return null

  if (page === 'lesson') {
    if (!route.segments[1]) return null
    return (
      <>
        <Lesson key={route.segments[1]} lessonId={route.segments[1]} />
        <Toasts toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  if (page === 'politics' && ['practice', 'mistakes', 'handbook'].includes(route.segments[1])) {
    const toolPages = {
      practice: <PoliticsPractice scope={route.query.get('scope') || ''} />,
      mistakes: <PoliticsMistakes />,
      handbook: <PoliticsHandbook />
    }
    return (
      <>
        <AppShell active={activeId} track={track} onSwitchTrack={switchTrack}>
          {toolPages[route.segments[1]]}
        </AppShell>
        <Toasts toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  if (page === 'politics' && route.segments[1]) {
    return (
      <>
        <PoliticsLesson key={route.segments[1]} moduleId={route.segments[1]} />
        <Toasts toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  const pages = {
    home: <Home />,
    courses: <Courses />,
    review: <Review />,
    politics: <Politics />,
    progress: <Progress track={track} />,
    community: <Community />,
    achievements: <Achievements track={track} />,
    profile: <Profile />
  }

  return (
    <>
      <AppShell active={page} track={track} onSwitchTrack={switchTrack}>{pages[page]}</AppShell>
      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <RoutedApp />
    </StoreProvider>
  )
}

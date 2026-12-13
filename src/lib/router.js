import { useEffect, useState } from 'react'

export function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '')
  const [pathPart, queryPart] = raw.split('?')
  return {
    segments: pathPart.split('/').filter(Boolean),
    query: new URLSearchParams(queryPart || '')
  }
}

export function navigate(to) {
  const target = to.startsWith('/') ? to : `/${to}`
  if (window.location.hash === `#${target}`) return
  window.location.hash = target
}

export function useRoute() {
  const [route, setRoute] = useState(parseHash)
  useEffect(() => {
    const onChange = () => setRoute(parseHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

import React from 'react'

const paths = {
  home: (
    <>
      <path d="M3.5 10.6 12 3.5l8.5 7.1V20a1 1 0 0 1-1 1h-5v-6.5h-5V21h-5a1 1 0 0 1-1-1z" />
    </>
  ),
  book: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V11" />
      <path d="M10 20V4" />
      <path d="M16 20v-6" />
      <path d="M22 20H2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M2.8 20c.6-3.6 3.1-5.4 6.2-5.4s5.6 1.8 6.2 5.4" />
      <path d="M16 5.2a3 3 0 0 1 0 5.8" />
      <path d="M18.2 14.9c2 .6 3.3 2.1 3.7 4.6" />
    </>
  ),
  community: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19.5c.6-3.4 2.9-5 6-5s5.4 1.6 6 5" />
      <path d="M15.5 5.5a2.8 2.8 0 0 1 0 5.4" />
      <path d="M17.7 14.6c2.1.5 3.5 2 3.9 4.5" />
      <path d="M7 11.8c.3.9 1 1.7 2 2.2" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M8.6 13.4 7 21l5-2.6L17 21l-1.6-7.6" />
      <path d="m12 6.6.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20.5c.8-4.2 3.8-6.2 7.5-6.2s6.7 2 7.5 6.2" />
    </>
  ),
  flame: (
    <>
      <path d="M12 22c4 0 6.5-2.7 6.5-6.3 0-3.4-2.3-5.5-3.6-7.7-.7-1.2-1.1-2.4-1.2-4-2.4 1.4-3.4 3.6-3.4 5.7-1.2-.6-2-1.6-2.4-2.8-1.2 1.6-2.4 3.7-2.4 6.3C5.5 18.8 8 22 12 22z" />
    </>
  ),
  star: (
    <path
      d="m12 2.8 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.3l6.1-.9z"
      fill="currentColor"
      stroke="none"
    />
  ),
  play: <path d="M8 5.2v13.6L19 12z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <path d="M9 5v14" strokeWidth="3" />
      <path d="M15 5v14" strokeWidth="3" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="2" />
      <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" />
    </>
  ),
  check: <path d="m4.5 12.5 5 5 10-11" />,
  'arrow-right': (
    <>
      <path d="M3.5 12h17" />
      <path d="m14.5 6 6 6-6 6" />
    </>
  ),
  'arrow-left': (
    <>
      <path d="M20.5 12h-17" />
      <path d="m9.5 6-6 6 6 6" />
    </>
  ),
  'arrow-up-right': (
    <>
      <path d="M6 18 18 6" />
      <path d="M8.5 6H18v9.5" />
    </>
  ),
  chevron: <path d="m6 9 6 6 6-6" />,
  mic: (
    <>
      <rect x="9" y="2.8" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
      <path d="M12 18v3.2" />
      <path d="M8.5 21.2h7" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <rect x="2.8" y="12.5" width="4.4" height="7.2" rx="2.2" />
      <rect x="16.8" y="12.5" width="4.4" height="7.2" rx="2.2" />
    </>
  ),
  cards: (
    <>
      <rect x="7" y="4" width="13" height="16" rx="2" />
      <path d="M4 7v13a1 1 0 0 0 1 1h11" />
      <path d="M10.5 9h6M10.5 12.5h6M10.5 16h3.5" />
    </>
  ),
  grammar: (
    <>
      <path d="M3.5 6.5h8M7.5 6.5V4.8M9.8 13.5H3.8l3-6.2 3 6.2z" />
      <path d="M13.5 19.5 17 9l3.5 10.5" />
      <path d="M14.7 15.8h4.6" />
    </>
  ),
  x: (
    <>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  plus: (
    <>
      <path d="M12 4v16" />
      <path d="M4 12h16" />
    </>
  ),
  heart: (
    <path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 6.2a4.6 4.6 0 0 1 8.5 3.2c0 6.2-8.5 11.1-8.5 11.1z" />
  ),
  comment: (
    <>
      <path d="M20.5 12a8 8 0 0 1-8.5 8 9 9 0 0 1-4-.9L3.5 20.5l1.4-4.5a8 8 0 1 1 15.6-4z" />
    </>
  ),
  settings: (
    <>
      <path d="M4 6.5h6M14 6.5h6M4 12h10M18 12h2M4 17.5h2M10 17.5h10" />
      <circle cx="12" cy="6.5" r="2" />
      <circle cx="16" cy="12" r="2" />
      <circle cx="8" cy="17.5" r="2" />
    </>
  ),
  logout: (
    <>
      <path d="M14 4.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 19.5h8" />
      <path d="M16 16.5 20.5 12 16 7.5" />
      <path d="M9.5 12h11" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  spark: (
    <path d="M12 2.8c.7 4.8 2.4 6.5 7.2 7.2-4.8.7-6.5 2.4-7.2 7.2-.7-4.8-2.4-6.5-7.2-7.2 4.8-.7 6.5-2.4 7.2-7.2zM18.6 15.3c.3 2.1 1 2.8 3.1 3.1-2.1.3-2.8 1-3.1 3.1-.3-2.1-1-2.8-3.1-3.1 2.1-.3 2.8-1 3.1-3.1z" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.7 2.4 4 5.5 4 9s-1.3 6.6-4 9c-2.7-2.4-4-5.5-4-9s1.3-6.6 4-9z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.4l3.4 2" />
    </>
  ),
  volume: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4.4 4.4 0 0 1 0 6" />
      <path d="M18 6.5a8 8 0 0 1 0 11" />
    </>
  ),
  stop: <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none" />,
  refresh: (
    <>
      <path d="M20 10a8 8 0 1 0 .2 4" />
      <path d="M20 4v6h-6" />
    </>
  ),
  send: (
    <>
      <path d="m21 3-9.2 18-2.2-7.4L2 11.2z" />
      <path d="M21 3 9.6 13.4" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
      <path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11" />
      <path d="M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11" />
      <path d="M12 13v4" />
      <path d="M8 21h8" />
      <path d="M9 17h6v4H9z" />
    </>
  ),
  sprout: (
    <>
      <path d="M12 21v-8" />
      <path d="M12 13c0-4 2.8-6.5 7.5-7-.3 4.8-3 7-7.5 7z" />
      <path d="M12 16c-3.6 0-5.8-2.2-6-6 3.8 0 6 2.2 6 6z" />
      <path d="M7 21h10" />
    </>
  ),
  pencil: (
    <>
      <path d="M4 20h4L20 8l-4-4L4 16z" />
      <path d="m14.5 5.5 4 4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
      <path d="M8 14h3M8 17.5h6" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 20h16" />
    </>
  ),
  upload: (
    <>
      <path d="M12 21V9" />
      <path d="m7 14 5-5 5 5" />
      <path d="M4 4h16" />
    </>
  ),
  flag: (
    <>
      <path d="M5 21V3.8" />
      <path d="M5 4.2c4.5-2.3 8.5 2.3 14 0v9c-5.5 2.3-9.5-2.3-14 0" />
    </>
  )
}

export function Icon({ name, size = 18, strokeWidth = 1.6, className = '' }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.spark}
    </svg>
  )
}

export function BrandMark({ size = 30 }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path d="M9 22V10m7 12V10m7 12V10" stroke="var(--paper)" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="16" cy="26" r="1.5" fill="var(--accent)" />
    </svg>
  )
}

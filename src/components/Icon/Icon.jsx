function Icon({ name, size = 22, className, strokeWidth = 1.8 }) {
  const icons = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v12h14V9M9 21v-7h6v7" />
      </>
    ),
    film: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4" />
      </>
    ),
    trending: (
      <>
        <path d="m3 17 6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </>
    ),
    group: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6" />
        <path d="M17 15h6M20 12v6" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),
    settings: (
      <>
        <path d="M10.3 2h3.4l.5 2.1a7.9 7.9 0 0 1 1.7.7l1.9-1.1l2.4 2.4l-1.1 1.9c.3.5.5 1.1.7 1.7L22 10.3v3.4l-2.1.5a7.9 7.9 0 0 1-.7 1.7l1.1 1.9l-2.4 2.4l-1.9-1.1a7.9 7.9 0 0 1-1.7.7L13.7 22h-3.4l-.5-2.1a7.9 7.9 0 0 1-1.7-.7l-1.9 1.1l-2.4-2.4l1.1-1.9a7.9 7.9 0 0 1-.7-1.7L2 13.7v-3.4l2.1-.5a7.9 7.9 0 0 1 .7-1.7L3.7 6.2l2.4-2.4l1.9 1.1a7.9 7.9 0 0 1 1.7-.7z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
      </>
    ),
    // Hakukentän suurennuslasikuvake.
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </>
    )
  }

  return (
    <svg
      className={className}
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
      {icons[name]}
    </svg>
  )
}

export default Icon
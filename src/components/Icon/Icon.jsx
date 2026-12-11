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
        <circle cx="8" cy="7" r="3.5" />
        <circle cx="18" cy="8" r="3" />
        <path d="M2 21v-2a6 6 0 0 1 12 0v2M17 14a5 5 0 0 1 6 5v2" />
      </>
    ),
    list: (
      <>
        <path d="M8 6h13M8 12h13M8 18h13" />
        <path d="M3 6h.01M3 12h.01M3 18h.01" />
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
    ),
    logo: (
      <>
        {/* Filminauhan yläreuna ja rei'itys */}
        <path
          d="M98.6 21.5H226.5V34.5H112.1
             A59 59 0 0 0 98.6 21.5Z
             M119 24h8v8h-8Z
             M136 24h8v8h-8Z
             M153 24h8v8h-8Z
             M174 24h8v8h-8Z
             M191 24h8v8h-8Z
             M208 24h8v8h-8Z"
          fill="#ffffff"
          fillRule="evenodd"
        />

        {/* Filminauhan alareuna ja rei'itys */}
        <path
          d="M112.1 105.5H226.5V118.5H98.6
             A59 59 0 0 0 112.1 105.5Z
             M119 108h8v8h-8Z
             M136 108h8v8h-8Z
             M153 108h8v8h-8Z
             M174 108h8v8h-8Z
             M191 108h8v8h-8Z
             M208 108h8v8h-8Z"
          fill="#ffffff"
          fillRule="evenodd"
        />

        {/* Filminauhan pääty ja filmiruutujen väliviiva */}
        <path d="M213.5 34.5H226.5V105.5H213.5Z" fill="#ffffff" />
        <path d="M146.5 34.5H151.5V105.5H146.5Z" fill="#ffffff" />

        {/* Projektorin linssi */}
        <g fill="#ffffff" transform="translate(65 70)">
          <path d="M3 -49A49 49 0 0 1 43 -23L-10 -23Z" />
          <path d="M3 -49A49 49 0 0 1 43 -23L-10 -23Z" transform="rotate(60)" />
          <path d="M3 -49A49 49 0 0 1 43 -23L-10 -23Z" transform="rotate(120)" />
          <path d="M3 -49A49 49 0 0 1 43 -23L-10 -23Z" transform="rotate(180)" />
          <path d="M3 -49A49 49 0 0 1 43 -23L-10 -23Z" transform="rotate(240)" />
          <path d="M3 -49A49 49 0 0 1 43 -23L-10 -23Z" transform="rotate(300)" />
        </g>

        {/* Projektori-nimi */}
        <text
          x="243"
          y="82"
          fontFamily="Helvetica Neue, Segoe UI, sans-serif"
          fontSize="36"
          fontWeight="300"
          letterSpacing="4"
          fill="#ffffff"
        >
          Projektori
        </text>
      </>
    )
  }

  return (
    <svg
      className={className}
      width={size}
      height={name === "logo" ? size * 140 / 480 : size}
      viewBox={name === "logo" ? "0 0 480 140" : "0 0 24 24"}
      fill="none"
      stroke={name === "logo" ? "none" : "currentColor"}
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
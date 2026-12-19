/** A static movement diagram for the demonstration week, with no external assets. */
export function Diagram() {
  return (
    <svg className="platform-diagram" viewBox="0 0 460 250" fill="none" focusable="false">
      <defs>
        <pattern id="tiles" width="72" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 0L72 36M0 36L72 0" stroke="#769af5" opacity=".25" strokeWidth=".8" />
          <circle cx="36" cy="18" r="1.15" fill="#85a6fc" opacity=".55" />
        </pattern>
        <linearGradient id="fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".3" stopColor="white" />
        </linearGradient>
        <mask id="edge">
          <path fill="url(#fade)" d="M-20 -100H600V400H-20z" />
        </mask>
        <linearGradient id="cap" x2="1" y2="1">
          <stop stopColor="#8fc4ff" />
          <stop offset="1" stopColor="#4271ff" />
        </linearGradient>
        <linearGradient id="front" x2="1" y2=".7">
          <stop stopColor="#4d83ff" />
          <stop offset="1" stopColor="#2956ed" />
        </linearGradient>
        <linearGradient id="side" x2="0" y2="1">
          <stop stopColor="#2853dc" />
          <stop offset="1" stopColor="#132e91" />
        </linearGradient>
        <g id="slab" strokeLinejoin="round">
          <path d="M-69 0L0-35 69 0V32L0 67-69 32Z" fill="url(#side)" stroke="#5988ff" />
          <path d="M-69 0L0 35V67L-69 32Z" fill="url(#front)" stroke="#759dff" />
          <path d="M-69 0L0-35 69 0 0 35Z" fill="url(#cap)" stroke="#c1ddff" strokeWidth="1.4" />
          <path d="M-56 0L0-28 56 0 0 28Z" stroke="#d5e6ff" opacity=".45" />
          <path d="M-69 24L0 59 69 24" stroke="#102fa5" opacity=".6" />
          <path d="M-69 25L0 60 69 25" stroke="#aac7ff" opacity=".4" />
          <path d="M-57 15l14 7m-14-2 14 7" stroke="#c0dbff" strokeWidth="2" />
        </g>
      </defs>
      <path d="M0 -150H800V400H0Z" fill="url(#tiles)" mask="url(#edge)" />
      <g stroke="#7ba8fc" strokeDasharray="4 5" opacity=".75">
        <path d="M51 154v45l69 35 69-35v-45m-69 67v13M175 87v71l69 35 69-35V87m-69 66v40M303 118v54l69 35 69-35v-54" />
      </g>
      <path
        d="M51 199l69-35 69 35-69 35Z M175 158l69-35 69 35-69 35Z M303 172l69-35 69 35-69 35Z"
        fill="#102684"
        opacity=".24"
      />
      <use href="#slab" x="120" y="154" />
      <use href="#slab" x="372" y="118" />
      <use href="#slab" x="244" y="87" />
      <g stroke="#c4e7ff" strokeWidth="2">
        <path d="M120 154 Q132 36 244 87 Q334 4 372 118" strokeDasharray="5 6" />
        <circle cx="120" cy="154" r="5" fill="#fff" />
        <circle cx="244" cy="87" r="5" fill="#fff" />
        <circle cx="372" cy="118" r="5" fill="#fff" />
        <path d="M155 77l10-6-1 12m169-22 10 7-11 4" fill="#c4e7ff" strokeLinejoin="round" />
      </g>
    </svg>
  )
}

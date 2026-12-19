// An isometric practice course drawn on a 2:1 grid.
function Island({ x, y, size, depth }: { x: number; y: number; size: number; depth: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path fill="#203eae" d={`M-60 0v${depth}l60 30v-${depth}z`} />
      <path fill="#142873" d={`M60 0v${depth}l-60 30v-${depth}z`} />
      <path fill="#4376fe" d="M-60 0v9l60 30v-9z" />
      <path fill="#2952d4" d="M60 0v9l-60 30v-9z" />
      <path fill="url(#tile)" stroke="#9ac8ff" d="M-60 0 0-30 60 0 0 30Z" />
      {[-2, -1, 0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${10 * i - 30} ${-5 * i - 15}l60 30M${30 - 10 * i} ${-5 * i - 15}l-60 30`}
          stroke="#c9e4ff"
          opacity=".3"
        />
      ))}
    </g>
  )
}
export function CourseArt() {
  return (
    <svg viewBox="0 0 440 240" focusable="false">
      <defs>
        <linearGradient id="tile" x2="1" y2=".4">
          <stop stopColor="#416dff" />
          <stop offset="1" stopColor="#83c6ff" />
        </linearGradient>
        <pattern id="mesh" width="52" height="26" patternUnits="userSpaceOnUse">
          <path d="M0 13 26 0 52 13 26 26Z" fill="none" stroke="#6a97ff" opacity=".26" />
        </pattern>
        <radialGradient id="glow">
          <stop stopColor="#426dff" stopOpacity=".36" />
          <stop offset="1" stopColor="#426dff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="237" cy="132" rx="205" ry="117" fill="url(#glow)" />
      <path fill="url(#mesh)" d="m5 139 270-132 165 80v91l-127 62H184Z" />
      <Island x={306} y={91} size={1.27} depth={64} />
      <Island x={208} y={119} size={0.57} depth={30} />
      <Island x={249} y={163} size={0.52} depth={30} />
      <Island x={139} y={176} size={1.06} depth={34} />
      <path
        d="m139 176 81-40q24-12 9-17l-12-5q-14-5 0-12l62-27"
        fill="none"
        stroke="#d6ecff"
        strokeDasharray="5 6"
        style={{ strokeWidth: 2.6 }}
      />
      <ellipse cx="306" cy="91" rx="17" ry="8" fill="#183b9a" />
      <path d="M306 91V21" stroke="#f2f2f2" style={{ strokeWidth: 4 }} />
      <path fill="#f5b942" d="M308 23q12-9 29-2t24 0v29q-10 7-25 0t-28 2Z" />
      <g fill="#ffdb84">
        {[
          [128, 127],
          [180, 97],
          [377, 137],
        ].map(([x, y]) => (
          <path
            key={x}
            transform={`translate(${x} ${y})`}
            d="M0-10 3-3 9 0 3 3 0 10-3 3-9 0-3-3Z"
          />
        ))}
      </g>
    </svg>
  )
}

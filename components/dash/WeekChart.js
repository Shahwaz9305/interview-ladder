// Last 7 days: animated bars plus a line through the bar tops. Pure SVG.
export default function WeekChart({ week }) {
  const W = 336, H = 160, padX = 6, top = 24, bottom = 26
  const ch = H - top - bottom
  const max = Math.max(1, ...week.map((w) => w.n))
  const bw = 30
  const gap = (W - padX * 2 - bw * week.length) / (week.length - 1)

  const cols = week.map((w, i) => {
    const h = Math.max(w.n ? 5 : 2, (w.n / max) * ch)
    const x = padX + i * (bw + gap)
    return { ...w, i, x, h, y: top + ch - h, cx: x + bw / 2 }
  })
  const pts = cols.map((c) => [c.cx, c.y])
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  let len = 0
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
  const total = week.reduce((a, w) => a + w.n, 0)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${total} items in the last 7 days`}>
      <defs>
        <linearGradient id="wk-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <line x1={padX} x2={W - padX} y1={top + ch} y2={top + ch} stroke="var(--line)" />
      {cols.map((c) => (
        <g key={c.key}>
          <rect
            x={c.x} y={c.y} width={bw} height={c.h} rx="6"
            fill="url(#wk-grad)" opacity={c.n ? 1 : 0.25}
            className="dash-bar" style={{ '--i': c.i }}
          >
            <title>{`${c.label}: ${c.n}`}</title>
          </rect>
          <text x={c.cx} y={c.y - 6} textAnchor="middle" fontSize="11" fill="var(--muted)" className="dash-fade" style={{ '--i': c.i + 6 }}>
            {c.n || ''}
          </text>
          <text x={c.cx} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--muted)">{c.label}</text>
        </g>
      ))}
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="dash-line" style={{ '--len': len }} />
      {cols.map((c) => (
        <circle key={c.key} cx={c.cx} cy={c.y} r="3.5" fill="var(--background)" stroke="var(--accent)" strokeWidth="2" className="dash-fade" style={{ '--i': c.i + 8 }} />
      ))}
    </svg>
  )
}
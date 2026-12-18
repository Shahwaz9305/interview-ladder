// Animated progress ring. Works in server and client components (pure SVG + CSS).
export default function Ring({ value, size = 96, stroke = 10, label = '', color = 'var(--accent)', children }) {
  const v = Math.min(100, Math.max(0, Number(value) || 0))
  const r = (size - stroke) / 2
  const c = size / 2
  const circ = 2 * Math.PI * r
  const off = circ * (1 - v / 100)
  return (
    <div className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label} ${v}%`.trim()}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          className="dash-ring" style={{ '--circ': circ, '--off': off }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}
// Last 28 days of activity, one square per day. Pure CSS grid.
export default function Heatmap({ days }) {
  const max = Math.max(1, ...days.map((d) => d.n))
  return (
    <div className="grid grid-cols-7 gap-1.5" role="img" aria-label="Activity over the last 28 days">
      {days.map((d, i) => (
        <div
          key={d.key}
          title={`${d.key}: ${d.n}`}
          className="dash-pop aspect-square rounded-md"
          style={{
            '--i': i,
            background: d.n ? 'var(--accent)' : 'var(--line)',
            opacity: d.n ? 0.3 + 0.7 * (d.n / max) : 0.45,
          }}
        />
      ))}
    </div>
  )
}
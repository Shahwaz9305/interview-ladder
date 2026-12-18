// Ladder mark: rounded square, two rails, three rungs that "climb" on load and on hover.
export default function Logo({ className = '' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b8cff" />
          <stop offset="1" stopColor="#a06bff" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#logo-g)" />
      <g stroke="#fff" strokeLinecap="round" fill="none">
        <path d="M11 6v20M21 6v20" strokeWidth="2.6" />
        {[22, 16, 10].map((y, i) => (
          <path key={y} d={`M11 ${y}H21`} strokeWidth="2.4" className="logo-rung" style={{ '--i': i }} />
        ))}
      </g>
    </svg>
  )
}
'use client'

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white"
    >
      Print / Save as PDF
    </button>
  )
}
'use client'
import { useEffect, useState } from 'react'

export default function CountUp({ value, suffix = '', duration = 900 }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t0 = performance.now()
    let raf
    const tick = (t) => {
      const p = reduce ? 1 : Math.min(1, (t - t0) / duration)
      setN(Math.round(value * (1 - Math.pow(1 - p, 3)))) // ease-out
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return (
    <>
      <span aria-hidden="true">{n}{suffix}</span>
      <span className="sr-only">{value}{suffix}</span>
    </>
  )
}
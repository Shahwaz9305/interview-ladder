'use client'
import { useEffect } from 'react'

export default function RegisterSW() {
  useEffect(() => {
    // production only: a service worker would get in the way of hot reload in dev
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  }, [])
  return null
}
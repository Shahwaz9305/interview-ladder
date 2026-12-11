'use client'
import { useFormStatus } from 'react-dom'

export default function GenerateButton({ children, disabled }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
    >
      {pending ? 'Generating… up to 30 seconds' : children}
    </button>
  )
}
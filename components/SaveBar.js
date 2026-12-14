'use client'
import { useState } from 'react'
import { useSaved, toggleSaved, saveNote } from '@/hooks/useSaved'

const btn =
  'rounded-full border border-[color:var(--line)] px-3 py-1 text-xs transition hover:border-[color:var(--accent)]'

export default function SaveBar({ id }) {
  const saved = useSaved()
  const isSaved = id in saved
  const note = saved[id] || ''
  const [open, setOpen] = useState(false)
  const showNote = open || note

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={isSaved}
          onClick={() => toggleSaved(id)}
          className={`${btn} ${isSaved ? 'border-[color:var(--accent)] text-[color:var(--accent)]' : 'text-[color:var(--muted)]'}`}
        >
          {isSaved ? '★ Saved' : '☆ Save'}
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`${btn} text-[color:var(--muted)]`}
        >
          {note ? 'Edit note' : 'Add note'}
        </button>
      </div>

      {showNote && (
        <textarea
          key={note}
          defaultValue={note}
          maxLength={1000}
          rows={3}
          placeholder="Your private note (saved when you click outside)"
          onBlur={(e) => {
            const v = e.target.value.trim()
            if (v !== note) saveNote(id, v)
          }}
          className="w-full rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm"
        />
      )}
    </div>
  )
}
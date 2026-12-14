'use client'
import { useRouter } from 'next/navigation'
import { unsave } from '@/hooks/useSaved'

export default function RemoveSaved({ id }) {
  const router = useRouter()
  return (
    <button
      type="button"
      onClick={async () => {
        await unsave(id)
        router.refresh()
      }}
      className="text-rose-400 hover:underline"
    >
      Remove
    </button>
  )
}
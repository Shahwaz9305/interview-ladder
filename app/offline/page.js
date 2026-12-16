export const metadata = { title: 'Offline', robots: { index: false } }

export default function OfflinePage() {
  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="mb-2 text-2xl font-bold gradient-text">You&apos;re offline</h1>
      <p className="text-[color:var(--muted)]">
        This page wasn&apos;t saved on your device yet. Pages you opened earlier still work.
        Reconnect and refresh to load this one.
      </p>
    </main>
  )
}
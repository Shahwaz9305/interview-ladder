import Playground from '@/components/Playground'

export const metadata = {
  title: 'JavaScript playground',
  description: 'Predict the output of a snippet, then run it in your browser to check.',
}

export default async function PlaygroundPage({ searchParams }) {
  const sp = await searchParams
  const code = typeof sp.code === 'string' ? sp.code.slice(0, 4000) : ''

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-1 text-3xl font-bold gradient-text">JavaScript playground</h1>
      <p className="mb-5 text-sm text-[color:var(--muted)]">
        Write a prediction first, then run the code. It runs in your browser only, in an isolated sandbox
        with no network access and a 5-second limit. There is no page or DOM access (<code>document</code> and{' '}
        <code>window</code> are not available).
      </p>
      <Playground key={code} initialCode={code} />
    </main>
  )
}
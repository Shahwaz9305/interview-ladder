'use client'
import { useEffect, useRef, useState } from 'react'

const LIMIT_MS = 5000 // hard stop, in case of an infinite loop
const QUIET_MS = 800 // after the code has finished, wait this long for timers
const MAX_LINES = 200

// Runs inside the worker. No backticks or template placeholders in here on purpose.
const WORKER = `
const post = (kind, text) => self.postMessage({ kind, text })

function fmt(v) {
  if (typeof v === 'string') return v
  if (typeof v === 'undefined') return 'undefined'
  if (typeof v === 'function') return '[Function' + (v.name ? ': ' + v.name : '') + ']'
  if (typeof v === 'symbol') return v.toString()
  if (typeof v === 'bigint') return v.toString() + 'n'
  if (v instanceof Error) return v.name + ': ' + v.message
  if (v && typeof v === 'object') {
    try {
      const seen = new WeakSet()
      return JSON.stringify(v, (k, x) => {
        if (typeof x === 'function') return '[Function]'
        if (typeof x === 'bigint') return x.toString() + 'n'
        if (typeof x === 'undefined') return 'undefined'
        if (x instanceof Set) return Array.from(x)
        if (x instanceof Map) return Object.fromEntries(x)
        if (x && typeof x === 'object') {
          if (seen.has(x)) return '[Circular]'
          seen.add(x)
        }
        return x
      })
    } catch (e) {
      return String(v)
    }
  }
  return String(v)
}

for (const kind of ['log', 'info', 'debug', 'warn', 'error']) {
  console[kind] = (...args) =>
    post(kind === 'warn' || kind === 'error' ? kind : 'log', args.map(fmt).join(' '))
}

self.addEventListener('unhandledrejection', (e) => post('error', 'Unhandled promise rejection: ' + fmt(e.reason)))

self.onmessage = async (e) => {
  try {
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
    await new AsyncFunction(e.data)()
  } catch (err) {
    post('error', 'Uncaught ' + fmt(err))
  }
  self.postMessage({ kind: 'done' })
}
`

const PRESETS = {
  'Event loop order (1 4 3 2)': `console.log('1')
setTimeout(() => console.log('2'), 0)
Promise.resolve().then(() => console.log('3'))
console.log('4')`,

  'Promises, microtasks and timers': `Promise.resolve().then(() => console.log('A'))
queueMicrotask(() => console.log('B'))
setTimeout(() => console.log('C'), 0)
;(async () => {
  console.log('D')
  await null
  console.log('E')
})()
console.log('F')`,

  'var vs let in a loop': `for (var i = 0; i < 3; i++) setTimeout(() => console.log('var', i), 0)
for (let j = 0; j < 3; j++) setTimeout(() => console.log('let', j), 0)`,

  'Hoisting and the temporal dead zone': `console.log(typeof a)
var a = 1

try {
  console.log(b)
} catch (e) {
  console.log(e.name)
}
let b = 2

console.log(hello())
function hello() {
  return 'hoisted'
}`,

  'Closures': `function makeCounter() {
  let count = 0
  return () => ++count
}
const a = makeCounter()
const b = makeCounter()
console.log(a(), a(), b())`,

  'Type coercion': `console.log(1 + '2', '3' - 1, [] + {}, [] == false, null == 0, NaN === NaN)`,

  'Array methods and sort': `const nums = [1, 2, 3, 4]
console.log(nums.map((n) => n * 2))
console.log(nums.filter((n) => n % 2 === 0))
console.log(nums.reduce((sum, n) => sum + n, 0))
console.log([10, 9, 1].sort())`,
}

const norm = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean).join('\n')

export default function Playground() {
  const [code, setCode] = useState(PRESETS['Event loop order (1 4 3 2)'])
  const [preset, setPreset] = useState('Event loop order (1 4 3 2)')
  const [prediction, setPrediction] = useState('')
  const [lines, setLines] = useState([])
  const [status, setStatus] = useState('idle') // idle | running | finished | stopped
  const workerRef = useRef(null)
  const urlRef = useRef(null)
  const timerRef = useRef(null)

  function stop() {
    clearInterval(timerRef.current)
    workerRef.current?.terminate()
    workerRef.current = null
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
      urlRef.current = null
    }
  }

  // stop the worker if you leave the page
  useEffect(() => stop, [])

  function run() {
    stop()
    setLines([])
    setStatus('running')

    const url = URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }))
    const worker = new Worker(url)
    workerRef.current = worker
    urlRef.current = url

    const started = Date.now()
    let last = started
    let done = false

    worker.onmessage = (e) => {
      last = Date.now()
      if (e.data.kind === 'done') {
        done = true
        return
      }
      setLines((l) => (l.length >= MAX_LINES ? l : [...l, e.data]))
    }
    worker.onerror = (e) => {
      setLines((l) => [...l, { kind: 'error', text: e.message || 'The code could not run.' }])
    }

    timerRef.current = setInterval(() => {
      const now = Date.now()
      if (now - started > LIMIT_MS) {
        stop()
        setLines((l) => [...l, { kind: 'error', text: 'Stopped after 5 seconds. Is there an infinite loop?' }])
        setStatus('stopped')
      } else if (done && now - last > QUIET_MS) {
        stop()
        setStatus('finished')
      }
    }, 100)

    worker.postMessage(code)
  }

  function halt() {
    stop()
    setStatus('stopped')
  }

  function loadPreset(name) {
    setPreset(name)
    if (!name) return
    setCode(PRESETS[name])
    setLines([])
    setPrediction('')
    setStatus('idle')
  }

  function onKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      run()
    }
  }

  const hasPrediction = prediction.trim().length > 0
  const match = status === 'finished' && hasPrediction ? norm(prediction) === norm(lines.map((l) => l.text).join('\n')) : null
  const running = status === 'running'

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select
          aria-label="Load an example"
          value={preset}
          onChange={(e) => loadPreset(e.target.value)}
          className="rounded-lg border border-[color:var(--line)] bg-transparent px-3 py-2 text-sm"
        >
          <option value="">Load an example...</option>
          {Object.keys(PRESETS).map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      <textarea
        aria-label="JavaScript code"
        value={code}
        onChange={(e) => { setCode(e.target.value); setPreset('') }}
        onKeyDown={onKeyDown}
        spellCheck={false}
        rows={14}
        className="card w-full p-3 font-mono text-sm"
      />

      <label className="mt-3 block text-sm text-[color:var(--muted)]" htmlFor="prediction">
        What do you expect it to print? (optional, one value per line)
      </label>
      <textarea
        id="prediction"
        value={prediction}
        onChange={(e) => setPrediction(e.target.value)}
        spellCheck={false}
        rows={3}
        className="card mt-1 w-full p-3 font-mono text-sm"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={run}
          disabled={running}
          className="rounded-lg bg-[color:var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {running ? 'Running...' : 'Run'}
        </button>
        {running && (
          <button type="button" onClick={halt} className="rounded-lg border border-[color:var(--line)] px-4 py-2 text-sm">
            Stop
          </button>
        )}
        <button
          type="button"
          onClick={() => { setLines([]); setStatus('idle') }}
          className="rounded-lg border border-[color:var(--line)] px-4 py-2 text-sm"
        >
          Clear output
        </button>
        <span className="text-xs text-[color:var(--muted)]">Ctrl+Enter to run</span>
      </div>

      <div role="log" aria-live="polite" className="card mt-4 min-h-24 p-3 font-mono text-sm">
        {lines.length === 0 && <span className="text-[color:var(--muted)]">Output appears here.</span>}
        {lines.map((l, i) => (
          <div
            key={i}
            className={`whitespace-pre-wrap ${l.kind === 'error' ? 'text-rose-400' : l.kind === 'warn' ? 'text-amber-400' : ''}`}
          >
            {l.text}
          </div>
        ))}
      </div>

      <p className="mt-2 text-sm text-[color:var(--muted)]">
        {status === 'finished' && 'Finished.'}
        {status === 'stopped' && 'Stopped.'}
      </p>

      {match !== null && (
        <p
          role="status"
          className={`mt-1 text-sm font-medium ${match ? 'text-emerald-400' : 'text-amber-400'}`}
        >
          {match ? 'Your prediction matches the output.' : 'Your prediction is different from the output. Read the code again and see why.'}
        </p>
      )}
    </div>
  )
}
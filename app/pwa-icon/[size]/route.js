import { ImageResponse } from 'next/og'

export async function GET(_req, { params }) {
  const { size } = await params
  const px = size === '512' ? 512 : size === '192' ? 192 : null
  if (!px) return new Response('Not found', { status: 404 })

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #6366f1, #22d3ee)',
          color: '#ffffff',
          fontSize: px * 0.42,
          fontWeight: 700,
        }}
      >
        IL
      </div>
    ),
    { width: px, height: px },
  )
}
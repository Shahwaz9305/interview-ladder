export default function manifest() {
  return {
    id: '/',
    name: 'Interview Ladder',
    short_name: 'Ladder',
    description: 'Interview preparation: theory, code, quizzes, mock interviews and spaced revision.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0b0d1a',
    theme_color: '#0b0d1a',
    icons: [
      { src: '/pwa-icon/192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon/512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon/512', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Dashboard', url: '/dashboard' },
      { name: 'Review queue', url: '/review' },
      { name: 'Mock interview', url: '/mock' },
    ],
  }
}
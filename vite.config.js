import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const host = env.VERCEL_ENV === 'production'
    ? env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL
    : env.VERCEL_URL
  const base = new URL(env.SITE_URL || (host ? 'https://' + host : 'http://127.0.0.1:5173')).origin
  return {
    plugins: [{
      name: 'invitation-url',
      transformIndexHtml(html) {
        return html.replaceAll('__SITE_ORIGIN__', base)
      }
    }]
  }
})


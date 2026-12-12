import type { Plugin } from 'vite'

/**
 * Hosting için güvenlik başlıkları. CSP yalnızca kendi alan adımıza ve Supabase projesine izin verir.
 * Build sırasında `dist/_headers` dosyasına yazılır (Netlify ve Cloudflare Pages ikisi de okur)
 * ve `vite preview` sunucusunda da uygulanır, böylece CSP lokalde denenebilir.
 */
export function securityHeaders(supabaseUrl: string): Record<string, string> {
  const supabase = new URL(supabaseUrl)
  const wsProtocol = supabase.protocol === 'https:' ? 'wss:' : 'ws:'
  const realtime = `${wsProtocol}//${supabase.host}`

  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    `img-src 'self' data: blob: ${supabase.origin}`,
    `connect-src 'self' ${supabase.origin} ${realtime}`,
    "font-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')

  return {
    'Content-Security-Policy': csp,
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Permissions-Policy': [
      'accelerometer=()',
      'bluetooth=()',
      'browsing-topics=()',
      'camera=()',
      'geolocation=()',
      'gyroscope=()',
      'hid=()',
      'magnetometer=()',
      'microphone=()',
      'payment=()',
      'serial=()',
      'usb=()',
    ].join(', '),
  }
}

export function headersFile(supabaseUrl: string): string {
  const lines = ['/*']
  for (const [name, value] of Object.entries(securityHeaders(supabaseUrl))) {
    lines.push(`  ${name}: ${value}`)
  }
  lines.push(
    '',
    '/index.html',
    '  Cache-Control: no-cache',
    '/sw.js',
    '  Cache-Control: no-cache',
    '/manifest.webmanifest',
    '  Cache-Control: no-cache',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  )
  return lines.join('\n')
}

export function securityHeadersPlugin(supabaseUrl: string | undefined): Plugin {
  return {
    name: 'sofra-security-headers',
    generateBundle() {
      if (!supabaseUrl) {
        this.error('VITE_SUPABASE_URL tanımlı değil: güvenlik başlıkları (CSP) üretilemiyor.')
      }
      this.emitFile({ type: 'asset', fileName: '_headers', source: headersFile(supabaseUrl) })
    },
    configurePreviewServer(server) {
      if (!supabaseUrl) return
      const headers = securityHeaders(supabaseUrl)
      server.middlewares.use((_req, res, next) => {
        for (const [name, value] of Object.entries(headers)) res.setHeader(name, value)
        next()
      })
    },
  }
}

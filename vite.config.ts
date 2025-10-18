import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function createHeadersMiddleware() {
  return (req: any, res: any, next: any) => {
    const accept = (req.headers?.accept as string) || ''
    const url = (req.url as string) || ''
    const isHtml = accept.includes('text/html') || url.endsWith('.html') || url === '/'
    const isAsset = url.startsWith('/assets/') || /\.(js|css|png|jpe?g|svg|webp|ico|woff2?|ttf|eot|json|map)$/i.test(url)

    // Ensure final headers are sanitized right before sending
    const originalWriteHead = res.writeHead?.bind(res)
    if (originalWriteHead) {
      res.writeHead = (statusCode: any, statusMessageOrHeaders?: any, headersMaybe?: any) => {
        let headers: Record<string, string | string[]> = {}
        let statusMessage: any = undefined
        if (typeof statusMessageOrHeaders === 'string') {
          statusMessage = statusMessageOrHeaders
          headers = { ...(headersMaybe || {}) }
        } else {
          headers = { ...(statusMessageOrHeaders || {}) }
        }

        // Normalize header keys to consistent access (case-insensitive)
        const normalize = (name: string) => Object.keys(headers).find(k => k.toLowerCase() === name.toLowerCase()) || name

        const removeList = [
          'Pragma',
          'Expires',
          'X-Frame-Options',
          'Content-Security-Policy',
          'X-Content-Security-Policy',
          'X-WebKit-CSP',
          'X-XSS-Protection',
        ]
        for (const h of removeList) {
          const key = normalize(h)
          if (key in headers) delete (headers as any)[key]
        }

        // Cache-Control policy
        if (isHtml) {
          headers[normalize('Cache-Control')] = 'no-cache'
          // Enforce correct content-type with utf-8 charset for HTML
          headers[normalize('Content-Type')] = 'text/html; charset=utf-8'
        } else if (isAsset) {
          headers[normalize('Cache-Control')] = 'public, max-age=31536000, immutable'
        }

        return statusMessage !== undefined
          ? originalWriteHead(statusCode, statusMessage, headers)
          : originalWriteHead(statusCode, headers)
      }
    }

    // Remove deprecated/unwanted headers if a proxy adds them
    res.removeHeader?.('Pragma')
    res.removeHeader?.('Expires')
    res.removeHeader?.('X-Frame-Options')
    res.removeHeader?.('Content-Security-Policy')
    res.removeHeader?.('X-Content-Security-Policy')
    res.removeHeader?.('X-WebKit-CSP')
    res.removeHeader?.('X-XSS-Protection')

    // Recommended Cache-Control
    if (isHtml) {
      // Allow revalidation without blocking caches entirely
      res.setHeader('Cache-Control', 'no-cache')
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
    } else if (isAsset) {
      // Hashed assets: long cache with immutable
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    }

    next()
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    middlewareMode: false,
    setup: (server) => {
      server.middlewares.use(createHeadersMiddleware())
    }
  },
  preview: {
    headers: {
      // Default for HTML
      'Cache-Control': 'no-cache',
    },
    // Vite preview uses sirv; we attach middleware via configurePreviewServer
    configurePreviewServer: (server) => {
      server.middlewares.use(createHeadersMiddleware())
    }
  }
})

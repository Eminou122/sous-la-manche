/**
 * Local static server that applies the same rules as Vercel, read from vercel.json: real files first,
 * then the SPA rewrite, otherwise a genuine 404. `vite preview` answers index.html for *every* missing
 * path, which would hide exactly the bug the offline tests must catch.
 * Optional SLM_REQUEST_LOG=<file>: appends each request path, so tests can see what reached the network.
 */
import { appendFileSync, existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const root = join(import.meta.dirname, '..')
const dist = join(root, 'dist')
const config = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8')) as {
  rewrites: { source: string; destination: string }[]
  headers: { source: string; headers: { key: string; value: string }[] }[]
}

/** vercel.json sources used here are either literal paths or `/(<regex>)` / `/prefix/(.*)`. */
export function sourceToRegExp(source: string): RegExp {
  if (source.startsWith('/(') && source.endsWith(')')) return new RegExp(`^/${source.slice(1)}$`)
  return new RegExp(`^${source.replace(/[.]/g, '\\.').replace('(.*)', '.*')}$`)
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
}

const rewrites = config.rewrites.map((r) => ({ re: sourceToRegExp(r.source), to: r.destination }))
const headerRules = config.headers.map((h) => ({ re: sourceToRegExp(h.source), headers: h.headers }))

const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
  if (process.env.SLM_REQUEST_LOG) appendFileSync(process.env.SLM_REQUEST_LOG, `${pathname}\n`)

  const send = (filePath: string, servedPath: string) => {
    res.setHeader('Content-Type', TYPES[extname(filePath)] ?? 'application/octet-stream')
    for (const rule of headerRules) if (rule.re.test(servedPath)) for (const h of rule.headers) res.setHeader(h.key, h.value)
    res.end(readFileSync(filePath))
  }

  const filePath = normalize(join(dist, pathname))
  if (filePath.startsWith(dist) && existsSync(filePath) && statSync(filePath).isFile()) return send(filePath, pathname)
  const rewrite = rewrites.find((r) => r.re.test(pathname))
  if (rewrite) return send(join(dist, rewrite.to), pathname)
  res.statusCode = 404
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.end('Not found')
})

if (import.meta.filename === process.argv[1]) {
  const port = Number(process.env.PORT ?? 4173)
  server.listen(port, () => console.log(`Serving dist/ with vercel.json rules on http://localhost:${port}`))
}

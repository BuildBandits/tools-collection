import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { join } from 'path'

const read = (...path: string[]) => readFileSync(join(process.cwd(), ...path), 'utf-8')

describe('404 pages', () => {
  it('the app has a 404 page that is not indexed', () => {
    expect(read('src', 'pages', '404.astro')).toMatch(/<BaseLayout[^>]*\snoindex\s/)
  })

  it('nginx serves the 404 page in the Docker image', () => {
    expect(read('docker', 'security-headers.conf')).toContain('error_page 404 /404.html;')
  })

  it('the GitHub Pages landing has a 404 page with absolute URLs only', () => {
    const html = read('docs', '404.html')
    expect(html).toContain('content="noindex"')
    const urls = [...html.matchAll(/(?:href="|url\(')([^"']+)/g)].map((m) => m[1])
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) expect(url).toMatch(/^(https:|data:|\/tools-collection\/)/)
  })
})

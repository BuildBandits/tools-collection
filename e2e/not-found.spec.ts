import { test, expect } from '@playwright/test'

// Without dist/404.html Cloudflare Pages answers every unknown path with the root
// page and status 200 (#217).
test.describe('404 page', () => {
  for (const path of ['/missing-page', '/en/tools/missing-tool/']) {
    test(`${path} answers 404 with the site page`, async ({ page }) => {
      const messages: string[] = []
      page.on('console', (msg) => messages.push(msg.text()))

      const response = await page.goto(path, { waitUntil: 'networkidle' })
      expect(response?.status()).toBe(404)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
      for (const lang of ['en', 'it', 'es', 'fr', 'de']) {
        await expect(page.locator(`main a[href="/${lang}/"]`)).toBeVisible()
      }
      expect(messages.filter((m) => m.includes('Content Security Policy'))).toEqual([])
    })
  }
})

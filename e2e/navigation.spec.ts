import { test, expect } from '@playwright/test'
import { toolRegistry } from '../src/config/tools'

test.describe('Navigation', () => {
  test('home page shows all tool cards', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'networkidle' })
    const toolLinks = page.locator('a[href*="/en/tools/"]')
    await expect(toolLinks).toHaveCount(toolRegistry.length)
  })

  test('clicking a tool card opens the tool', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'networkidle' })
    await page.locator('a[href*="/en/tools/base64/"]').click()
    await expect(page).toHaveURL(/\/en\/tools\/base64\//)
    await expect(page.locator('#tool-heading')).toContainText('Base64')
  })

  test('tools keep working after client-side navigation between tools', async ({ page }) => {
    // Solid 2 caches lazy tool modules by hydration key, and every page reuses
    // the same keys: after a ClientRouter swap the next tool hydrated the
    // previous tool's module, threw, and halted all reactivity.
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/en/tools/base64/', { waitUntil: 'networkidle' })
    await page.locator('a[href="/en/tools/url-encoder/"]').first().click()
    await expect(page).toHaveURL(/\/en\/tools\/url-encoder\//)
    await expect(page.locator('#tool-heading')).toContainText('URL')

    // Hydration after a ClientRouter swap is async: retry until the click
    // lands on a hydrated button (it never does when hydration failed).
    await expect(async () => {
      await page.locator('[data-testid="textarea"]').first().fill('a b&c')
      await page.getByRole('button', { name: 'Encode URL' }).click()
      await expect(page.locator('[data-testid="output-panel"] textarea')).toHaveValue('a%20b&c', { timeout: 500 })
    }).toPass({ timeout: 10000 })

    await page.locator('a[href="/en/tools/base64/"]').first().click()
    await expect(page).toHaveURL(/\/en\/tools\/base64\//)
    // Back to an already visited tool: its hydration data must apply again
    await expect(async () => {
      await page.locator('[data-testid="textarea"]').first().fill('hi')
      await page.getByRole('button', { name: 'Encode Base64' }).click()
      await expect(page.locator('[data-testid="output-panel"] textarea')).toHaveValue('aGk=', { timeout: 500 })
    }).toPass({ timeout: 10000 })

    expect(errors).toEqual([])
  })

  test('language dropdown switches language', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'networkidle' })
    await page.locator('[data-lang-dropdown] button').click()
    await page.locator('[data-lang-menu] a[href*="/it/"]').click()
    await expect(page).toHaveURL(/\/it\//)
  })

  test('command palette opens with Ctrl+K', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'networkidle' })
    // Wait for CommandPalette island to hydrate
    await page.waitForFunction(() => {
      const island = document.querySelectorAll('astro-island')
      return island.length > 0
    }, undefined, { timeout: 10000 })
    await page.waitForTimeout(300)
    await page.keyboard.press('Meta+k')
    await expect(page.getByPlaceholder('Search tools...')).toBeVisible()
  })

  test('back-to-top button appears after scrolling and returns to top', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'networkidle' })

    const backToTop = page.locator('#home-back-to-top')
    await expect(backToTop).toHaveAttribute('aria-hidden', 'true')

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForFunction(() => {
      const btn = document.getElementById('home-back-to-top')
      return btn?.getAttribute('aria-hidden') === 'false'
    })

    await expect(backToTop).toBeVisible()
    await backToTop.click()
    await page.waitForFunction(() => window.scrollY < 20)
  })
})

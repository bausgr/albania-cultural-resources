import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = ['/', '/el', '/sq', '/el/map', '/el/categories/kisha', '/sq/monuments/apollonia', '/el/credits']

for (const path of pages) {
  test(`${path} has no accessibility violations or console errors`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(path, { waitUntil: 'networkidle' })
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).exclude('.leaflet-tile-pane').exclude('.leaflet-marker-pane').analyze()
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([])
    expect(errors).toEqual([])
  })
}

test('switches language and stays on the same monument', async ({ page }) => {
  await page.goto('/el/monuments/apollonia', { waitUntil: 'networkidle' })
  await page.getByRole('link', { name: 'Shqip' }).click()
  await expect(page).toHaveURL('/sq/monuments/apollonia')
  await expect(page.locator('html')).toHaveAttribute('lang', 'sq')
  await expect(page.locator('h1')).toHaveText('Apollonia')
  await expect(page.locator('link[rel="alternate"][hreflang="el"]')).toHaveAttribute('href', /\/el\/monuments\/apollonia$/)
})

test('filters a category by district', async ({ page }) => {
  await page.goto('/el/categories/kisha', { waitUntil: 'networkidle' })
  await expect(page.locator('p[role="status"]')).toHaveText('29 μνημεία')
  await page.getByLabel('Περιοχή').selectOption('Μπεράτ')
  await expect(page.locator('p[role="status"]')).not.toHaveText('29 μνημεία')
  await expect(page.locator('a.card-link').first()).toContainText('Μπεράτ')
})

test('shows a message when no monument matches the filters', async ({ page }) => {
  await page.goto('/el/categories/kisha', { waitUntil: 'networkidle' })
  const districts = await page.getByLabel('Περιοχή').locator('option').allTextContents()
  const subcategories = await page.getByLabel('Υποκατηγορία').locator('option').allTextContents()
  for (const subcategory of subcategories.slice(1)) {
    await page.getByLabel('Υποκατηγορία').selectOption({ label: subcategory })
    for (const district of districts.slice(1)) {
      await page.getByLabel('Περιοχή').selectOption({ label: district })
      if ((await page.locator('a.card-link').count()) === 0) {
        await expect(page.getByText('Δεν υπάρχουν μνημεία με αυτά τα φίλτρα')).toBeVisible()
        return
      }
    }
  }
  throw new Error('every combination has a monument')
})

test('steps through the gallery with the keyboard', async ({ page }) => {
  await page.goto('/el/monuments/apollonia', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Επόμενη φωτογραφία' }).press('Enter')
  await expect(page.getByText('2 / 8')).toBeVisible()
  await page.getByRole('button', { name: 'Προηγούμενη φωτογραφία' }).press('Enter')
  await expect(page.getByText('1 / 8')).toBeVisible()
})

test('filters the map and opens a monument from the list', async ({ page }) => {
  await page.goto('/el/map', { waitUntil: 'networkidle' })
  await expect(page.locator('.pin')).toHaveCount(112)
  await page.getByRole('button', { name: 'Γέφυρες' }).click()
  await expect(page.getByRole('button', { name: 'Γέφυρες' })).toHaveAttribute('aria-pressed', 'true')
  const listed = await page.getByRole('list', { name: 'Μνημεία' }).getByRole('listitem').count()
  expect(listed).toBeGreaterThan(0)
  expect(listed).toBeLessThan(112)
  await expect(page.locator('.pin')).toHaveCount(listed)
  await page.getByRole('list', { name: 'Μνημεία' }).getByRole('link').first().click()
  await expect(page.locator('h1')).toBeVisible()
  await expect(page).toHaveURL(/\/el\/monuments\//)
})

test('first Tab reaches the skip link', async ({ page }) => {
  await page.goto('/el', { waitUntil: 'networkidle' })
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Μετάβαση στο περιεχόμενο' })).toBeFocused()
})

test('unknown address shows the not found page', async ({ page }) => {
  const response = await page.goto('/el/monuments/nope')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Η σελίδα δεν βρέθηκε' })).toBeVisible()
})

test('bad parameters are refused', async ({ request }) => {
  expect((await request.get('/api/categories?lang=xx')).status()).toBe(400)
  expect((await request.get('/api/monuments/UPPER?lang=el')).status()).toBe(400)
  expect((await request.get('/api/categories/nope?lang=el')).status()).toBe(404)
})

test('sends the security headers the map needs', async ({ request }) => {
  const headers = (await request.get('/el')).headers()
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
  expect(headers['content-security-policy']).toContain('https://tile.openstreetmap.org')
})

test('the not found page declares its language and passes the accessibility check', async ({ page }) => {
  await page.goto('/sq/monuments/nope', { waitUntil: 'networkidle' })
  await expect(page.locator('html')).toHaveAttribute('lang', 'sq')
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations.map((v) => v.id)).toEqual([])
})

test('a malformed address is not found, not an error', async ({ page }) => {
  const response = await page.goto('/el/monuments/Apollonia')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Η σελίδα δεν βρέθηκε' })).toBeVisible()
})

test('a missing file gets a short answer', async ({ request }) => {
  for (const path of ['/photos/nope.jpg', '/photos', '/partners?x=1', '/_nuxt']) {
    const response = await request.get(path)
    expect(response.status()).toBe(404)
    expect(await response.text()).toBe('Not found')
  }
})

test('the sitemap uses the configured address', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  expect(xml).toContain('<loc>https://site.example/sq/monuments/apollonia</loc>')
})

test('the gallery shows a portrait photo whole', async ({ page }) => {
  await page.goto('/el/monuments/apollonia', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /^Φωτογραφία 8:/ }).click()
  const image = page.locator('figure img')
  await expect(image).toHaveJSProperty('complete', true)
  const fits = await image.evaluate((img: HTMLImageElement) => ({
    ratio: Math.abs(img.clientWidth / img.clientHeight - img.naturalWidth / img.naturalHeight) < 0.02,
    notEnlarged: img.clientWidth <= img.naturalWidth,
  }))
  expect(fits).toEqual({ ratio: true, notEnlarged: true })
})

test('a map card opens the monument without reloading', async ({ page }) => {
  await page.goto('/el/map', { waitUntil: 'networkidle' })
  await page.evaluate(() => Object.assign(window, { sameDocument: true }))
  await page.getByRole('list', { name: 'Μνημεία' }).getByRole('button').first().click()
  await page.locator('a.map-card').click()
  await expect(page).toHaveURL(/\/el\/monuments\//)
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true)
})

test('a map pin shows its card on focus, and the keyboard can use it', async ({ page }) => {
  await page.goto('/el/map', { waitUntil: 'networkidle' })
  const pin = page.locator('.leaflet-container').getByRole('button', { name: 'Απολλωνία', exact: true })
  const card = page.locator('a.map-card')
  await pin.focus()
  await expect(card).toContainText('Απολλωνία')
  await pin.press('Enter')
  await expect(card).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(card).toBeHidden()
})

test('the mobile menu closes after choosing the current page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/el/map', { waitUntil: 'networkidle' })
  const menu = page.getByRole('button', { name: 'Μενού' })
  await menu.click()
  await page.getByRole('navigation', { name: 'Κύρια πλοήγηση' }).getByRole('link', { name: 'Χάρτης' }).click()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
})

test('highlights exactly one menu link for where the visitor is', async ({ page }) => {
  const menu = page.getByRole('navigation', { name: 'Κύρια πλοήγηση' })
  const current = menu.locator('a.bg-white')
  await page.goto('/el', { waitUntil: 'networkidle' })
  await expect(current).toHaveText('Αρχική')
  await menu.getByRole('link', { name: 'Κατηγορίες' }).click()
  await expect(current).toHaveText('Κατηγορίες')
  await expect(menu.locator('a[aria-current="page"]')).toHaveText('Κατηγορίες')
  await menu.getByRole('link', { name: 'Αρχική' }).click()
  await expect(current).toHaveText('Αρχική')
  for (const path of ['/el/categories/kisha', '/el/monuments/apollonia', '/el#categories']) {
    await page.goto(path, { waitUntil: 'networkidle' })
    await expect(current).toHaveText('Κατηγορίες')
    await expect(menu.locator('a[aria-current]')).toHaveText('Κατηγορίες')
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('monument text and category list are readable', async ({ page }) => {
    await page.goto('/el/monuments/apollonia')
    await expect(page.locator('h1')).toHaveText('Απολλωνία')
    await page.goto('/el/categories/kisha')
    await expect(page.locator('a.card-link')).toHaveCount(29)
  })
})

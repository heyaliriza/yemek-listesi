import { expect, test } from '@playwright/test'

test('güvenlik başlıkları ve arama motoru engeli', async ({ request }) => {
  const res = await request.get('/bugun')
  expect(res.ok()).toBeTruthy()
  const h = res.headers()
  expect(h['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(h['content-security-policy']).toContain("script-src 'self'")
  expect(h['strict-transport-security']).toContain('max-age=')
  expect(h['x-robots-tag']).toContain('noindex')
  expect(h['referrer-policy']).toBe('no-referrer')
  expect(h['permissions-policy']).toContain('camera=()')

  // Tarama serbest kalmalı; robots.txt engellerse arama motorları noindex başlığını göremez.
  const robots = await request.get('/robots.txt')
  const text = await robots.text()
  expect(text).toMatch(/^Allow: \/$/m)
  expect(text).not.toMatch(/^Disallow:\s*\/\s*$/m)
})

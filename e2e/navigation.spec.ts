import { test, expect } from '@playwright/test'

test.describe('Site navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
  })

  test('homepage loads with main heading', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/A-DNA/)
  })

  test('main nav links route to expected pages', async ({ page }) => {
    await page.goto('/')

    const mainNav = page.locator('nav.bg-white')
    await mainNav.getByRole('link', { name: '2027 Conference', exact: true }).click()
    await expect(page).toHaveURL(/\/conference-hub/)
    await expect(
      page.getByRole('heading', { name: 'The Future of African Healthcare' }),
    ).toBeVisible()

    await mainNav.getByRole('link', { name: 'About Us', exact: true }).click()
    await expect(page).toHaveURL(/\/about/)

    await mainNav.getByRole('link', { name: 'Events', exact: true }).click()
    await expect(page).toHaveURL(/\/events/)

    await mainNav.getByRole('link', { name: 'Membership', exact: true }).click()
    await expect(page).toHaveURL(/\/membership/)

    await mainNav.getByRole('link', { name: 'Donate to A-DNA' }).click()
    await expect(page).toHaveURL(/\/donate/)
  })

  test('hero Ghana 2027 button deep-links to the Accra conference', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Ghana 2027 Conference', exact: true }).click()
    await expect(page).toHaveURL(/\/events#ghana-2027/)
    await expect(page.locator('#ghana-2027')).toBeInViewport()
  })

  test('login link opens the member sign-in page', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Member Portal' })).toHaveCount(0)
    await page.locator('div.bg-pcna-green.text-sm').getByRole('link', { name: 'Log in' }).click()
    await expect(page).toHaveURL(/\/portal\/login/)
    await expect(page.getByRole('heading', { name: 'Member Portal' })).toBeVisible()
  })
})

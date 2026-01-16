import { test, expect } from '@playwright/test';

test.describe('Dashboard E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="username"]', 'testuser');
    await page.fill('input[name="password"]', 'testpassword');
    await page.click('button[type="submit"]');
    await page.waitForURL('http://localhost:3000/dashboard');
  });

  test('should load doctor dashboard and display appointments', async ({ page }) => {
    await expect(page).toHaveURL('http://localhost:3000/dashboard');
    await expect(page.getByText('Today\'s Appointments')).toBeVisible();
    await expect(page.getByText('Active Patients')).toBeVisible();
    await expect(page.getByText('Pending Consultations')).toBeVisible();
  });

  test('should navigate to patients tab and display patient list', async ({ page }) => {
    await page.click('button:has-text("Patients")');
    await expect(page.getByText('My Patients')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add Patient' })).toBeVisible();
  });

  test('should navigate to appointments tab and display appointment list', async ({ page }) => {
    await page.click('button:has-text("Appointments")');
    await expect(page.getByText('All Appointments')).toBeVisible();
  });

  test('should handle API errors gracefully', async ({ page }) => {
    // Simulate an API error by mocking the response
    await page.route('**/api/appointments/', route => route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Internal Server Error' }),
    }));

    await page.reload();
    await expect(page.getByText('Failed to fetch doctor data. Please try again.')).toBeVisible();
  });

  test('should be responsive on mobile devices', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await expect(page.getByText('Today\'s Appointments')).toBeVisible();
    await expect(page.getByText('Active Patients')).toBeVisible();
  });
});
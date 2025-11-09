import { test, expect } from '@playwright/test';

test.describe('Founder Onboarding Flow', () => {
  test('should complete founder registration and view investors', async ({ page }) => {
    // Navigate to home page
    await page.goto('/');
    
    // Click on "Get Started as Founder"
    await page.click('text=Get Started as Founder');
    
    // Should be on login page
    await expect(page).toHaveURL(/.*login/);
    
    // Switch to registration
    await page.click('text=Don\'t have an account? Sign up');
    
    // Fill registration form
    await page.fill('input[type="text"]', 'Test Founder');
    await page.fill('input[type="email"]', `test-founder-${Date.now()}@example.com`);
    await page.fill('input[type="password"]', 'TestPassword123!');
    await page.selectOption('select', 'FOUNDER');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Should redirect to founder dashboard
    await expect(page).toHaveURL(/.*founder/);
    await expect(page.locator('h1')).toContainText('Founder Dashboard');
    
    // Should see investors list
    await expect(page.locator('text=All Investors')).toBeVisible();
  });

  test('should login as existing founder and view investors', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');
    
    // Fill login form with seeded founder credentials
    await page.fill('input[type="email"]', 'founder1@ideameet.com');
    await page.fill('input[type="password"]', 'Founder123!');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Should redirect to founder dashboard
    await expect(page).toHaveURL(/.*founder/);
    
    // Should see investors
    await expect(page.locator('text=All Investors')).toBeVisible();
    
    // Should see investor cards
    const investorCards = page.locator('text=🧑‍💼 Investor:');
    await expect(investorCards.first()).toBeVisible();
  });
});

test.describe('Investor Top Picks Flow', () => {
  test('should login as investor and view top picks', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');
    
    // Fill login form with seeded investor credentials
    await page.fill('input[type="email"]', 'investor1@ideameet.com');
    await page.fill('input[type="password"]', 'Investor123!');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Should redirect to investor dashboard
    await expect(page).toHaveURL(/.*investor/);
    await expect(page.locator('h1')).toContainText('Investor Dashboard');
    
    // Should see startups list
    await expect(page.locator('text=All Startups')).toBeVisible();
    
    // Click "Show Top Picks" button
    await page.click('text=Show Top Picks');
    
    // Should see top picks
    await expect(page.locator('text=Top Picks')).toBeVisible();
    
    // Should see startup cards
    const startupCards = page.locator('text=👤 Founder:');
    await expect(startupCards.first()).toBeVisible();
  });

  test('should filter startups by industry', async ({ page }) => {
    // Login as investor
    await page.goto('/login');
    await page.fill('input[type="email"]', 'investor1@ideameet.com');
    await page.fill('input[type="password"]', 'Investor123!');
    await page.click('button[type="submit"]');
    
    // Wait for dashboard
    await expect(page).toHaveURL(/.*investor/);
    
    // Fill industry filter
    await page.fill('input[placeholder*="Healthcare"]', 'Healthcare');
    
    // Wait for filtered results
    await page.waitForTimeout(1000);
    
    // Should see filtered startups
    const startupCards = page.locator('text=👤 Founder:');
    await expect(startupCards.first()).toBeVisible();
  });
});

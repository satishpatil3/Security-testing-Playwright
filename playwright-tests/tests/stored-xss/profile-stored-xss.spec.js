const { test } = require('@playwright/test');
const payloads = require('./payloads');
const {closeWelcomePopup} = require('../../utils/popup-handler');

test('Stored XSS - User Profile', async ({ page }) => {

  // Detect executed payloads
  page.on('dialog', async dialog => {

    console.log(' PROFILE STORED XSS FOUND');
    console.log('Alert Message:', dialog.message());

    await dialog.dismiss();
  });

  // Open Juice Shop
  await page.goto('http://localhost:3000');

  await page.waitForTimeout(3000);

  await closeWelcomePopup(page);

  console.log(' Startup popup closed');

  // Login
  await page.goto(
    'http://localhost:3000/#/login'
  );

  await page.locator('#email').fill('jim@juice-sh.op');
  await page.locator('#password').fill('ncc-1701');

  await page.locator('#loginButton').click();
  console.log(' Logged in');

  await page.waitForTimeout(5000);

  // Open profile page
  await page.locator('#navbarAccount').click();
  await page.waitForTimeout(2000);

  await page.locator('button[aria-label="Go to user profile"]').click();
  console.log(' Profile page opened');

  await page.waitForTimeout(5000);

  // Username field
  const usernameField =page.locator('#username');

  await usernameField.waitFor({
    state: 'visible'
  });

  // Test all payloads
  for (const payload of payloads) {
    console.log('Testing Payload:');
    console.log(payload);

    // Clear existing value
    await usernameField.fill('');

    // Inject payload
    await usernameField.fill(payload);

    console.log(' Payload entered');

    // Save username
    await page.locator('button:has-text("Set Username")').click();

    console.log(' Username updated');

    await page.waitForTimeout(5000);

    // Reload to verify persistence
    await page.reload();

    console.log(' Page reloaded');

    await page.waitForTimeout(5000);

    // Check reflection
    const pageContent =
      await page.content();

    if (
      pageContent.includes('onerror') ||
      pageContent.includes('onload') ||
      pageContent.includes('script')
    ) {
      console.log(' Payload reflected from profile');
    } else {
      console.log(' Payload NOT reflected');
    }
    // Wait for possible execution
    await page.waitForTimeout(3000);
  }

  console.log(
    '\n Profile Stored XSS test completed\n'
  );
});
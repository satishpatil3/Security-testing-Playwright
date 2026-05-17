const { test } = require('@playwright/test');
const payloads = require('./payloads');
const {closeWelcomePopup} = require('../../utils/popup-handler');

test('DOM XSS - Search Box Injection', async ({ page }) => {

  page.on('dialog', async dialog => {

    console.log('\nSEARCH BOX DOM XSS FOUND');
    console.log('Alert Message:', dialog.message());

    await dialog.dismiss();
  });

  await page.goto('http://localhost:3000');

  await page.waitForTimeout(3000);

  await closeWelcomePopup(page);

  console.log('Startup popup closed');

  // Open search
  await page.locator('mat-icon:has-text("search")').click();
  console.log('Search opened');

  const searchBox =page.locator('input.mat-mdc-input-element');

  for (const payload of payloads) {

    console.log('\nTesting Payload:');
    console.log(payload);

    // Clear old value
    await searchBox.fill('');

    // Inject payload
    await searchBox.fill(payload);

    console.log('Payload entered');

    // Trigger search
    await searchBox.press('Enter');

    console.log('Search triggered');

    await page.waitForTimeout(5000);

    // Read page HTML
    const pageContent =
      await page.content();

    // Verify reflection
    if (
      pageContent.includes('onerror') ||
      pageContent.includes('onload') ||
      pageContent.includes('script')
    ) {
      console.log('Payload reflected in DOM');
    } else {
      console.log('Payload NOT reflected');
    }
    await page.waitForTimeout(3000);
  }

  console.log('\nSearch Box DOM Injection test completed\n');
});
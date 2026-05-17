const { test } = require('@playwright/test');
const payloads = require('./payloads');
const {closeWelcomePopup} = require('../../utils/popup-handler');

test('DOM XSS - LocalStorage Injection', async ({ page }) => {

  page.on('dialog', async dialog => {

    console.log('\nLOCALSTORAGE DOM XSS FOUND');
    console.log('Alert Message:', dialog.message());

    await dialog.dismiss();
  });

  await page.goto('http://localhost:3000');

  await page.waitForTimeout(3000);

  await closeWelcomePopup(page);

  console.log('Startup popup closed');

  for (const payload of payloads) {

    console.log('\nTesting Payload:');
    console.log(payload);

    // Store payload in localStorage
    await page.evaluate((xssPayload) => {
      localStorage.setItem('search',xssPayload);
    }, payload);

    console.log('Payload stored in localStorage');

    // Verify stored value
    const storedValue =
      await page.evaluate(() => {
        return localStorage.getItem('search');
      });

    console.log('\nStored Value:');
    console.log(storedValue);

    // Reload page
    await page.reload();

    console.log('Page reloaded');

    await page.waitForTimeout(5000);

    // Check reflection
    const pageContent =await page.content();

    if (
      pageContent.includes('onerror') ||
      pageContent.includes('onload') ||
      pageContent.includes('script')
    ) {
      console.log('Payload reflected from localStorage');
    } else {
      console.log('Payload NOT reflected');
    }
    await page.waitForTimeout(3000);
  }

  console.log('\nLocalStorage DOM XSS test completed\n');
});
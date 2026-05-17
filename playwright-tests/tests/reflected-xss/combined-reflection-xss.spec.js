const { test } = require('@playwright/test');
const payloads = require('./payloads');
const { closeWelcomePopup} = require('../../utils/popup-handler');

test('Combined Reflected XSS Tests', async ({ page }) => {

  page.on('dialog', async dialog => {

    console.log('\nXSS ALERT DETECTED');
    console.log('Alert Message:', dialog.message());

    await dialog.dismiss();
  });

  await page.goto('http://localhost:3000');

  await page.waitForTimeout(3000);

  await closeWelcomePopup(page);

  console.log('Startup popup closed');

  for (const payload of payloads) {

    const encodedPayload =encodeURIComponent(payload);

    console.log('\nTesting Payload:');
    console.log(payload);

    // Error page reflection
    const errorPageUrl =`http://localhost:3000/error?msg=${encodedPayload}`;

    console.log('\nError Page URL:');
    console.log(errorPageUrl);

    await page.goto(errorPageUrl);

    console.log('Error page opened');

    await page.waitForTimeout(5000);

    let pageContent =await page.content();

    if (
      pageContent.includes('onerror') ||
      pageContent.includes('onload') ||
      pageContent.includes('script')
    ) {
      console.log('Payload reflected in error page');
    } else {
      console.log('Payload NOT reflected in error page');
    }

    // Search query reflection
    const searchUrl =`http://localhost:3000/#/search?q=${encodedPayload}`;

    console.log('\nSearch URL:');
    console.log(searchUrl);

    await page.goto(searchUrl);

    console.log('Search page opened');

    await page.waitForTimeout(5000);

    pageContent =await page.content();

    if (
      pageContent.includes('onerror') ||
      pageContent.includes('onload') ||
      pageContent.includes('script')
    ) {
      console.log('Payload reflected in search page');
    } else {
      console.log('Payload NOT reflected in search page');
    }

    await page.waitForTimeout(3000);
  }

  console.log('\nCombined reflected XSS tests completed\n');
});
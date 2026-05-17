const { test } = require('@playwright/test');
const payloads = require('./payloads');
const {closeWelcomePopup} = require('../../utils/popup-handler');

test('DOM XSS - URL Parameter', async ({ page }) => {

  page.on('dialog', async dialog => {

    console.log('\nURL PARAMETER XSS FOUND');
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

    console.log('\nEncoded Payload:');
    console.log(encodedPayload);

    const testUrl =`http://localhost:3000/?search=${encodedPayload}`;

    console.log('\nAttack URL:');
    console.log(testUrl);

    await page.goto(testUrl);

    console.log('Attack URL opened');

    await page.waitForTimeout(5000);

    // Read DOM content
    const pageContent =await page.content();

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

  console.log('\nURL Parameter DOM XSS test completed\n');
});
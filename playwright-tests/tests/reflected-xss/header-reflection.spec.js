const { test } = require('@playwright/test');
const payloads = require('./payloads');
const {closeWelcomePopup} = require('../../utils/popup-handler');

test('Reflected XSS - Header Based Reflection', async ({ page }) => {

  page.on('dialog', async dialog => {

    console.log('\nHEADER XSS EXECUTED');
    console.log('Alert Message:', dialog.message());

    await dialog.dismiss();
  });

  for (const payload of payloads) {

    console.log('\nTesting Payload:');
    console.log(payload);

    const context =
      await page.context()
        .browser()
        .newContext({

          userAgent: payload,

          extraHTTPHeaders: {
            referer: payload
          }
        });

    const attackPage =await context.newPage();

    attackPage.on('dialog', async dialog => {

      console.log('\nHEADER-BASED XSS FOUND');
      console.log('Alert Message:', dialog.message());

      await dialog.dismiss();
    });

    await attackPage.goto('http://localhost:3000');

    await attackPage.waitForTimeout(3000);

    await closeWelcomePopup(attackPage);

    console.log('Startup popup closed');

    await attackPage.waitForTimeout(5000);

    const pageContent =await attackPage.content();

    if (
      pageContent.includes('onerror') ||
      pageContent.includes('onload') ||
      pageContent.includes('script')
    ) {
      console.log('Payload reflected in page');
    } else {
      console.log('Payload NOT reflected');
    }

    await attackPage.waitForTimeout(3000);

    await context.close();
  }

  console.log('\nHeader reflection test completed\n');
});
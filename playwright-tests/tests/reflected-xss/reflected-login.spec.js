const { test } = require('@playwright/test');

const payloads = require('./payloads');

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test('Reflected XSS - Login', async ({ page }) => {

  page.on('dialog', async dialog => {

    console.log('\nLOGIN XSS FOUND');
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

    await page.goto(
      'http://localhost:3000/#/login'
    );

    // Inject payload into email field
    await page.locator('#email')
      .fill(payload);

    // Dummy password
    await page.locator('#password')
      .fill('123');

    // Submit login
    await page.locator('#loginButton')
      .click();

    console.log('Login submitted');

    await page.waitForTimeout(5000);

    // Check reflection
    const pageContent =
      await page.content();

    if (
      pageContent.includes('onerror') ||
      pageContent.includes('onload') ||
      pageContent.includes('script')
    ) {

      console.log(
        'Payload reflected in login page'
      );

    } else {

      console.log(
        'Payload NOT reflected'
      );
    }

    await page.waitForTimeout(3000);
  }

  console.log(
    '\nLogin reflected XSS test completed\n'
  );
});
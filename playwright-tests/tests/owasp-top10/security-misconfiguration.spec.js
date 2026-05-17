const { test } =
  require('@playwright/test');

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test('Security Misconfiguration', async ({ page }) => {

  // Open Juice Shop
  await page.goto(
    'http://localhost:3000'
  );

  await page.waitForLoadState(
    'networkidle'
  );

  // Close startup popup
  await closeWelcomePopup(page);

  console.log(
    'Startup popup closed'
  );

  // Read response headers
  const response =
    await page.goto(
      'http://localhost:3000'
    );

  const headers =
    response.headers();

  console.log('\nResponse Headers:');
  console.log(headers);

  // Check security headers
  if (!headers['x-frame-options']) {

    console.log(
      'Missing X-Frame-Options header'
    );
  }

  if (
    !headers['content-security-policy']
  ) {

    console.log(
      'Missing Content-Security-Policy header'
    );
  }

  if (
    !headers['strict-transport-security']
  ) {

    console.log(
      'Missing Strict-Transport-Security header'
    );
  }

  console.log(
    '\nSecurity Misconfiguration test completed\n'
  );
});
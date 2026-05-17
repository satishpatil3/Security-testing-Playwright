const { test } =
  require('@playwright/test');

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test(
  'Security Logging and Monitoring Failures',
  async ({ page }) => {

    // Capture browser console logs
    page.on('console', message => {

      console.log(
        '\nBrowser Console Log:'
      );

      console.log(
        message.text()
      );
    });

    // Capture page errors
    page.on('pageerror', error => {

      console.log(
        '\nBrowser Error Detected:'
      );

      console.log(
        error.message
      );
    });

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

    // Open invalid page
    await page.goto(
      'http://localhost:3000/#/invalid-page'
    );

    await page.waitForLoadState(
      'networkidle'
    );

    console.log(
      '\nInvalid route opened'
    );

    // Trigger invalid login attempts
    await page.goto(
      'http://localhost:3000/#/login'
    );

    await page.waitForLoadState(
      'networkidle'
    );

    console.log(
      'Login page opened'
    );

    const invalidAttempts = 3;

    for (let i = 1; i <= invalidAttempts; i++) {

      console.log(
        `\nInvalid Login Attempt: ${i}`
      );

      // Clear fields
      await page.locator('#email')
        .fill('');

      await page.locator('#password')
        .fill('');

      // Enter invalid credentials
      await page.locator('#email')
        .fill('admin@test.com');

      await page.locator('#password')
        .fill('wrongpassword');

      // Submit login
      await page.locator(
        '#loginButton'
      ).click();

      await page.waitForLoadState(
        'networkidle'
      );

      console.log(
        'Invalid login submitted'
      );
    }

    // Read page content
    const pageContent =
      await page.content();

    // Check monitoring behavior
    if (
      pageContent
        .toLowerCase()
        .includes('error')
    ) {

      console.log(
        '\nApplication displayed error messages'
      );

    } else {

      console.log(
        '\nNo visible monitoring/error messages detected'
      );
    }

    console.log(
      '\nLogging and Monitoring test completed\n'
    );
  }
);
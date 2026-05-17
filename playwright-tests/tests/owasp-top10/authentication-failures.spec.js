const { test } =
  require('@playwright/test');

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test(
  'Identification and Authentication Failures',
  async ({ page }) => {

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

    // Open login page
    await page.goto(
      'http://localhost:3000/#/login'
    );

    await page.waitForLoadState(
      'networkidle'
    );

    console.log(
      'Login page opened'
    );

    // Invalid credential attempts
    const invalidAttempts = [

      {
        email:
          'admin@test.com',

        password:
          'wrongpass'
      },

      {
        email:
          'test@test.com',

        password:
          '123456'
      },

      {
        email:
          'demo@demo.com',

        password:
          'password'
      }
    ];

    // Perform repeated login attempts
    for (const creds of invalidAttempts) {

      console.log(
        '\nTesting Credentials:'
      );

      console.log(
        'Email:',
        creds.email
      );

      console.log(
        'Password:',
        creds.password
      );

      // Clear fields
      await page.locator('#email')
        .fill('');

      await page.locator('#password')
        .fill('');

      // Fill invalid credentials
      await page.locator('#email')
        .fill(creds.email);

      await page.locator('#password')
        .fill(creds.password);

      // Submit login
      await page.locator(
        '#loginButton'
      ).click();

      console.log(
        'Login submitted'
      );

      await page.waitForLoadState(
        'networkidle'
      );

      // Read current URL
      const currentUrl =
        page.url();

      console.log(
        '\nCurrent URL:'
      );

      console.log(currentUrl);

      // Detect login failure
      if (
        currentUrl.includes(
          '/login'
        )
      ) {

        console.log(
          'Invalid credentials rejected'
        );

      } else {

        console.log(
          'Unexpected login success detected'
        );

        // Logout if logged in
        await page.locator(
          '#navbarAccount'
        ).click();

        await page.locator(
          '#navbarLogoutButton'
        ).click();

        console.log(
          'Logged out successfully'
        );

        await page.waitForLoadState(
          'networkidle'
        );
      }
    }

    // Check brute-force protection
    const loginPageContent =
      await page.content();

    if (
      loginPageContent
        .toLowerCase()
        .includes('too many requests')
    ) {

      console.log(
        '\nBrute-force protection detected'
      );

    } else {

      console.log(
        '\nNo brute-force protection detected'
      );
    }

    console.log(
      '\nAuthentication Failures test completed\n'
    );
  }
);
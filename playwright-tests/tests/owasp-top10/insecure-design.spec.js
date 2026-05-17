const { test } =
  require('@playwright/test');

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test(
  'Insecure Design',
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

    // Weak credential testing
    const weakCredentials = [

      {
        email:
          'admin@juice-sh.op',

        password:
          'admin'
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

    // Test weak passwords
    for (const creds of weakCredentials) {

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

      // Fill credentials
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

      // Detect successful login
      if (
        !currentUrl.includes(
          '/login'
        )
      ) {

        console.log(
          'Weak credential login succeeded'
        );

        console.log(
          'Possible insecure authentication design'
        );

        // Logout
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

      } else {

        console.log(
          'Weak credentials rejected'
        );
      }
    }

    // Direct admin page access test
    await page.goto(
      'http://localhost:3000/#/administration'
    );

    await page.waitForLoadState(
      'networkidle'
    );

    const pageContent =
      await page.content();

    if (
      pageContent.includes(
        'Administration'
      )
    ) {

      console.log(
        '\nAdministration page accessible'
      );

      console.log(
        'Possible insecure access design'
      );

    } else {

      console.log(
        '\nAdministration page protected'
      );
    }

    console.log(
      '\nInsecure Design test completed\n'
    );
  }
);
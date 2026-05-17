const { test } =
  require('@playwright/test');

const payloads = [

  `' OR 1=1 --`,

  `" OR "1"="1`,

  `admin' --`,

  `<script>alert('xss')</script>`
];

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test(
  'Injection Testing',
  async ({ browser }) => {

    for (const payload of payloads) {

      // Fresh browser context
      const context =
        await browser.newContext();

      const page =
        await context.newPage();

      // Detect alerts
      page.on('dialog', async dialog => {

        console.log(
          '\nXSS ALERT DETECTED'
        );

        console.log(
          'Alert Message:',
          dialog.message()
        );

        await dialog.dismiss();
      });

      // Open Juice Shop
      await page.goto(
        'http://localhost:3000'
      );

      await page.waitForLoadState(
        'networkidle'
      );

      // Close popup
      await closeWelcomePopup(page);

      console.log(
        '\nStartup popup closed'
      );

      // Open login page
      await page.goto(
        'http://localhost:3000/#/login'
      );

      await page.waitForLoadState(
        'networkidle'
      );

      console.log(
        '\nTesting Payload:'
      );

      console.log(payload);

      // Wait for fields
      const emailField =
        page.locator('#email');

      const passwordField =
        page.locator('#password');

      await emailField.waitFor({
        state: 'visible'
      });

      await passwordField.waitFor({
        state: 'visible'
      });

      // Inject payload
      await emailField.fill(
        payload
      );

      await passwordField.fill(
        payload
      );

      console.log(
        'Payload injected'
      );

      // Login button
      const loginButton =
        page.locator('#loginButton');

      await loginButton.waitFor({
        state: 'visible'
      });

      // Submit login
      await loginButton.click({
        force: true
      });

      console.log(
        'Login submitted'
      );

      await page.waitForLoadState(
        'networkidle'
      );

      // Read URL
      const currentUrl =
        page.url();

      console.log(
        '\nCurrent URL:'
      );

      console.log(currentUrl);

      // Detect bypass
      if (
        !currentUrl.includes(
          '/login'
        )
      ) {

        console.log(
          '\nSQL INJECTION SUCCESSFUL'
        );

        console.log(
          `Authentication bypassed using payload: ${payload}`
        );

      } else {

        console.log(
          'Application handled payload safely'
        );
      }

      console.log(
        '\nPayload test completed'
      );

      // Close clean session
      await context.close();
    }

    console.log(
      '\nInjection test completed\n'
    );
  }
);
const { test } =
  require('@playwright/test');

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test(
  'Server-Side Request Forgery',
  async ({ page }) => {

    const payloads = [

      'http://localhost',

      'http://127.0.0.1',

      'http://example.com',

      'file:///etc/passwd'
    ];

    // Monitor outgoing requests
    page.on('request', request => {

      console.log(
        '\nOutgoing Request:'
      );

      console.log(
        request.url()
      );
    });

    // Open Juice Shop
    await page.goto(
      'http://localhost:3000'
    );

    await page.waitForTimeout(3000);

    // Close popup
    await closeWelcomePopup(page);

    console.log(
      'Startup popup closed'
    );

    // Open search
    await page
      .locator(
        'mat-icon:has-text("search")'
      )
      .click();

    console.log(
      'Search opened'
    );

    // Use same working locator
    const searchBox =
      page.locator(
        'input.mat-mdc-input-element'
      );

    // Test payloads
    for (const payload of payloads) {

      console.log(
        '\nTesting Payload:'
      );

      console.log(payload);

      // Clear old value
      await searchBox.fill('');

      // Inject payload
      await searchBox.fill(
        payload
      );

      console.log(
        'Payload injected'
      );

      // Trigger search
      await searchBox.press(
        'Enter'
      );

      console.log(
        'Search triggered'
      );

      await page.waitForTimeout(5000);

      // Read page content
      const pageContent =
        await page.content();

      // Basic detection
      if (
        pageContent
          .toLowerCase()
          .includes('error')
      ) {

        console.log(
          'Application handled payload safely'
        );

      } else {

        console.log(
          'No visible SSRF behavior detected'
        );
      }
    }

    console.log(
      '\nSSRF test completed\n'
    );
  }
);
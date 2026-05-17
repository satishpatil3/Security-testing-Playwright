const { test } =
  require('@playwright/test');

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test(
  'Cryptographic Failures',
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

    // Get current URL
    const currentUrl =
      page.url();

    console.log(
      '\nCurrent URL:'
    );

    console.log(currentUrl);

    // Check insecure HTTP usage
    if (
      currentUrl.startsWith(
        'http://'
      )
    ) {

      console.log(
        'Insecure HTTP detected'
      );

    } else {

      console.log(
        'Secure HTTPS detected'
      );
    }

    // Check localStorage for sensitive data
    const localStorageData =
      await page.evaluate(() => {

        return {
          token:
            localStorage.getItem(
              'token'
            ),

          bid:
            localStorage.getItem(
              'bid'
            )
        };
      });

    console.log(
      '\nLocalStorage Data:'
    );

    console.log(localStorageData);

    if (
      localStorageData.token
    ) {

      console.log(
        'Authentication token stored in localStorage'
      );

    } else {

      console.log(
        'No authentication token found'
      );
    }

    console.log(
      '\nCryptographic Failures test completed\n'
    );
  }
);
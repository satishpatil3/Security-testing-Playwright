const { test } =
  require('@playwright/test');

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test(
  'Software Supply Chain Failures',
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

    // Read full page HTML
    const pageContent =
      (
        await page.content()
      ).toLowerCase();

    // Common libraries/frameworks
    // potentially used in Juice Shop
    const libraries = [

      'angular',

      'rxjs',

      'zone.js',

      'ngx',

      'material',

      'mat-',

      'bootstrap',

      'jquery',

      'webpack',

      'socket.io'
    ];

    console.log(
      '\nChecking third-party libraries...\n'
    );

    // Check each library keyword
    for (const lib of libraries) {

      if (
        pageContent.includes(lib)
      ) {

        console.log(
          `${lib} detected`
        );

      } else {

        console.log(
          `${lib} not detected`
        );
      }
    }

    console.log(
      '\nSoftware Supply Chain test completed\n'
    );
  }
);
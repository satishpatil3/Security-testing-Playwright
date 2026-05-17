const { test } =
  require('@playwright/test');

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test(
  'Software and Data Integrity Failures',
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

    // Read page HTML
    const pageContent =
      (
        await page.content()
      ).toLowerCase();

    // Check for inline scripts
    if (
      pageContent.includes(
        '<script'
      )
    ) {

      console.log(
        'Inline script detected'
      );

    } else {

      console.log(
        'No inline scripts detected'
      );
    }

    // Read all script sources
    const scriptSources =
      await page.locator(
        'script'
      ).evaluateAll(elements =>

        elements.map(
          script => script.src
        )
      );

    console.log(
      '\nDetected Script Sources:\n'
    );

    console.log(scriptSources);

    // Check external scripts
    for (const src of scriptSources) {

      if (!src) continue;

      // Detect third-party scripts
      if (
        !src.includes(
          'localhost'
        )
      ) {

        console.log(
          `External script detected: ${src}`
        );

      } else {

        console.log(
          `Local script detected: ${src}`
        );
      }
    }

    // Check integrity attribute
    const integrityScripts =
      await page.locator(
        'script[integrity]'
      ).count();

    console.log(
      '\nScripts using integrity attribute:'
    );

    console.log(
      integrityScripts
    );

    if (
      integrityScripts === 0
    ) {

      console.log(
        'No Subresource Integrity protection detected'
      );

    } else {

      console.log(
        'Subresource Integrity detected'
      );
    }

    console.log(
      '\nIntegrity Failures test completed\n'
    );
  }
);
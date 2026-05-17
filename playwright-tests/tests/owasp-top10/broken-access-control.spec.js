const { test } =
  require('@playwright/test');

const {
  closeWelcomePopup
} = require('../../utils/popup-handler');

test('Broken Access Control', async ({ page }) => {

  // Open admin page directly
  await page.goto(
    'http://localhost:3000/#/administration'
  );

  await page.waitForLoadState(
    'networkidle'
  );

  // Close startup popup
  await closeWelcomePopup(page);

  console.log(
    'Startup popup closed'
  );

  // Read page content
  const pageContent =
    await page.content();

  // Verify access control
  if (
    pageContent.includes(
      'Administration'
    )
  ) {

    console.log(
      'Access control vulnerability found'
    );

  } else {

    console.log(
      'Access properly restricted'
    );
  }

  console.log(
    '\nBroken Access Control test completed\n'
  );
});
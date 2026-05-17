const { test } = require('@playwright/test');
const payloads =require('./payloads');
const { closeWelcomePopup} = require('../../utils/popup-handler');

test('Stored XSS - Support Chat', async ({ page }) => {

  // Detect alert popup
  page.on('dialog', async dialog => {

    console.log('\n==============================');
    console.log(' CHAT STORED XSS FOUND');
    console.log('Alert Message:', dialog.message());
    console.log('==============================\n');

    await dialog.dismiss();
  });

  // OPEN JUICE SHOP

  await page.goto('http://localhost:3000');

  await page.waitForTimeout(3000);

  // Close startup popup
  await closeWelcomePopup(page);

  console.log(' Startup popup closed');

  // OPEN SUPPORT CHAT

  await page.goto('http://localhost:3000/#/chatbot');

  console.log(' Support chat opened');

  await page.waitForTimeout(5000);

  // LOCATE CHAT INPUT

  const chatInput =page.locator('#message-input');

  // Wait until visible
  await chatInput.waitFor({
    state: 'visible'
  });

  // TEST ALL PAYLOADS

  for (const payload of payloads) {
    console.log('Testing Payload:');
    console.log(payload);

    // Clear old message
    await chatInput.fill('');

    // Inject payload
    await chatInput.fill(payload);

    console.log(' Payload entered into chat');

    // Send message
    await chatInput.press('Enter');

    console.log(' Message sent');

    await page.waitForTimeout(5000);

    // CHECK REFLECTION
    const pageContent =await page.content();

    if (
      pageContent.includes('onerror') ||
      pageContent.includes('onload') ||
      pageContent.includes('script')
    ) {
      console.log(' Payload reflected in chat');
    } else {
      console.log(' Payload NOT reflected');
    }

    // Extra wait for alert detection
    await page.waitForTimeout(3000);
  }

  console.log(
    '\n Chat Stored XSS test completed\n'
  );
});
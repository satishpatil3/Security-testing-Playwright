const { test } = require('@playwright/test');
const payloads = require('./payloads');
const {closeWelcomePopup} = require('../../utils/popup-handler');

test('Stored XSS - Feedback Form', async ({ page }) => {

  page.on('dialog', async dialog => {
    console.log(' STORED XSS FOUND');
    console.log(dialog.message());
    await dialog.dismiss();
  });

  await page.goto('http://localhost:3000');

  await page.waitForTimeout(3000);

  await closeWelcomePopup(page);

  // Open feedback page
  await page.goto(
    'http://localhost:3000/#/contact'
  );

  for (const payload of payloads) {

    console.log('\nTesting:', payload);

    // Fill comment
    await page.locator('#comment').fill(payload);

    // Read captcha
    const captchaText =
      await page.locator('#captcha').textContent();

    console.log('Captcha:', captchaText);

    // Solve captcha
    const captchaAnswer = eval(captchaText);

    console.log('Answer:', captchaAnswer);

    // Fill captcha answer
    await page
      .locator('#captchaControl')
      .fill(captchaAnswer.toString());

    // Set rating
    await page
      .locator('input[type="range"]')
      .evaluate(el => {

        el.value = 5;

        el.dispatchEvent(
          new Event('input', { bubbles: true })
        );

        el.dispatchEvent(
          new Event('change', { bubbles: true })
        );
      });

    // Submit form
    await page.locator('#submitButton').click();

    console.log('Form submitted');

    await page.waitForTimeout(3000);
  }

});
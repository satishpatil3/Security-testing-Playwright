const { test } = require('@playwright/test');
const payloads = require('./payloads');
const {closeWelcomePopup} = require('../../utils/popup-handler');

test('Reflected XSS - Search', async ({ page }) => {

  page.on('dialog', async dialog => {

    console.log(' REFLECTED XSS FOUND');
    console.log('Message:', dialog.message());

    await dialog.dismiss();
  });

  await page.goto('http://localhost:3000');

  await page.waitForTimeout(3000);

  await closeWelcomePopup(page);

  // Open search
  await page
    .locator('mat-icon:has-text("search")')
    .click();

  const searchBox =page.locator('input.mat-mdc-input-element');

  for (const payload of payloads) {

    console.log('\nTesting:', payload);

    await searchBox.fill('');

    await searchBox.fill(payload);

    await searchBox.press('Enter');

    await page.waitForTimeout(3000);
  }
});
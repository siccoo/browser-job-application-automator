import { test, expect, chromium } from '@playwright/test';
import { resolve } from 'node:path';

test('FastApply extension detects and fills a job application form', async () => {
  const extensionPath = resolve('dist');
  const context = await chromium.launchPersistentContext('', {
    headless: true,
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`
    ]
  });

  try {
    await context.route('http://127.0.0.1:4174/**', async (route) => {
      const url = new URL(route.request().url());
      const body = `<!doctype html><html><head><title>FastApply Test Job</title></head><body>
        <h1>Frontend Engineer Application</h1>
        <form>
          <label for="name">Full Name</label><input id="name" name="fullName" />
          <label for="email">Email Address</label><input id="email" name="email" type="email" />
          <label for="phone">Phone Number</label><input id="phone" name="phone" type="tel" />
          <label for="location">Location</label><input id="location" name="location" />
          <label for="linkedin">LinkedIn Profile</label><input id="linkedin" name="linkedin" />
          <label for="github">GitHub Profile</label><input id="github" name="github" />
          <label for="portfolio">Portfolio Website</label><input id="portfolio" name="portfolio" />
          <button type="submit">Submit Application</button>
        </form></body></html>`;
      await route.fulfill({ status: 200, contentType: 'text/html', body });
    });

    const [serviceWorker] = await Promise.all([
      context.waitForEvent('serviceworker'),
      context.newPage()
    ]);
    const extensionId = serviceWorker.url().split('/')[2];
    const page = context.pages()[0];
    await page.goto('http://127.0.0.1:4174/');

    await expect(page.locator('#name')).toBeVisible();

    const popup = await context.newPage();
    await popup.goto(`chrome-extension://${extensionId}/popup.html`);
    await expect(popup.getByText(/application field/i)).toBeVisible();
    await popup.getByRole('button', { name: /fill application form/i }).click();

    await expect(page.locator('#name')).toHaveValue('Michael Chilaka');
    await expect(page.locator('#email')).toHaveValue('chilakamichael001@gmail.com');
    await expect(page.locator('#github')).toHaveValue('https://github.com/siccoo/');
    await expect(popup.getByText(/filled 7 field/i)).toBeVisible();
  } finally {
    await context.close();
  }
});

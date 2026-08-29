import { test, expect, chromium } from "@playwright/test";
import { resolve } from "node:path";
import os from "node:os";

test("extension detects and fills a job application form", async () => {
  const extensionPath = resolve("dist");

  const isMacOS = process.platform === "darwin";
  const macOSVersion = isMacOS ? os.release() : "";

  // macOS 12 cannot install the current Playwright Chromium build.
  // Use installed Google Chrome on macOS 12.
  const useSystemChrome =
    process.env.USE_SYSTEM_CHROME === "true" ||
    (isMacOS && macOSVersion.startsWith("21."));

  const browserArgs = [
    `--disable-extensions-except=${extensionPath}`,
    `--load-extension=${extensionPath}`,
  ];

  const context = await chromium.launchPersistentContext("", {
    ...(useSystemChrome ? { channel: "chrome" } : { channel: "chromium" }),

    // Chrome extensions are more reliable in headed mode.
    // Set HEADLESS=true if you specifically want headless mode.
    headless: process.env.HEADLESS === "true",

    args: browserArgs,
  });

  try {
    /*
     * Create a fake job application page.
     *
     * This allows us to test the extension without depending
     * on an external website.
     */
    await context.route("http://127.0.0.1:4174/**", async (route) => {
      const body = `
        <!doctype html>
        <html>
          <head>
            <title>FastApply Test Job</title>
          </head>

          <body>
            <h1>Frontend Engineer Application</h1>

            <form>
              <label for="name">Full Name</label>
              <input
                id="name"
                name="fullName"
                autocomplete="name"
              />

              <label for="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                autocomplete="email"
              />

              <label for="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
              />

              <label for="location">Location</label>
              <input
                id="location"
                name="location"
              />

              <label for="linkedin">LinkedIn Profile</label>
              <input
                id="linkedin"
                name="linkedin"
              />

              <label for="github">GitHub Profile</label>
              <input
                id="github"
                name="github"
              />

              <label for="portfolio">Portfolio Website</label>
              <input
                id="portfolio"
                name="portfolio"
              />

              <button type="submit">
                Submit Application
              </button>
            </form>
          </body>
        </html>
      `;

      await route.fulfill({
        status: 200,
        contentType: "text/html",
        body,
      });
    });

    /*
     * Get the extension service worker.
     */
    let serviceWorker = context.serviceWorkers()[0];

    if (!serviceWorker) {
      serviceWorker = await context.waitForEvent("serviceworker");
    }

    /*
     * Extract the Chrome extension ID.
     */
    const extensionId = serviceWorker.url().split("/")[2];

    expect(extensionId).toBeTruthy();

    /*
     * Open the test job application.
     */
    const page = context.pages()[0] ?? (await context.newPage());

    await page.goto("http://127.0.0.1:4174/");

    await expect(
      page.getByRole("heading", {
        name: "Frontend Engineer Application",
      }),
    ).toBeVisible();

    /*
     * Confirm the form exists before interacting with the extension.
     */
    await expect(page.locator("#name")).toBeVisible();
    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#github")).toBeVisible();

    /*
     * Open the extension popup.
     */
    const popup = await context.newPage();

    await popup.goto(`chrome-extension://${extensionId}/popup.html`);

    /*
     * Verify that the popup loaded correctly.
     */
    await expect(popup.getByText(/application field/i)).toBeVisible();

    /*
     * Click the extension's fill button.
     */
    await popup
      .getByRole("button", {
        name: /fill application form/i,
      })
      .click();

    /*
     * Verify that the extension actually filled the application.
     */
    await expect(page.locator("#name")).toHaveValue("Michael Chilaka");

    await expect(page.locator("#email")).toHaveValue(
      "chilakamichael001@gmail.com",
    );

    await expect(page.locator("#github")).toHaveValue(
      "https://github.com/siccoo/",
    );

    /*
     * Verify that the remaining fields were populated.
     */
    await expect(page.locator("#phone")).not.toHaveValue("");
    await expect(page.locator("#location")).not.toHaveValue("");
    await expect(page.locator("#linkedin")).not.toHaveValue("");
    await expect(page.locator("#portfolio")).not.toHaveValue("");

    /*
     * Verify the popup reports the number of fields filled.
     */
    await expect(popup.getByText(/filled 7 field/i)).toBeVisible();
  } finally {
    await context.close();
  }
});

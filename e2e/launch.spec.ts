import { test, expect } from "@playwright/test";
import { gotoHome, SECTIONS } from "./helpers";
import { apps } from "../src/data/apps";

test.describe("launch page", () => {
  test("every section is on the page", async ({ page }) => {
    await gotoHome(page);
    for (const id of SECTIONS) await expect(page.locator(`#${id}`)).toHaveCount(1);
  });

  test("the journey swaps the app on the phone as you scroll", async ({ page }) => {
    await gotoHome(page);
    const stage = page.locator("#work [aria-hidden='true'].sticky");
    // chapters get different amounts of scroll (more devices, more screenshots),
    // so walk down the pinned section and expect each app in order
    let f = 0;
    for (const app of apps) {
      let seen = false;
      for (; f <= 1 && !seen; f += 0.01) {
        await page.evaluate((f) => {
          const el = document.querySelector("#work > div.relative") as HTMLElement;
          const top = el.getBoundingClientRect().top + window.scrollY;
          window.scrollTo(0, top + f * (el.offsetHeight - window.innerHeight));
        }, f);
        seen = await stage.getByText(app.headline).isVisible();
        if (!seen) await page.waitForTimeout(30);
      }
      await expect(stage.getByText(app.headline)).toBeVisible();
    }
  });

  test("all journey content is available to screen readers", async ({ page }) => {
    await gotoHome(page);
    for (const a of apps) await expect(page.getByRole("heading", { level: 3, name: new RegExp(a.name) })).toHaveCount(1);
  });

  test("Tap to Pay scene ends on Approved", async ({ page }) => {
    await gotoHome(page);
    await page.evaluate(() => {
      const el = document.getElementById("tap-to-pay")!;
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + el.offsetHeight - window.innerHeight);
    });
    await expect(page.locator("#tap-to-pay").getByText("Approved", { exact: true })).toBeVisible();
  });

  test("nav link scrolls to contact", async ({ page }) => {
    await gotoHome(page);
    await page.getByRole("link", { name: "Get in touch" }).click();
    await expect(page.getByRole("heading", { name: /the next one/i })).toBeInViewport({ timeout: 5000 });
  });

  test("contact links are real", async ({ page }) => {
    await gotoHome(page);
    await expect(page.getByRole("link", { name: "Email me" })).toHaveAttribute("href", /^mailto:/);
    await expect(page.getByRole("link", { name: /GitHub/ }).first()).toHaveAttribute("href", /github\.com/);
  });
});

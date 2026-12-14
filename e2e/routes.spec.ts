import { test, expect } from "@playwright/test";
import { gotoHome } from "./helpers";

test.describe("routes & assets", () => {
  test("home renders with no console errors or failed requests", async ({ page }) => {
    const errors: string[] = [];
    const failed: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    page.on("response", (res) => res.status() >= 400 && failed.push(`${res.status()} ${res.url()}`));
    await gotoHome(page);
    // scroll the whole page so every scene renders once
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 700) await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(800);
    expect(errors, "console errors").toEqual([]);
    expect(failed, "failed requests").toEqual([]);
  });

  for (const [from, hash] of [["/about", ""], ["/work", "#work"], ["/experience", "#work"], ["/contact", "#contact"]]) {
    test(`old route ${from} redirects home`, async ({ page }) => {
      await page.goto(from);
      await expect(page).toHaveURL(new RegExp(`/${hash}$`));
    });
  }

  test("unknown route returns a 404 page", async ({ page }) => {
    const res = await page.goto("/definitely-not-a-page");
    expect(res?.status()).toBe(404);
  });

  for (const a of ["/robots.txt", "/sitemap.xml", "/icon", "/opengraph-image"]) {
    test(`${a} is served`, async ({ request }) => {
      expect((await request.get(a)).status()).toBe(200);
    });
  }

  test("metadata: title, description, og image", async ({ page }) => {
    await gotoHome(page);
    await expect(page).toHaveTitle(/Lohit/i);
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect(desc?.length ?? 0).toBeGreaterThan(40);
    expect(await page.locator('meta[property="og:image"]').getAttribute("content")).toBeTruthy();
  });
});

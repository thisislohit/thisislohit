import { test, expect } from "@playwright/test";

test.describe("2.0 toggle", () => {
  test("switches between 1.0 and 2.0", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("group", { name: "Portfolio version" });
    await expect(toggle.getByRole("link", { name: "1.0" })).toHaveAttribute("aria-current", "page");
    await toggle.getByRole("link", { name: "2.0" }).click();
    await expect(page).toHaveURL(/\/v2$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/agentic/i);
    await expect(page.getByRole("heading", { name: /whole restaurant platform/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Zia Pizza/ })).toHaveAttribute("href", "https://www.ziapizza.co.uk/");
    await page.getByRole("group", { name: "Portfolio version" }).getByRole("link", { name: "1.0" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("2.0 has no console errors or failed requests", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    await page.goto("/v2");
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 700) await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(800);
    expect(errors).toEqual([]);
  });
});

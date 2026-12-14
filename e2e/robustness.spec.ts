import { test, expect } from "@playwright/test";
import { gotoHome } from "./helpers";

test.describe("robustness", () => {
  test("works with JavaScript disabled (server-rendered content present)", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/");
    const text = await page.locator("body").innerText();
    expect(text).toMatch(/Lohit/);
    expect(text).toMatch(/Flutter/);
    expect(text).toMatch(/Grafterr POS/);
    await ctx.close();
  });

  test("without WebGL the drawn phone takes over and nothing breaks", async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      // @ts-expect-error -- simulate a browser without WebGL
      HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
        return /webgl/.test(type) ? null : orig.call(this, type as "2d", ...(rest as []));
      };
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await gotoHome(page);
    await expect(page.locator("#top canvas")).toHaveCount(0);
    await expect(page.locator("#top").getByText("Built by")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("window resize mid-scroll keeps the page usable", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await gotoHome(page);
    await page.mouse.wheel(0, 3000);
    await page.setViewportSize({ width: 900, height: 700 });
    await page.waitForTimeout(800);
    await page.setViewportSize({ width: 400, height: 800 });
    await page.waitForTimeout(800);
    expect(errors).toEqual([]);
  });
});

import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { gotoHome, scrollInto, SECTIONS } from "./helpers";

const fmt = (v: { id: string; impact?: string | null; nodes: { target: unknown }[]; help: string }[]) =>
  v.map((x) => `${x.impact} ${x.id}: ${x.help} (${x.nodes.length}) e.g. ${JSON.stringify(x.nodes[0]?.target)}`);

test.describe("accessibility (axe, WCAG A/AA)", () => {
  for (const id of SECTIONS) {
    test(`section #${id}`, async ({ page }) => {
      await gotoHome(page);
      await scrollInto(page, id, 0.5);
      await page.waitForTimeout(800);
      const r = await new AxeBuilder({ page }).include(`#${id}`).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(fmt(r.violations)).toEqual([]);
    });
  }

  test("document has a single h1 and a lang attribute", async ({ page }) => {
    await gotoHome(page);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("reduced motion: content is still all visible", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await gotoHome(page);
    await scrollInto(page, "skills", 0);
    await expect(page.getByRole("heading", { name: "The toolkit." })).toBeVisible();
    await ctx.close();
  });
});

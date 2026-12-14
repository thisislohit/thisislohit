import { test, expect } from "@playwright/test";
import { gotoHome, scrollInto, SECTIONS } from "./helpers";

const SIZES = [
  { name: "phone-small", width: 320, height: 640 },
  { name: "phone", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1280, height: 720 },
  { name: "wide", width: 1920, height: 1080 },
  { name: "short-wide", width: 1280, height: 520 },
];

for (const s of SIZES) {
  test.describe(`${s.name} ${s.width}x${s.height}`, () => {
    test.use({ viewport: { width: s.width, height: s.height } });

    test("no horizontal overflow in any section", async ({ page }) => {
      await gotoHome(page);
      for (const id of SECTIONS) {
        await scrollInto(page, id, 0.5);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(over, `#${id} overflows horizontally`).toBeLessThanOrEqual(1);
      }
    });

    test("journey: the phone fits on screen and the headline does not sit on it", async ({ page }) => {
      await gotoHome(page);
      await scrollInto(page, "work", 0.3);
      const phone = await page.locator("#work [data-phone-screen]").boundingBox();
      expect(phone).not.toBeNull();
      expect(phone!.y + phone!.height, "phone bottom").toBeLessThanOrEqual(s.height + 1);
      expect(phone!.y, "phone top under the nav").toBeGreaterThanOrEqual(48);
    });
  });
}

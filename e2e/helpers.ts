import type { Page } from "@playwright/test";

export const SECTIONS = ["top", "work", "tap-to-pay", "side-project", "skills", "contact"] as const;

// Open the page and wait for the hero to be on screen.
export async function gotoHome(page: Page, path = "/") {
  await page.goto(path);
  await page.getByRole("heading", { level: 1 }).waitFor({ state: "visible" });
}

// Jump (no smooth scroll) to a point `frac` of the way through a section's scroll range.
export async function scrollInto(page: Page, id: string, frac = 0) {
  await page.evaluate(
    ([id, frac]) => {
      const el = document.getElementById(id as string)!;
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + (frac as number) * Math.max(0, el.offsetHeight - window.innerHeight));
    },
    [id, frac] as const,
  );
  await page.waitForTimeout(900);
}

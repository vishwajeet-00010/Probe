import { test, expect } from "@playwright/test";
test("Probe fruit stretches and swaps, and the title ripples without moving controls", async ({
  page,
}) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const fruit = page.getByRole("button", { name: "Change jelly fruit" });
  await expect(fruit).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".opening .j-letter").first()).toBeVisible();
  await page.waitForTimeout(1150);
  await page.screenshot({ path: "test-results/jelly-home.png" });
  const letter = page.locator(".intro-type .j-letter").first();
  await letter.hover();
  await expect
    .poll(() => letter.evaluate((el) => el.getAnimations().length))
    .toBeGreaterThan(0);
  await fruit.click();
  await expect(fruit).toHaveAttribute("data-flavour", "orange");
  const rect = (await fruit.boundingBox())!;
  const x = rect.x + rect.width * 0.5,
    y = rect.y + rect.height * 0.5;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + rect.width * 0.5, y - 18, { steps: 4 });
  await expect
    .poll(() =>
      fruit.evaluate((el) =>
        parseFloat(getComputedStyle(el).getPropertyValue("--pull")),
      ),
    )
    .toBeGreaterThan(0.2);
  await page.mouse.up();
  await expect(fruit).toHaveAttribute("data-flavour", "orange");
  await fruit.press("Enter");
  await expect(fruit).toHaveAttribute("data-flavour", "lime");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: "test-results/jelly-phone.png" });
});
test("Jelly controls keep touch and reduced motion usable across pages", async ({
  browser,
  baseURL,
}) => {
  const ctx = await browser.newContext({
    baseURL,
    reducedMotion: "reduce",
    hasTouch: true,
    isMobile: true,
    viewport: { width: 375, height: 812 },
  });
  try {
    const page = await ctx.newPage();
    for (const route of [
      "/",
      "/login",
      "/guides",
      "/templates",
      "/terms",
      "/forgot-password",
      "/generator",
      "/pricing",
    ]) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const heading = page.getByRole("heading", { level: 1 }).first();
      await expect(heading).toBeVisible();
      const glyph = heading.locator(".j-letter").first();
      await expect(glyph).toBeVisible();
      await glyph.tap();
      expect(await glyph.evaluate((el) => el.getAnimations().length)).toBe(0);
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth),
          route,
        )
        .toBeLessThanOrEqual(375);
      if (route === "/" || route === "/guides") {
        const fruit = page.getByRole("button", { name: "Change jelly fruit" });
        await fruit.tap();
        await expect(fruit).toHaveAttribute("data-flavour", "orange");
      }
      if (route === "/guides" || route === "/login") {
        await page.screenshot({
          path: "test-results/jelly" + route.replace("/", "-") + "-mobile.png",
        });
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.screenshot({
          path: "test-results/jelly" + route.replace("/", "-") + ".png",
        });
        await page.setViewportSize({ width: 375, height: 812 });
      }
    }
  } finally {
    await ctx.close();
  }
});

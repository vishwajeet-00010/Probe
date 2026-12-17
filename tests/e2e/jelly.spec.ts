import { test, expect } from "@playwright/test";
test("touch drag stretches a side fruit without swapping or scrolling", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  try {
    await page.goto("/demo");
    await expect(page.locator(".flip-nav button").first()).toBeEnabled();
    const lemon = page.getByRole("button", { name: "Choose lemon" });
    const box = (await lemon.boundingBox())!;
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    const session = await page.context().newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: x - 105, y: y + 80 }],
    });
    await expect(lemon.locator(".fruit-mini").last()).toBeVisible();
    await page.waitForTimeout(300);
    await page.screenshot({ path: "test-results/touch-stretch.png" });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(lemon.locator(".fruit-mini").last()).toBeHidden();
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await lemon.tap();
    await expect(page.locator(".opening")).toHaveAttribute(
      "data-fruit",
      "lemon",
    );
    const frame = page.locator(".berry-frame");
    await frame.scrollIntoViewIfNeeded();
    await frame.tap();
    await expect(page.locator(".freshness button")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(frame.locator("img").last()).toHaveCSS("opacity", "1");
    await page
      .locator(".tile.freshness")
      .screenshot({ path: "test-results/turned-mobile.png" });
    await frame.tap();
    await expect(frame.locator("img").first()).toHaveCSS("opacity", "1");
  } finally {
    await page.close();
  }
});
test("Fruit selection recolours the panel and dragging produces a directional trail", async ({
  page,
}) => {
  await page.goto("/demo");
  const hero = page.locator(".opening");
  const fruit = hero.getByRole("button", { name: "Change jelly fruit" });
  await expect(page.locator(".flip-nav button").first()).toBeEnabled();
  for (const [kind, colour] of [
    ["strawberry", "rgb(255, 88, 104)"],
    ["kiwi", "rgb(148, 230, 104)"],
    ["lemon", "rgb(255, 218, 53)"],
    ["orange", "rgb(255, 144, 46)"],
  ]) {
    if (kind !== "strawberry")
      await hero.getByRole("button", { name: "Choose " + kind }).click();
    await expect(fruit).toHaveAttribute("data-flavour", kind);
    await expect(hero).toHaveCSS("background-color", colour);
    await page.waitForTimeout(720);
    await page.screenshot({ path: "test-results/flavour-" + kind + ".png" });
    const rect = (await fruit.boundingBox())!;
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2;
    const sign = kind === "kiwi" ? -1 : 1;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(
      x + sign * rect.width * 0.93,
      y - rect.height * 0.29,
      { steps: 8 },
    );
    const last = fruit.locator(".fruit-mini").last();
    await expect(last).toBeVisible();
    await expect
      .poll(async () => sign * ((await last.boundingBox())!.x - x))
      .toBeGreaterThan(rect.width);
    if (kind === "strawberry")
      await page.screenshot({ path: "test-results/berry-stretch.png" });
    await page.mouse.up();
    await expect(last).toBeHidden();
    await expect(fruit).toHaveAttribute("data-flavour", kind);
  }
});
test("Probe fruit stretches and swaps, and the title ripples without moving controls", async ({
  page,
}) => {
  await page.goto("/demo");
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
  await expect(fruit).toHaveAttribute("data-flavour", "kiwi");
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

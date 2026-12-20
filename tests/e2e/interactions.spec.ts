import { expect, test, type Locator } from "@playwright/test";

async function expectCleared(card: Locator) {
  await expect(card).not.toHaveAttribute("data-tracking");
  await expect(card).not.toHaveAttribute("style", /--probe-[xy]/);
}

test("template highlight follows the mouse and clears on exit or reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/templates");
  const cards = page.locator("article[data-spotlight]");
  const first = cards.first();
  const second = cards.nth(1);

  // The exported cards can be visible before React has attached the listeners.
  await expect(async () => {
    await first.hover({ position: { x: 30, y: 30 } });
    await first.hover({ position: { x: 40, y: 40 } });
    await expect(first).toHaveAttribute("data-tracking", "", { timeout: 1000 });
  }).toPass({ timeout: 15000 });
  const x = () =>
    first.evaluate((el) => parseFloat(el.style.getPropertyValue("--probe-x")));
  expect(await x()).toBeLessThan(0.35);
  await first.hover();
  await expect.poll(x).toBeGreaterThan(0.4);
  await expect
    .poll(() => first.evaluate((el) => getComputedStyle(el, "::after").opacity))
    .toBe("1");

  await second.hover();
  await expect(second).toHaveAttribute("data-tracking", "");
  await expectCleared(first);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expectCleared(second);
  await first.hover();
  await expect(first).toHaveCSS("opacity", "1");
  await expectCleared(first);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await second.hover();
  await expect(second).toHaveAttribute("data-tracking", "");
});

test.describe("touch interaction", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });

  test("tapping a template leaves no pointer effects and its link opens normally", async ({
    page,
  }) => {
    await page.goto("/templates");
    const card = page.locator("article[data-spotlight]").first();
    await card.getByRole("heading").tap();
    await expectCleared(card);
    const link = card.getByRole("link", { name: /Preview & download/ });
    const destination = await link.getAttribute("href");
    expect(destination).toMatch(/^\/templates\//);
    await link.tap();
    await expect(page).toHaveURL(destination!);
  });
});

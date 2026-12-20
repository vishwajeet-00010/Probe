import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("camera controls and story lead to the storage simulator", async ({
  page,
}) => {
  test.setTimeout(100000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
  await page.goto("/");
  await expect(page.locator(".intro h1")).toContainText("Reimagined.");
  await expect(page.locator(".stage img")).toHaveAttribute(
    "src",
    "/fridge.webp",
  );
  await expect(page.locator(".fruit-toy, .orchard, .j-letter")).toHaveCount(0);
  const graphics = await page.evaluate(
    () => !!document.createElement("canvas").getContext("webgl2"),
  );
  if (graphics) {
    const stage = page.getByRole("slider", { name: "Rotate refrigerator" });
    await expect(stage).toBeVisible({ timeout: 50000 });
    await stage.press("ArrowRight");
    await expect(stage).toHaveAttribute("aria-valuenow", "10");
    await page.getByRole("button", { name: "Reset fridge rotation" }).click();
    await expect(stage).toHaveAttribute("aria-valuenow", "0");
  }
  await page.getByRole("link", { name: "Explore Probe" }).click();
  await expect(page.locator("#how")).toBeInViewport();
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.getByRole("button", { name: /Respond to an alert/ }).click();
  await expect(page.locator(".sensor-status")).toContainText("Out of range");
  await page.getByRole("link", { name: "Try the simulator" }).click();
  await expect(page.locator("#simulator")).toBeInViewport();
  await page.getByLabel("Storage temperature").fill("5");
  await expect(page.locator(".lab [role=status]")).toContainText(
    "within range",
  );
  await page.getByLabel("Upper alert limit").selectOption("4");
  await expect(page.locator(".lab [role=status]")).toContainText(
    "Temperature alert",
  );
  await page.getByLabel("Days in storage").fill("5");
  await expect(page.locator(".lab [role=status]")).toContainText("Past sample");
  await page.getByRole("button", { name: "Dairy" }).click();
  await expect(page.locator(".lab")).toContainText("Milk");
  await page.locator(".lab .plot button").first().press("Enter");
  await expect(page.locator(".lab .plot button").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByLabel("Storage temperature").fill("9");
  await expect(page.locator(".lab .plot button").last()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".lab .readings")).toContainText("Out of range");
  await page.getByRole("button", { name: "Reset fridge settings" }).click();
  await expect(page.getByLabel("Storage temperature")).toHaveValue("3.2");
  await expect(page.getByLabel("Days in storage")).toHaveValue("1");
  await expect(page.getByLabel("Upper alert limit")).toHaveValue("5");
  await expect(
    page.getByRole("button", { name: "Fruit", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".lab .plot button").last()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Bakeries" }).click();
  await expect(page.locator(".spot a")).toHaveAttribute(
    "href",
    "/templates/cleaning-checklist",
  );
  expect(errors).toEqual([]);
});
test("fallback, accessible names, reduced motion and small screens", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...args: unknown[]) {
        return type.startsWith("webgl")
          ? null
          : Reflect.apply(original, this, [type, ...args]);
      },
    });
  });
  await page.goto("/");
  await expect(page.locator(".stage img")).toHaveJSProperty("complete", true);
  expect(
    await page
      .locator(".stage img")
      .evaluate((img) => (img as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(100);
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect
    .soft(
      results.violations.map((v) => [
        v.id,
        v.nodes.slice(0, 4).map((n) => n.target),
      ]),
    )
    .toEqual([]);
  for (const width of [1024, 768, 430, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 820 });
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth),
        String(width),
      )
      .toBeLessThanOrEqual(width);
  }
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Product" }).click();
  await page.getByRole("link", { name: "Storage simulator" }).click();
  await expect(page.locator("#simulator")).toBeInViewport();
  await page.getByLabel("Storage temperature").fill("9");
  await expect(page.locator(".lab [role=status]")).toContainText(
    "Temperature alert",
  );
});

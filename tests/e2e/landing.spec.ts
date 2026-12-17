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
  await page.goto("/demo");
  const graphics = await page.evaluate(
    () => !!document.createElement("canvas").getContext("webgl2"),
  );
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.getByRole("link", { name: "Explore Probe" }).click();
  await expect(page.locator("#how")).toBeInViewport();
  await expect(page.locator("html")).toHaveClass(/lenis/);
  for (const name of [
    "Freshness",
    "Storage",
    "Inspection",
    "Hygiene",
    "Temperature",
  ]) {
    await button(name).click();
    await expect(button(name)).toHaveAttribute("aria-pressed", "true");
    if (name === "Storage") {
      await expect(page.locator(".ch2 canvas")).toHaveCSS("opacity", "1");
      await expect
        .poll(() =>
          page
            .locator(".ch2 canvas")
            .evaluate((el) => Number(el.getAttribute("data-progress"))),
        )
        .toBeGreaterThan(0.4);
    }
    if (name === "Hygiene") {
      await page.getByRole("button", { name: /Label · Match/ }).click();
      await expect(page.locator(".signal")).toContainText("cleaning procedure");
    }
    const title = page.locator(".chapter[aria-hidden=false] .word");
    const box = await title.boundingBox();
    expect(
      Math.abs(box!.x + box!.width / 2 - page.viewportSize()!.width / 2),
    ).toBeLessThan(10);
  }
  await page.getByRole("link", { name: "Skip sequence" }).click();
  await expect(page.locator(".collection")).toBeInViewport();
  await button("Pause rotation").click();
  if (graphics) {
    const control = page.getByLabel("Rotate produce box");
    await expect(control).toBeVisible({ timeout: 45000 });
    await control.press("ArrowRight");
    await expect(control).toHaveValue("1");
  }
  await button("Lift the lid").click();
  await expect(button("Close the lid")).toHaveAttribute("aria-pressed", "true");
  await button("Next object").click();
  await expect(page.locator(".collection h3")).toHaveText("Digital probe");
  await button("Previous object").click();
  await page
    .locator(".stage")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  if (graphics) {
    const stage = page.getByRole("slider", { name: "Rotate refrigerator" });
    await expect(stage).toBeVisible({ timeout: 50000 });
    await stage.press("ArrowRight");
    await expect(stage).toHaveAttribute("aria-valuenow", "10");
    await page.getByRole("button", { name: "Reset fridge rotation" }).click();
    await expect(stage).toHaveAttribute("aria-valuenow", "0");
  }
  await page.getByLabel("Storage temperature").fill("8");
  await page.getByLabel("Upper alert limit").selectOption("3");
  await page.getByLabel("Days in storage").fill("5");
  await button("Dairy").click();
  await page.locator(".lab .plot button").first().press("Enter");
  await page.getByRole("button", { name: /Reset fridge/ }).click();
  await expect(page.getByLabel("Storage temperature")).toHaveValue("3.2");
  await expect(page.getByLabel("Upper alert limit")).toHaveValue("5");
  await expect(page.getByLabel("Days in storage")).toHaveValue("1");
  await expect(button("Fruit")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".lab .plot button").last()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await button("Simulate excursion").click();
  await expect(page.locator(".alerts")).toContainText("Outside the demo range");
  await button("Open container").click();
  await expect(page.locator(".storage canvas")).toHaveAttribute(
    "data-progress",
    "1",
  );
  await button("Turn the berry").click();
  await expect(page.locator(".berry-frame img").last()).toHaveCSS(
    "opacity",
    "1",
  );
  await expect(page.locator(".berry-frame img").last()).toHaveJSProperty(
    "complete",
    true,
  );
  await page
    .locator(".tile.freshness")
    .screenshot({ path: "test-results/turned.png" });
  await page.locator(".berry-frame").click();
  await expect(button("Turn the berry")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(page.locator(".berry-frame img").first()).toHaveCSS(
    "opacity",
    "1",
  );
  await page
    .locator(".tile.freshness")
    .screenshot({ path: "test-results/whole.png" });
  await page.getByLabel("Worktop cleaned").check();
  await button("Create sample report").click();
  await expect(page.locator(".sample-slip")).toContainText(
    "1 of 3 hygiene checks",
  );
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
  await page.goto("/demo");
  await page.locator(".flip-nav").getByText("Inspection").click();
  await expect(page.locator(".flip-copy")).toContainText("Ready for review");
  await page.locator(".stage").evaluate((el) => el.scrollIntoView());
  await expect(page.locator(".stage img")).toHaveJSProperty("complete", true);
  expect(
    await page
      .locator(".stage img")
      .evaluate((img) => (img as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(100);
  await expect(page.locator(".stage canvas,.model canvas")).toHaveCount(0);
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
  await page.evaluate(() => scrollTo(0, 0));
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Product" }).click();
  await page.getByRole("link", { name: "Storage simulator" }).click();
  await expect(page.locator("#simulator")).toBeInViewport();
  await page.getByLabel("Storage temperature").fill("9");
  await expect(page.locator(".lab [role=status]")).toContainText(
    "Temperature alert",
  );
  await page.getByRole("button", { name: /Reset fridge/ }).click();
  await expect(page.getByLabel("Storage temperature")).toHaveValue("3.2");
});

test("mobile touch controls, reverse frame seeking and landscape navigation", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    await page.goto("/demo");
    const nav = page.locator(".flip-nav");
    await nav.getByText("Storage").tap();
    await expect(nav.getByText("Storage")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const canvas = page.locator(".ch2 canvas");
    const seek = async (p: number) =>
      page.locator("#how").evaluate((el, fraction) => {
        const stage = el.firstElementChild as HTMLElement;
        scrollTo(
          0,
          el.getBoundingClientRect().top +
            scrollY +
            (el.clientHeight - stage.offsetHeight) * fraction,
        );
      }, p);
    await seek(0.5);
    await expect(canvas).toHaveAttribute("data-frame", "95");
    await seek(0.36);
    await expect
      .poll(() =>
        canvas.evaluate((el) => Number(el.getAttribute("data-frame"))),
      )
      .toBeLessThan(15);
    await seek(0.5);
    await expect(canvas).toHaveAttribute("data-frame", "95");
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(page.locator(".journey")).toHaveClass(/still-film/);
    await nav.getByText("Hygiene").tap();
    await expect(page.locator(".flip-copy")).toContainText(
      "Check every surface",
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".journey")).not.toHaveClass(/still-film/);
    await page.evaluate(() => scrollTo(0, 0));
    await page.getByRole("button", { name: "Pause motion" }).tap();
    await expect(page.locator(".journey")).toHaveClass(/still-film/);
    await nav.getByText("Inspection").tap();
    await expect(page.locator(".flip-copy")).toContainText("Ready for review");
  } finally {
    await page.close();
  }
});

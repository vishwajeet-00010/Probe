import { test, expect, type Page, type Locator } from "@playwright/test";

async function center(item: Locator) {
  const b = (await item.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, width: b.width };
}
async function move(page: Page, from: Locator, x: number, y: number) {
  const pos = await center(from);
  await page.mouse.move(pos.x, pos.y);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 10 });
  await page.mouse.up();
}
test("idle cycle, pause, taps, directed pulls, independent swaps and merges", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.setViewportSize({ width: 1440, height: 850 });
  await page.goto("/");
  const lead = page.locator(".orch-lead");
  await expect(lead).toHaveAttribute("data-flavour", "strawberry");
  await page.evaluate(() => document.fonts.ready);
  await expect(lead).toHaveAttribute("data-flavour", "orange", {
    timeout: 6000,
  });
  await page.getByRole("button", { name: "Pause motion" }).click();
  await page.waitForTimeout(2800);
  await expect(lead).toHaveAttribute("data-flavour", "orange");
  await lead.click();
  await expect(lead).toHaveAttribute("data-flavour", "kiwi");
  await page.getByRole("textbox").fill("strawberry");
  await page.getByRole("textbox").press("Enter");
  await expect(lead).toHaveAttribute("data-flavour", "strawberry");
  await page.getByRole("button", { name: "Play motion" }).click();
  await page.waitForTimeout(880);
  await page.screenshot({ path: info.outputPath("strawberry.png") });
  const p = await center(lead);
  await move(page, lead, p.x + 26, p.y - 4);
  await expect(lead).toHaveAttribute("data-flavour", "strawberry");
  const minis = page.locator(".orch-mini");
  await expect(minis).toHaveCount(0);
  await move(page, lead, p.x + 455, p.y - 40);
  await expect(minis).toHaveCount(1);
  await page.getByRole("button", { name: "Swap", exact: true }).click();
  await expect(minis.first()).toHaveAccessibleName("Mini Orange 1");
  await move(page, lead, p.x - 460, p.y + 84);
  await expect(minis).toHaveCount(2);
  await page.waitForTimeout(850);
  await page.screenshot({ path: info.outputPath("split.png") });
  await expect(lead).toHaveAttribute("data-flavour", "strawberry");
  await move(page, minis.first(), p.x, p.y);
  await expect(minis).toHaveCount(1);
  await minis.first().click();
  await page.getByRole("button", { name: "Merge", exact: true }).click();
  await expect(minis).toHaveCount(0);
  await lead.press("s");
  await expect(minis).toHaveCount(1);
  await minis.first().press("Delete");
  await expect(minis).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("phone drag, tap, menu, carousel and reversing the pinned scene", async ({
  browser,
  baseURL,
}, info) => {
  const page = await browser.newPage({
    baseURL,
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  try {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const lead = page.locator(".orch-lead"),
      minis = page.locator(".orch-mini");
    await page.getByRole("button", { name: "Pause motion" }).tap();
    const p = await center(lead);
    const cdp = await page.context().newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd",
      x = 0,
      y = 0,
    ) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    await touch("touchStart", p.x, p.y);
    await touch("touchMove", p.x + 126, p.y - 127);
    await touch("touchEnd");
    await expect(minis).toHaveCount(1);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    const mini = await center(minis.first());
    await touch("touchStart", mini.x, mini.y);
    await touch("touchMove", p.x, p.y);
    await touch("touchEnd");
    await expect(minis).toHaveCount(0);
    await lead.tap();
    await expect(lead).toHaveAttribute("data-flavour", "orange");
    await page.screenshot({ path: info.outputPath("phone.png") });
    await page.getByRole("button", { name: "Open menu" }).tap();
    await page.getByRole("link", { name: "Daily checks" }).tap();
    await expect(page.locator(".orchard")).toHaveAttribute("data-step", "1");
    await page.getByRole("button", { name: "Next fruit" }).tap();
    await expect(lead).toHaveAttribute("data-flavour", "kiwi");
    await lead.scrollIntoViewIfNeeded();
    await page
      .locator("#team")
      .evaluate((e) => e.scrollIntoView({ block: "start" }));
    const button = (s: string) => page.getByRole("button", { name: s });
    for (const step of [
      "Share the checks.",
      "Bring it together.",
      "Share the checks.",
      "Plan the round.",
    ]) {
      await button(step).tap();
      await expect(button(step)).toHaveAttribute("aria-current", "step");
    }
    await button("Not yet").tap();
    await expect(page.locator(".orch-sample")).toContainText("left open");
    await button("Try again").tap();
    await button("Record check").tap();
    await expect(page.locator(".orch-sample")).toContainText("recorded");
    await button("How do I play with the fruit?").tap();
    await expect(button("How do I play with the fruit?")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  } finally {
    await page.close();
  }
});
test("fallback, reduced motion, section order and narrow viewports", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...opts: unknown[]) {
        return type === "webgl2"
          ? null
          : Reflect.apply(original, this, [type, ...opts]);
      },
    });
  });
  await page.goto("/");
  await expect(page.locator(".orchard")).toHaveAttribute("data-still", "");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1920, 960],
    [1366, 768],
    [768, 1024],
    [390, 844],
    [320, 660],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => scrollTo(0, 0));
    const ui = await page.locator(".orch-swap").boundingBox();
    expect(ui!.y + ui!.height).toBeLessThanOrEqual(height);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: info.outputPath("fallback-" + width + ".png"),
    });
  }
  await page.setViewportSize({ width: 1366, height: 768 });
  const steps = page.locator("[data-stop]");
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 5, 2, 1, 0]) {
    await steps.nth(n).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(page.locator(".orchard")).toHaveAttribute(
      "data-step",
      String(n),
    );
    await page.screenshot({ path: info.outputPath("step-" + n + ".png") });
  }
  await expect(page.locator(".orch-lead")).toHaveAttribute(
    "data-flavour",
    "strawberry",
  );
});

test("wheel direction, pull stretch, the six-mini limit and sound", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  const lead = page.locator(".orch-lead");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".orchard")).toHaveAttribute("data-rendered", "");
  const before = Number(await lead.getAttribute("data-kind"));
  await page.mouse.move(168, 270);
  await page.mouse.wheel(0, 90);
  await expect(lead).toHaveAttribute("data-kind", String((before + 1) % 6));
  await page.waitForTimeout(245);
  await page.mouse.wheel(0, -90);
  await expect(lead).toHaveAttribute("data-kind", String(before));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.getByRole("button", { name: "Turn sound on" }).click();
  await page.getByRole("button", { name: "Mute sound" }).click();
  const pos = await center(lead);
  await page.mouse.move(pos.x, pos.y);
  await page.mouse.down();
  await page.mouse.move(pos.x + pos.width * 1.17, pos.y - 86, { steps: 14 });
  await expect(page.locator(".orch-thread")).toBeVisible();
  await page.waitForTimeout(380);
  await page.screenshot({ path: info.outputPath("pull.png") });
  await page.mouse.up();
  for (let i = 0; i < 6; i++) await lead.press("s");
  await expect(page.locator(".orch-mini")).toHaveCount(6);
  await expect(page.locator(".orch-hint")).toContainText("Six minis");
  await page.getByRole("button", { name: "Merge", exact: true }).click();
  await expect(page.locator(".orch-mini")).toHaveCount(5);
});

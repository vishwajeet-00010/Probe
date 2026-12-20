import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("local Firebase owner creates a business and logs an excursion", async ({
  page,
  baseURL,
}) => {
  test.skip(
    baseURL !== "http://127.0.0.1:3000",
    "Requires the local emulator launcher",
  );
  test.setTimeout(180000);
  await page.goto("/signup");
  await expect(page.getByText(/Local Firebase test workspace/)).toBeVisible();
  const email = `owner-${randomUUID()}@example.test`;
  const password = randomUUID();
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await page
    .getByRole("button", { name: "Verify local test account" })
    .click({ timeout: 20000 });
  await page
    .getByLabel("Business name")
    .fill("Probe test café", { timeout: 15000 });
  await page.getByRole("button", { name: "Create my business" }).click();
  await expect(
    page.getByRole("heading", { name: "Today at a glance" }),
  ).toBeVisible();
  await page.goto("/app/equipment");
  await page.getByRole("button", { name: "Add equipment" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Sample fridge");
  await page.getByLabel("Location", { exact: true }).fill("Test kitchen");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto("/app/dashboard");
  await page.getByRole("button", { name: "Add record" }).click();
  await page
    .locator('select[name="equipmentId"]')
    .selectOption({ label: "Sample fridge" });
  await page.getByLabel(/Reading/).fill("9");
  await page.getByRole("button", { name: "Save record" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(/Sample fridge: out of range/i)).toBeVisible();
  await expect(page.locator(".overview-grid .readings")).toContainText(
    "Out of range",
  );
  await page.getByLabel("History period").selectOption("1");
  await expect(page.getByLabel("Equipment history")).toHaveValue(/.+/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByRole("heading", { name: "Kitchen overview" }),
  ).toBeVisible();
  await page.waitForTimeout(900);
  await page.screenshot({ path: "test-results/dashboard-phone.png" });
  expect
    .soft(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(390);
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: "test-results/dashboard.png" });
  for (const route of [
    "logs",
    "equipment",
    "checklists",
    "issues",
    "suppliers",
    "reports",
    "team",
    "notifications",
    "audit",
    "settings/business",
    "settings/limits",
    "settings/notifications",
    "settings/billing",
    "onboarding",
  ]) {
    await page.goto("/app/" + route);
    await expect(page.locator(".shell main h1").first()).toBeVisible();
    if (route === "issues") {
      await page.getByLabel("Toggle dark mode").click();
      await page.waitForTimeout(900);
      await page.screenshot({ path: "test-results/issues.png" });
    }
    await page.setViewportSize({ width: 375, height: 812 });
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth),
        route,
      )
      .toBeLessThanOrEqual(375);
    await page.setViewportSize({ width: 1440, height: 940 });
    await expect(page.getByText("We couldn’t load this workspace")).toHaveCount(
      0,
    );
  }
  const signOut = async () => {
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);
  };
  await signOut();
  const field = page.getByLabel("Email address", { exact: true });
  await field.click();
  const suggestion = page.getByRole("option", { name: email });
  await expect(suggestion).toBeVisible();
  await field.press("Escape");
  await expect(suggestion).toHaveCount(0);
  await field.click();
  await page.getByRole("button", { name: "Forget " + email }).click();
  await expect(suggestion).toHaveCount(0);
  await field.fill(email);
  const secret = page.getByLabel("Password", { exact: true });
  await secret.fill("deliberately-wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: /firebase/i }),
  ).toBeVisible();
  await field.click();
  await expect(suggestion).toHaveCount(0);
  await secret.fill(password);
  // A final dashboard assertion alone would miss transient sign-in panels.
  const loadingCopy = await page.evaluateHandle(() => {
    const messages: string[] = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          const text = node.textContent ?? "";
          if (
            /Opening your workspace|Checking your account|Loading your records/.test(
              text,
            )
          )
            messages.push(text);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return { messages, observer };
  });
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { name: "Today at a glance" }),
  ).toBeVisible();
  expect(
    await loadingCopy.evaluate(({ messages, observer }) => {
      observer.disconnect();
      return messages;
    }),
  ).toEqual([]);
  await loadingCopy.dispose();
  await signOut();
  await page.reload();
  await field.click();
  await expect(suggestion).toBeVisible();
  await field.press("ArrowDown");
  await field.press("Enter");
  await expect(field).toHaveValue(email);
  await expect(secret).toBeFocused();
  await expect(secret).toHaveValue("");
  await page.getByLabel("Remember email on this device").uncheck();
  await secret.fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await signOut();
  await field.click();
  await expect(suggestion).toHaveCount(0);
});

test("anonymous sessions are redirected from protected routes", async ({
  page,
  baseURL,
}) => {
  test.skip(
    baseURL !== "http://127.0.0.1:3000",
    "Requires local emulator launcher",
  );
  await page.goto("/app/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});

test("touch email suggestions work with motion reduced and WebGL unavailable", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 360, height: 740 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => {
      localStorage.setItem(
        "probe.recent-emails.v1",
        JSON.stringify(["sam@example.test", "jo@example.test"]),
      );
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = new Proxy(original, {
        apply(target, node, args) {
          return args[0] === "webgl2"
            ? null
            : Reflect.apply(target, node, args);
        },
      });
    });
    await page.goto("/login");
    await expect(
      page.getByRole("heading", { name: "Welcome back." }),
    ).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);
    const field = page.getByLabel("Email address");
    await field.tap();
    await page.getByRole("option", { name: "jo@example.test" }).tap();
    await expect(field).toHaveValue("jo@example.test");
    await field.tap();
    await page.getByRole("button", { name: "Forget jo@example.test" }).tap();
    await expect(field).toHaveValue("");
    await expect(page.getByRole("option")).toHaveCount(1);
    await expect(page.getByRole("option")).toHaveText("sam@example.test");
  } finally {
    await context.close();
  }
});

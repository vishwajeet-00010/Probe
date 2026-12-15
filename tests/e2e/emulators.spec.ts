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
  await page
    .getByLabel("Email address")
    .fill(`owner-${randomUUID()}@example.test`);
  await page.getByLabel("Password", { exact: true }).fill(randomUUID());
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
  await page.screenshot({ path: "test-results/dashboard-phone.png" });
  expect
    .soft(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(390);
  await page.setViewportSize({ width: 1440, height: 940 });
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
    await expect(page.getByText("We couldn’t load this workspace")).toHaveCount(
      0,
    );
  }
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

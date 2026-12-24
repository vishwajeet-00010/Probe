import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ErrorCode,
  PurchasesError,
  type Package,
} from "@revenuecat/purchases-js";
import {
  billingConfigured,
  entitledPlan,
  loadCatalog,
  purchasePlan,
  testStore,
} from "@/lib/billing";

const sdk = vi.hoisted(() => ({
  getAppUserId: vi.fn(() => "workspace"),
  changeUser: vi.fn(),
  getCustomerInfo: vi.fn(),
  getOfferings: vi.fn(),
  purchase: vi.fn(),
}));
vi.mock("@revenuecat/purchases-js", () => ({
  Purchases: { isConfigured: () => true, getSharedInstance: () => sdk },
  ErrorCode: { UserCancelledError: 1, ConfigurationError: 23 },
  PurchasesError: class extends Error {},
}));

function pkg(
  id: string,
  period = id === "plus" ? "P1M" : "P1Y",
  cents = id === "plus" ? 499 : 4999,
) {
  return {
    product: {
      presentedOfferingContext: { offeringIdentifier: id },
      normalPeriodDuration: period,
      currentPrice: { currency: "USD", amountMicros: cents * 10_000 },
    },
  } as Package;
}
const info = (...ids: string[]) => ({
  entitlements: {
    active: Object.fromEntries(ids.map((id) => [id, { isSandbox: true }])),
  },
});

describe("RevenueCat billing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("PROBE_BILLING_PUBLIC_KEY", "test_fixture");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });
  it("skips the SDK if billing is disabled", async () => {
    vi.stubEnv("PROBE_BILLING_PUBLIC_KEY", "");
    expect(billingConfigured()).toBe(false);
    expect(await entitledPlan("workspace")).toBe("Free");
    expect(await loadCatalog("workspace")).toEqual({});
    expect(sdk.getOfferings).not.toHaveBeenCalled();
    expect(sdk.getCustomerInfo).not.toHaveBeenCalled();
  });
  it("selects only Plus monthly and Pro yearly at the configured USD prices", async () => {
    const monthly = pkg("plus");
    const yearly = pkg("pro");
    sdk.getOfferings.mockResolvedValueOnce({
      current: { availablePackages: [monthly] },
      all: {
        plus: { availablePackages: [pkg("plus", "P1Y"), monthly] },
        pro: { availablePackages: [pkg("pro", "P1M"), yearly] },
        other: { availablePackages: [pkg("other")] },
      },
    });
    expect(await loadCatalog("workspace")).toEqual({
      Plus: monthly,
      Pro: yearly,
    });
    for (const mismatch of [
      monthly,
      pkg("pro", "P1M"),
      pkg("pro", "P1Y", 5999),
    ]) {
      await expect(purchasePlan("workspace", "Pro", mismatch)).rejects.toThrow(
        /match/,
      );
    }
    expect(sdk.purchase).not.toHaveBeenCalled();
  });
  it("changes SDK identity for another workspace and prioritizes Pro", async () => {
    sdk.getCustomerInfo.mockResolvedValueOnce(info("plus", "pro"));
    expect(await entitledPlan("second")).toBe("Pro");
    expect(sdk.changeUser).toHaveBeenCalledWith("second");
  });
  it.each(["Plus", "Pro"] as const)(
    "confirms %s and omits email from test checkout",
    async (plan) => {
      expect(testStore()).toBe(true);
      const selected = pkg(plan.toLowerCase());
      sdk.purchase.mockResolvedValueOnce({
        customerInfo: info(plan.toLowerCase()),
      });
      expect(
        await purchasePlan("workspace", plan, selected, "owner@example.test"),
      ).toBe(plan);
      expect(sdk.purchase).toHaveBeenCalledWith({
        rcPackage: selected,
        customerEmail: undefined,
      });
      sdk.purchase.mockResolvedValueOnce({
        customerInfo: info(plan === "Plus" ? "pro" : "plus"),
      });
      await expect(purchasePlan("workspace", plan, selected)).rejects.toThrow(
        /pending/,
      );
    },
  );
  it("distinguishes a cancelled checkout from a failed one", async () => {
    sdk.purchase.mockRejectedValueOnce(
      Object.assign(Object.create(PurchasesError.prototype), {
        errorCode: ErrorCode.UserCancelledError,
      }),
    );
    expect(await purchasePlan("workspace", "Pro", pkg("pro"))).toBeNull();
    sdk.purchase.mockRejectedValueOnce(new Error("Failed"));
    await expect(purchasePlan("workspace", "Pro", pkg("pro"))).rejects.toThrow(
      "Failed",
    );
  });
  it("ignores sandbox entitlements in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PROBE_BILLING_PUBLIC_KEY", "rcb_fixture");
    sdk.getCustomerInfo.mockResolvedValueOnce(info("plus", "pro"));
    expect(await entitledPlan("workspace")).toBe("Free");
  });
});

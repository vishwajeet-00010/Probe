"use client";
/**
 * Billing via RevenueCat Web Billing (no server of our own). The RevenueCat
 * appUserId is the organizationId, so one Owner purchase covers the whole team
 * on web, iOS and Android. Entitlement identifiers: "plus" and "pro".
 *
 * Limitation (documented): Firestore rules cannot see RevenueCat, so plan
 * limits are enforced in the apps. Move to Blaze + the RevenueCat Firebase
 * extension to enforce them in security rules.
 */
import {
  ErrorCode,
  Purchases,
  PurchasesError,
  type CustomerInfo,
  type Package,
} from "@revenuecat/purchases-js";

import { paidPlans, type PaidPlan, type Plan } from "./plans";
export type { PaidPlan, Plan } from "./plans";
export type Catalog = Partial<Record<PaidPlan, Package>>;
const apiKey = () => process.env.PROBE_BILLING_PUBLIC_KEY ?? "";

export const billingConfigured = () => Boolean(apiKey());
export const testStore = () => apiKey().startsWith("test_");

async function purchases(organizationId: string) {
  if (!billingConfigured() || !organizationId.trim())
    throw new Error("Billing needs a configured store and a workspace.");
  if (!Purchases.isConfigured())
    return Purchases.configure({ apiKey: apiKey(), appUserId: organizationId });
  const shared = Purchases.getSharedInstance();
  if (shared.getAppUserId() !== organizationId)
    await shared.changeUser(organizationId);
  return shared;
}

function planFrom(info: CustomerInfo): Plan {
  const active = info.entitlements.active;
  for (const plan of ["Pro", "Plus"] as const) {
    const entitlement = active[plan.toLowerCase()];
    if (
      entitlement &&
      (process.env.NODE_ENV !== "production" || !entitlement.isSandbox)
    )
      return plan;
  }
  return "Free";
}

export async function entitledPlan(organizationId: string): Promise<Plan> {
  if (!billingConfigured()) return "Free";
  return planFrom(await (await purchases(organizationId)).getCustomerInfo());
}

function matchesPlan(plan: (typeof paidPlans)[number], pkg: Package) {
  const product = pkg.product;
  return (
    product.presentedOfferingContext.offeringIdentifier === plan.id &&
    product.normalPeriodDuration === plan.period &&
    product.currentPrice.currency === "USD" &&
    product.currentPrice.amountMicros === plan.cents * 10_000
  );
}

/** Never substitute the current offering for a missing plan. */
export async function loadCatalog(organizationId: string): Promise<Catalog> {
  if (!billingConfigured()) return {};
  const sdk = await purchases(organizationId);
  const offerings = await sdk.getOfferings().catch((error) => {
    if (
      testStore() &&
      error instanceof PurchasesError &&
      error.errorCode === ErrorCode.ConfigurationError
    )
      return null;
    throw error;
  });
  if (!offerings) return {};
  const catalog: Catalog = {};
  for (const plan of paidPlans) {
    const offering = offerings.all[plan.id];
    if (!offering) continue;
    const pkg = offering.availablePackages.find((item) =>
      matchesPlan(plan, item),
    );
    if (pkg) catalog[plan.name] = pkg;
  }
  return catalog;
}

/** Purchase the exact package whose price was shown to the owner. */
export async function purchasePlan(
  organizationId: string,
  plan: PaidPlan,
  rcPackage: Package,
  email?: string,
): Promise<Plan | null> {
  const selected = paidPlans.find((item) => item.name === plan);
  if (!selected || !matchesPlan(selected, rcPackage))
    throw new Error("This package does not match the selected plan.");
  const p = await purchases(organizationId);
  try {
    const { customerInfo } = await p.purchase({
      rcPackage,
      customerEmail: testStore() ? undefined : email,
    });
    const confirmed = planFrom(customerInfo);
    if (
      !customerInfo.entitlements.active[plan.toLowerCase()] ||
      confirmed === "Free"
    )
      throw new Error(
        "Purchase received. Access is pending. Refresh your plan before trying again.",
      );
    return confirmed;
  } catch (e) {
    if (
      e instanceof PurchasesError &&
      e.errorCode === ErrorCode.UserCancelledError
    )
      return null;
    throw e;
  }
}

export async function managementUrl(organizationId: string) {
  if (!billingConfigured()) return null;
  const info = await (await purchases(organizationId)).getCustomerInfo();
  return info.managementURL;
}

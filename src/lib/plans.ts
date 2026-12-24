export const paidPlans = [
  {
    name: "Plus",
    id: "plus",
    period: "P1M",
    interval: "month",
    cents: 499,
  },
  {
    name: "Pro",
    id: "pro",
    period: "P1Y",
    interval: "year",
    cents: 4999,
  },
] as const;

export type PaidPlan = (typeof paidPlans)[number]["name"];
export type Plan = "Free" | PaidPlan;
export const planFeatures = [
  "Unlimited equipment and users",
  "Multiple sites",
  "Inspection packs",
  "Expiring share links",
];

export function planPrice(plan: (typeof paidPlans)[number]) {
  return "$" + (plan.cents / 100).toFixed(2) + " / " + plan.interval;
}

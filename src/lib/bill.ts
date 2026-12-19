export const BILL_PAYMENT_METHOD_IDS = ["cash", "card"] as const;

export type BillPaymentMethodId = (typeof BILL_PAYMENT_METHOD_IDS)[number];

export interface BillPaymentOption {
  id: BillPaymentMethodId;
  label: string;
  description: string;
  telegramLabel: string;
}

export const BILL_PAYMENT_OPTIONS: BillPaymentOption[] = [
  {
    id: "cash",
    label: "Կանխիկ",
    description: "Մատուցողը կբերի հաշիվը կանխիկ վճարման համար",
    telegramLabel: "Կանխիկ",
  },
  {
    id: "card",
    label: "Քարտով՝ POS տերմինալով",
    description: "POS տերմինալը կբերվի ձեր սեղան",
    telegramLabel: "Քարտով՝ POS տերմինալով",
  },
];

export const DEFAULT_BILL_PAYMENT_METHOD: BillPaymentMethodId = "cash";

export function isBillPaymentMethodId(
  value: unknown,
): value is BillPaymentMethodId {
  return (
    typeof value === "string" &&
    (BILL_PAYMENT_METHOD_IDS as readonly string[]).includes(value)
  );
}

export function billPaymentOption(id: BillPaymentMethodId) {
  return (
    BILL_PAYMENT_OPTIONS.find((option) => option.id === id) ??
    BILL_PAYMENT_OPTIONS[0]
  );
}

export function billPaymentLabel(id: BillPaymentMethodId) {
  return billPaymentOption(id).label;
}

/**
 * Accepts the short ids ("cash" / "card") as well as the Armenian labels and
 * a few common aliases, so the API stays forgiving for external callers.
 */
export function normalizeBillPaymentMethod(
  value: unknown,
): BillPaymentMethodId | null {
  if (isBillPaymentMethodId(value)) return value;
  if (typeof value !== "string") return null;

  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;

  if (
    normalized === "cash" ||
    normalized === "կանխիկ" ||
    normalized === "наличные"
  ) {
    return "cash";
  }

  if (
    normalized === "card" ||
    normalized === "pos" ||
    normalized === "pos terminal" ||
    normalized === "card/pos" ||
    normalized.includes("pos") ||
    normalized.startsWith("քարտ") ||
    normalized.startsWith("карт")
  ) {
    return "card";
  }

  return null;
}

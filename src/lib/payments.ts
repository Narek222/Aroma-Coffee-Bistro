export const PAYMENT_METHOD_IDS = ["cash", "card", "online"] as const;

export type PaymentMethodId = (typeof PAYMENT_METHOD_IDS)[number];

export interface PaymentMethodOption {
  id: PaymentMethodId;
  label: string;
  description: string;
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: "cash",
    label: "Կանխիկ",
    description: "Վճարումը սեղանին՝ մատուցելիս",
  },
  {
    id: "card",
    label: "Քարտով՝ տեղում",
    description: "POS տերմինալը կբերեն ձեր սեղան",
  },
  {
    id: "online",
    label: "Օնլայն վճարում",
    description: "Անվտանգ դեմո վճարում",
  },
];

export const DEFAULT_PAYMENT_METHOD: PaymentMethodId = "cash";

export const PAYMENT_NOTE_PREFIX = "Վճարում՝";

export function isPaymentMethodId(value: unknown): value is PaymentMethodId {
  return (
    typeof value === "string" &&
    (PAYMENT_METHOD_IDS as readonly string[]).includes(value)
  );
}

export function paymentMethodLabel(id: PaymentMethodId) {
  return (
    PAYMENT_METHODS.find((method) => method.id === id)?.label ??
    PAYMENT_METHODS[0].label
  );
}

/**
 * The demo Supabase schema has no dedicated payment column, so the chosen
 * method is appended to the existing free-form order note.
 */
export function appendPaymentToNote(note: string, id: PaymentMethodId) {
  const payment = `${PAYMENT_NOTE_PREFIX} ${paymentMethodLabel(id)}`;
  const clean = note.trim();

  if (!clean) return payment;
  if (clean.includes(payment)) return clean;

  return `${clean} · ${payment}`;
}

export function splitOrderNote(note: string) {
  const segments = note
    .split(" · ")
    .map((part) => part.trim())
    .filter(Boolean);

  const paymentSegment = segments.find((part) =>
    part.startsWith(PAYMENT_NOTE_PREFIX),
  );

  return {
    kitchenNote: segments
      .filter((part) => part !== paymentSegment)
      .join(" · "),
    paymentLabel: paymentSegment
      ? paymentSegment.slice(PAYMENT_NOTE_PREFIX.length).trim()
      : null,
  };
}

export function paymentMethodFromNote(note: string): PaymentMethodId | null {
  const { paymentLabel } = splitOrderNote(note);
  if (!paymentLabel) return null;

  const match = PAYMENT_METHODS.find(
    (method) => method.label === paymentLabel,
  );
  return match?.id ?? null;
}

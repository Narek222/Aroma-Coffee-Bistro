"use client";

import { useEffect, useState } from "react";
import {
  Banknote,
  Check,
  CreditCard,
  Loader2,
  MapPin,
  ReceiptText,
  X,
} from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { useCafe } from "@/components/cafe-provider";
import {
  BILL_PAYMENT_OPTIONS,
  DEFAULT_BILL_PAYMENT_METHOD,
  type BillPaymentMethodId,
} from "@/lib/bill";
import { getDictionary } from "@/lib/translations";
import { cn } from "@/lib/utils";

const PAYMENT_ICONS = {
  cash: Banknote,
  card: CreditCard,
} as const;

interface RequestBillDialogProps {
  open: boolean;
  table: string;
  onClose: () => void;
  onSuccess: (method: BillPaymentMethodId) => void;
}

export function RequestBillDialog({
  open,
  table,
  onClose,
  onSuccess,
}: RequestBillDialogProps) {
  const { locale } = useCafe();
  const t = getDictionary(locale);
  const [paymentMethod, setPaymentMethod] = useState<BillPaymentMethodId>(
    DEFAULT_BILL_PAYMENT_METHOD,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPaymentMethod(DEFAULT_BILL_PAYMENT_METHOD);
    setSubmitting(false);
    setError(null);
  }, [open]);

  async function handleConfirm() {
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/request-bill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableNumber: table, paymentMethod }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error ?? t.bill.error);
      }

      onSuccess(paymentMethod);
      onClose();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : t.bill.error,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Sheet open={open} onClose={onClose} labelledBy="request-bill-title">
      <div className="relative px-5 pb-[max(1.4rem,env(safe-area-inset-bottom))] pt-2.5">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-espresso/15 lg:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold/12 text-gold ring-1 ring-inset ring-gold/20">
              <ReceiptText size={20} strokeWidth={1.9} />
            </span>
            <div>
              <p className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-gold">
                {t.header.tableLabel} #{table}
              </p>
              <h2
                id="request-bill-title"
                className="mt-1 font-display text-[23px] font-semibold leading-none text-espresso"
              >
                {t.bill.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-espresso/[0.06] text-espresso/45 transition hover:bg-espresso/10 hover:text-espresso"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mt-3.5 text-[11px] leading-relaxed text-espresso/50">
          {t.bill.description}
        </p>

        <div
          role="radiogroup"
          aria-label={t.bill.paymentGroupAria}
          className="mt-4 space-y-2"
        >
          {BILL_PAYMENT_OPTIONS.map((option) => {
            const Icon = PAYMENT_ICONS[option.id];
            const active = paymentMethod === option.id;
            const copy = t.bill.options[option.id];
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={submitting}
                onClick={() => setPaymentMethod(option.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition disabled:cursor-wait",
                  active
                    ? "border-gold/50 bg-gold/[0.08] shadow-[0_8px_20px_-16px_rgba(217,119,6,0.9)] ring-1 ring-inset ring-gold/15"
                    : "border-espresso/[0.08] bg-white hover:border-espresso/20 hover:bg-cream/60",
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
                    active
                      ? "bg-gold text-espresso shadow-[0_8px_16px_-10px_rgba(217,119,6,0.95)]"
                      : "bg-espresso/[0.05] text-espresso/45",
                  )}
                >
                  <Icon size={18} strokeWidth={1.9} />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block text-[12px] font-semibold leading-tight",
                      active ? "text-espresso" : "text-espresso/70",
                    )}
                  >
                    {copy.label}
                  </span>
                  <span className="mt-1 block text-[9.5px] leading-snug text-espresso/40">
                    {copy.description}
                  </span>
                </span>
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                    active
                      ? "border-gold bg-gold text-espresso"
                      : "border-espresso/15 bg-white",
                  )}
                >
                  {active ? <Check size={11} strokeWidth={3} /> : null}
                </span>
              </button>
            );
          })}
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[9.5px] leading-relaxed text-rose-700 ring-1 ring-inset ring-rose-200/70"
          >
            {error}
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={submitting}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-espresso px-4 py-3.5 text-[12px] font-semibold text-cream shadow-[0_14px_26px_-14px_rgba(44,30,22,0.85)] transition hover:bg-espresso-soft active:scale-[0.99] disabled:cursor-wait disabled:opacity-80"
        >
          {submitting ? (
            <Loader2 size={16} className="animate-spin text-gold-soft" />
          ) : (
            <ReceiptText size={16} className="text-gold-soft" />
          )}
          {submitting ? t.bill.submitting : t.bill.submit}
        </button>

        <p className="mt-2.5 flex items-center justify-center gap-1 text-center text-[9px] leading-relaxed text-espresso/35">
          <MapPin size={10} className="text-gold" />
          {t.bill.hint(table)}
        </p>
      </div>
    </Sheet>
  );
}

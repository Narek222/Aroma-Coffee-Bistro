"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Banknote,
  Check,
  ChefHat,
  CheckCircle2,
  CreditCard,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { useCafe } from "@/components/cafe-provider";
import { CartUpsell } from "@/components/menu/cart-upsell";
import { formatAmd } from "@/lib/format";
import {
  DEFAULT_PAYMENT_METHOD,
  PAYMENT_METHOD_IDS,
  type PaymentMethodId,
} from "@/lib/payments";
import {
  DICTIONARIES,
  LOCALES,
  getDictionary,
  localizeMenuItem,
  localizedCartLineTitle,
} from "@/lib/translations";
import type { MenuItem, Order } from "@/lib/types";
import { cn } from "@/lib/utils";

const QUICK_NOTES = ["sugar-free", "cinnamon-free", "plant-milk"] as const;
type QuickNoteKey = (typeof QUICK_NOTES)[number];

const PAYMENT_ICONS = {
  cash: Banknote,
  card: CreditCard,
  online: Smartphone,
} as const;

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onConfirmed: (order: Order) => void;
}

export function CartDrawer({ open, onClose, onConfirmed }: CartDrawerProps) {
  const {
    table,
    cartDetails,
    cartNote,
    totalItems,
    totalPrice,
    locale,
    setCartNote,
    setCartQty,
    removeFromCart,
    confirmOrder,
  } = useCafe();
  const t = getDictionary(locale);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodId>(DEFAULT_PAYMENT_METHOD);
  const [payingOnline, setPayingOnline] = useState(false);
  const [flashLineId, setFlashLineId] = useState<string | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setSubmitting(false);
    setSubmitError(null);
    setPaymentMethod(DEFAULT_PAYMENT_METHOD);
    setPayingOnline(false);
  }, [open]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  function handleUpsellAdded(_item: MenuItem, lineId: string) {
    setFlashLineId(lineId);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(
      () => setFlashLineId(null),
      1200,
    );
  }

  const noteParts = cartNote
    .split(" · ")
    .map((part) => part.trim())
    .filter(Boolean);

  function quickNoteVariants(key: QuickNoteKey) {
    return LOCALES.map((code) => DICTIONARIES[code].cart.quickNotes[key]);
  }

  function toggleQuickNote(key: QuickNoteKey) {
    const variants = quickNoteVariants(key);
    const exists = noteParts.some((part) => variants.includes(part));
    // Notes are stored/persisted in Armenian so kitchen and Telegram staff
    // always receive the same canonical wording regardless of UI language.
    const next = exists
      ? noteParts.filter((part) => !variants.includes(part))
      : [...noteParts, DICTIONARIES.hy.cart.quickNotes[key]];
    setCartNote(next.join(" · "));
  }

  async function handleConfirm() {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      if (paymentMethod === "online") {
        setPayingOnline(true);
        // Demo Idram / ArCa processing step.
        await wait(1500);
      }

      const order = await confirmOrder(table, paymentMethod);

      if (!order) {
        setSubmitError(t.cart.submitError);
        return;
      }

      onClose();
      onConfirmed(order);
    } finally {
      setPayingOnline(false);
      setSubmitting(false);
    }
  }

  const itemsLabel = t.cartBar.itemCount(totalItems);
  const paymentLabel = t.cart.paymentMethods[paymentMethod].label;
  const footerPaymentText =
    paymentMethod === "cash"
      ? t.cart.payAtTable
      : paymentMethod === "card"
        ? t.cart.payByCard
        : t.cart.payOnline;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      labelledBy="cart-title"
      panelClassName="max-h-[92dvh]"
    >
      <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-espresso/15 lg:hidden" />

      <header className="flex shrink-0 items-start justify-between gap-3 px-5 pb-3.5 pt-2.5">
        <div>
          <p className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-gold">
            {t.header.tableLabel} #{table}
          </p>
          <h2
            id="cart-title"
            className="mt-1 font-display text-[23px] font-semibold leading-none text-espresso"
          >
            {t.cart.title}
          </h2>
          <p className="mt-1.5 text-[10px] text-espresso/40">
            {t.cart.subtitle(itemsLabel)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.cart.closeAria}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-espresso/[0.06] text-espresso/45 transition hover:bg-espresso/10 hover:text-espresso active:scale-95"
        >
          <X size={16} />
        </button>
      </header>

      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto border-t border-espresso/[0.07] px-5">
        {cartDetails.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-espresso/[0.05] text-espresso/30">
              <ShoppingBag size={23} strokeWidth={1.6} />
            </div>
            <p className="mt-3 font-display text-lg font-semibold">
              {t.cart.emptyTitle}
            </p>
            <p className="mt-1 text-[11px] text-espresso/40">
              {t.cart.emptyText}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 rounded-full bg-espresso px-4 py-2 text-[10.5px] font-semibold text-cream"
            >
              {t.cart.emptyAction}
            </button>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-espresso/[0.06]">
              {cartDetails.map((line) => {
                const displayItem = localizeMenuItem(line.item, locale);
                const lineTitle = localizedCartLineTitle(
                  line.item,
                  line.selections,
                  locale,
                );

                return (
                  <li
                    key={line.id}
                    className={cn(
                      "flex gap-3 rounded-xl py-3.5",
                      flashLineId === line.id
                        ? "animate-upsell-flash"
                        : "animate-cart-line-in",
                    )}
                  >
                    <div className="relative h-[62px] w-[62px] shrink-0 overflow-hidden rounded-xl bg-cream-deep ring-1 ring-espresso/[0.05]">
                      <Image
                        src={line.item.image}
                        alt={displayItem.imageAlt}
                        fill
                        sizes="62px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-semibold leading-snug text-espresso">
                            {lineTitle}
                          </p>
                          <p className="mt-0.5 text-[9.5px] text-espresso/40">
                            {formatAmd(line.unitPrice)} / {t.cart.perUnit}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(line.id)}
                          aria-label={t.cart.removeAria(lineTitle)}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-espresso/25 transition hover:bg-red-50 hover:text-red-500"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center rounded-full border border-espresso/10 bg-white p-0.5 shadow-[0_1px_4px_rgba(44,30,22,0.04)]">
                          <button
                            type="button"
                            onClick={() => setCartQty(line.id, line.qty - 1)}
                            aria-label={t.cart.decreaseAria(lineTitle)}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-espresso/60 transition hover:bg-espresso/[0.06] active:scale-90"
                          >
                            <Minus size={12.5} strokeWidth={2.2} />
                          </button>
                          <span className="w-6 text-center text-[11px] font-bold tabular-nums text-espresso">
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setCartQty(line.id, line.qty + 1)}
                            aria-label={t.cart.increaseAria(lineTitle)}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-espresso/60 transition hover:bg-espresso/[0.06] active:scale-90"
                          >
                            <Plus size={12.5} strokeWidth={2.2} />
                          </button>
                        </div>
                        <span className="text-[12.5px] font-extrabold tabular-nums text-espresso">
                          {formatAmd(line.unitPrice * line.qty)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <CartUpsell onQuickAdd={handleUpsellAdded} />

            <div className="mb-4 mt-2 rounded-2xl border border-espresso/[0.08] bg-white p-3.5 shadow-[0_3px_12px_rgba(44,30,22,0.025)]">
              <label
                htmlFor="kitchen-note"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-espresso"
              >
                <ChefHat size={13.5} className="text-gold" />
                {t.cart.kitchenNote}
                <span className="font-normal text-espresso/30">
                  {t.cart.optional}
                </span>
              </label>
              <textarea
                id="kitchen-note"
                value={cartNote}
                onChange={(event) => setCartNote(event.target.value)}
                maxLength={160}
                rows={2}
                placeholder={t.cart.notePlaceholder}
                className="mt-2 w-full resize-none rounded-xl border border-espresso/[0.08] bg-cream/50 px-3 py-2.5 text-[11px] leading-relaxed text-espresso outline-none transition placeholder:text-espresso/30 focus:border-gold/50 focus:ring-4 focus:ring-gold/10"
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {QUICK_NOTES.map((noteKey) => {
                  const variants = quickNoteVariants(noteKey);
                  const active = noteParts.some((part) =>
                    variants.includes(part),
                  );
                  return (
                    <button
                      key={noteKey}
                      type="button"
                      onClick={() => toggleQuickNote(noteKey)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[9px] font-medium transition",
                        active
                          ? "border-gold/40 bg-gold/10 text-amber-800"
                          : "border-espresso/10 bg-cream/40 text-espresso/45 hover:border-espresso/20 hover:text-espresso",
                      )}
                    >
                      {t.cart.quickNotes[noteKey]}
                    </button>
                  );
                })}
                <span className="ml-auto text-[8.5px] tabular-nums text-espresso/25">
                  {cartNote.length}/160
                </span>
              </div>
            </div>

            <div className="mb-4 rounded-2xl border border-espresso/[0.08] bg-white p-3.5 shadow-[0_3px_12px_rgba(44,30,22,0.025)]">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-espresso">
                  <Wallet size={13.5} className="text-gold" />
                  {t.cart.paymentMethod}
                </p>
                <span className="rounded-full bg-cream px-2 py-0.5 text-[8px] font-semibold text-espresso/40">
                  {t.cart.required}
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label={t.cart.paymentMethod}
                className="mt-2.5 space-y-1.5"
              >
                {PAYMENT_METHOD_IDS.map((methodId) => {
                  const Icon = PAYMENT_ICONS[methodId];
                  const active = paymentMethod === methodId;
                  const method = t.cart.paymentMethods[methodId];
                  return (
                    <button
                      key={methodId}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setPaymentMethod(methodId)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition",
                        active
                          ? "border-gold/45 bg-gold/[0.07] ring-1 ring-inset ring-gold/15"
                          : "border-espresso/[0.08] bg-cream/35 hover:border-espresso/20 hover:bg-cream/60",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition",
                          active
                            ? "bg-gold text-espresso shadow-[0_6px_14px_-8px_rgba(217,119,6,0.9)]"
                            : "bg-espresso/[0.05] text-espresso/45",
                        )}
                      >
                        <Icon size={15} strokeWidth={1.9} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block text-[11px] font-semibold leading-tight",
                            active ? "text-espresso" : "text-espresso/70",
                          )}
                        >
                          {method.label}
                          {methodId === "online" ? (
                            <span className="font-normal text-espresso/40">
                              {" "}
                              {t.cart.onlineSuffix}
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-[9px] leading-tight text-espresso/40">
                          {method.description}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition",
                          active
                            ? "border-gold bg-gold text-espresso"
                            : "border-espresso/15 bg-white",
                        )}
                      >
                        {active ? <Check size={10} strokeWidth={3} /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === "online" ? (
                <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-cream/70 px-2 py-1.5 text-[8.5px] leading-relaxed text-espresso/40">
                  <Smartphone size={11} className="shrink-0 text-gold" />
                  {t.cart.onlineNote}
                </p>
              ) : null}
            </div>
          </>
        )}
      </div>

      {cartDetails.length > 0 ? (
        <footer className="shrink-0 border-t border-espresso/[0.08] bg-cream px-5 pb-[max(1.15rem,env(safe-area-inset-bottom))] pt-3.5">
          <div className="flex items-center justify-between text-[10.5px] text-espresso/45">
            <span>{t.cart.subtotal}</span>
            <span className="font-medium tabular-nums text-espresso/70">
              {formatAmd(totalPrice)}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-espresso/45">
            <span>{t.cart.service}</span>
            <span className="font-medium text-emerald-700">
              {t.cart.toTable}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-3 text-[10.5px] text-espresso/45">
            <span>{t.cart.payment}</span>
            <span className="truncate text-right font-medium text-espresso/70">
              {paymentLabel}
              {paymentMethod === "online" ? ` · ${t.cart.demoTag}` : ""}
            </span>
          </div>
          <div className="mt-2.5 flex items-end justify-between border-t border-dashed border-espresso/15 pt-2.5">
            <span className="text-[11px] font-semibold text-espresso">
              {t.cart.total}
            </span>
            <span className="font-display text-[22px] font-semibold leading-none text-espresso">
              {formatAmd(totalPrice)}
            </span>
          </div>

          {submitError ? (
            <p
              role="alert"
              className="mt-2.5 rounded-xl bg-rose-50 px-3 py-2 text-[9.5px] leading-relaxed text-rose-700 ring-1 ring-inset ring-rose-200/70"
            >
              {submitError}
            </p>
          ) : null}

          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={submitting}
            className="mt-3 flex w-full items-center justify-between gap-2 rounded-2xl bg-espresso px-4 py-3.5 text-cream shadow-[0_14px_26px_-14px_rgba(44,30,22,0.85)] transition hover:bg-espresso-soft active:scale-[0.99] disabled:cursor-wait disabled:opacity-80"
          >
            <span className="flex items-center gap-2 text-[12px] font-semibold">
              {submitting ? (
                <Loader2 size={17} className="animate-spin text-gold-soft" />
              ) : (
                <CheckCircle2 size={17} className="text-gold-soft" />
              )}
              {payingOnline
                ? t.cart.submitPaying
                : submitting
                  ? t.cart.submitSending
                  : t.cart.submitIdle}
            </span>
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-gold-soft">
              {formatAmd(totalPrice)}
              <ArrowRight size={14} />
            </span>
          </button>
          <p className="mt-2 text-center text-[8.5px] leading-relaxed text-espresso/30">
            {t.cart.estimatePrefix}
            {footerPaymentText}
          </p>
        </footer>
      ) : null}

      {payingOnline ? (
        <div
          role="status"
          aria-live="assertive"
          className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-cream/95 px-8 text-center backdrop-blur-md"
        >
          <div className="relative flex h-[74px] w-[74px] items-center justify-center">
            <span className="absolute inset-0 rounded-full border border-gold/25" />
            <span className="absolute inset-2 rounded-full border border-dashed border-gold/35 animate-spin [animation-duration:4s]" />
            <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-gold-soft to-gold text-espresso shadow-[0_12px_24px_-12px_rgba(217,119,6,0.95)]">
              <Smartphone size={22} strokeWidth={1.9} />
            </span>
          </div>
          <div>
            <p className="font-display text-[20px] font-semibold leading-tight text-espresso">
              {t.cart.payingTitle}
            </p>
            <p className="mt-1.5 text-[10px] leading-relaxed text-espresso/45">
              {t.cart.payingSubtitle}
            </p>
          </div>
          <div className="h-1 w-40 overflow-hidden rounded-full bg-espresso/10">
            <span className="block h-full animate-payment rounded-full bg-gradient-to-r from-gold-soft to-gold" />
          </div>
        </div>
      ) : null}
    </Sheet>
  );
}

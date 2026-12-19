"use client";

import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  MessageSquareQuote,
  ReceiptText,
  Wallet,
  X,
} from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { useBodyScrollLock } from "@/components/ui/use-body-scroll-lock";
import { formatAmd, formatClock, formatOrderCode } from "@/lib/format";
import { splitOrderNote } from "@/lib/payments";
import {
  getDictionary,
  localizeOrderLineName,
  localizeOrderStatus,
  localizePaymentMethodLabel,
} from "@/lib/translations";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEPS: {
  key: OrderStatus;
  icon: typeof ReceiptText;
}[] = [
  { key: "new", icon: ReceiptText },
  { key: "preparing", icon: ChefHat },
  { key: "served", icon: CheckCircle2 },
];

const STATUS_RANK: Record<OrderStatus, number> = {
  new: 0,
  preparing: 1,
  served: 2,
};

interface OrderConfirmationProps {
  orderNumber: number;
  onClose: () => void;
}

export function OrderConfirmation({
  orderNumber,
  onClose,
}: OrderConfirmationProps) {
  useBodyScrollLock(true);
  const { orders, menu, locale } = useCafe();
  const t = getDictionary(locale);
  const order = orders.find((candidate) => candidate.number === orderNumber);

  if (!order) return null;

  const rank = STATUS_RANK[order.status];
  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
  const served = order.status === "served";
  const { kitchenNote } = splitOrderNote(order.note);

  return (
    <div
      className="fixed inset-0 z-[80] overflow-y-auto bg-espresso/65 backdrop-blur-md lg:flex lg:justify-center lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-confirmation-title"
    >
      <div className="relative mx-auto min-h-dvh w-full max-w-[460px] animate-fade-in overflow-hidden bg-cream lg:min-h-[calc(100dvh-3rem)] lg:rounded-[2.5rem] lg:shadow-[0_40px_100px_rgba(15,8,5,0.55)]">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.12),transparent_68%)]"
        />

        <div className="relative flex items-center justify-between px-5 pt-4">
          <span className="rounded-full border border-espresso/[0.08] bg-white/80 px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-espresso/55 shadow-sm">
            {formatOrderCode(order.number)}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.confirmation.closeAria}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-espresso/45 shadow-sm transition hover:bg-white hover:text-espresso active:scale-95"
          >
            <X size={16} />
          </button>
        </div>

        <section className="relative px-6 pt-4 text-center">
          <div className="relative mx-auto flex h-[86px] w-[86px] items-center justify-center">
            <span className="absolute inset-0 rounded-full border border-gold/25" />
            <span className="absolute inset-2 rounded-full bg-gold/10" />
            <span className="absolute inset-[13px] rounded-full border border-dashed border-gold/30" />
            <span className="relative flex h-12 w-12 animate-pop-in items-center justify-center rounded-full bg-gradient-to-br from-gold-soft to-gold text-espresso shadow-[0_12px_24px_-12px_rgba(217,119,6,0.95)]">
              <Check size={24} strokeWidth={2.6} />
            </span>
          </div>
          <p className="mt-4 text-[8.5px] font-bold uppercase tracking-[0.28em] text-gold">
            {t.confirmation.kicker}
          </p>
          <h1
            id="order-confirmation-title"
            className="mt-1.5 font-display text-[28px] font-semibold leading-tight text-espresso"
          >
            {t.confirmation.title}
          </h1>
          <p className="mx-auto mt-2 max-w-[295px] text-[11px] leading-relaxed text-espresso/45">
            {t.confirmation.subtitle}
          </p>
        </section>

        <div className="relative mx-5 mt-5 overflow-hidden rounded-[22px] bg-espresso p-4 text-cream shadow-[0_18px_36px_-24px_rgba(44,30,22,0.9)]">
          <div
            aria-hidden
            className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.3),transparent_70%)]"
          />
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold/15 text-gold-soft ring-1 ring-inset ring-gold/20">
                {served ? (
                  <CheckCircle2 size={20} strokeWidth={1.9} />
                ) : (
                  <Clock size={20} strokeWidth={1.9} />
                )}
              </span>
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-cream/40">
                  {served
                    ? t.confirmation.statusLabel
                    : t.confirmation.estimateLabel}
                </p>
                <p className="mt-1 font-display text-[21px] font-semibold leading-none">
                  {served
                    ? t.confirmation.steps.served.title
                    : t.confirmation.estimateValue}
                </p>
              </div>
            </div>
            <div className="border-l border-white/10 pl-3 text-right">
              <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-cream/40">
                {t.header.tableLabel}
              </p>
              <p className="mt-1 flex items-center justify-end gap-1 font-display text-[18px] font-semibold leading-none text-gold-soft">
                <MapPin size={12} />#{order.table}
              </p>
            </div>
          </div>
        </div>

        <section className="relative mx-5 mt-3 rounded-[22px] bg-white p-4 shadow-[0_4px_18px_rgba(44,30,22,0.04)] ring-1 ring-espresso/[0.06]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[11.5px] font-semibold text-espresso">
              {t.confirmation.progressTitle}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[8.5px] font-semibold text-emerald-700">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-600" />
              </span>
              {t.common.live}
            </span>
          </div>

          <ol className="mt-4">
            {STEPS.map((step, index) => {
              const isDone =
                index < rank || (served && step.key === "served");
              const isActive =
                index === rank && order.status !== "served" && !isDone;
              const Icon = step.icon;
              return (
                <li
                  key={step.key}
                  className="relative flex gap-3 pb-5 last:pb-0"
                >
                  {index < STEPS.length - 1 ? (
                    <span
                      className={cn(
                        "absolute bottom-0 left-[15px] top-8 w-px",
                        index < rank ? "bg-gold/60" : "bg-espresso/[0.08]",
                      )}
                    />
                  ) : null}
                  <span
                    className={cn(
                      "relative z-10 flex h-[31px] w-[31px] shrink-0 items-center justify-center rounded-full border transition-colors",
                      isDone
                        ? "border-espresso bg-espresso text-gold-soft"
                        : isActive
                          ? "animate-soft-pulse border-gold bg-gold text-espresso"
                          : "border-espresso/10 bg-cream text-espresso/25",
                    )}
                  >
                    {isDone ? (
                      <Check size={14} strokeWidth={2.6} />
                    ) : (
                      <Icon size={14} strokeWidth={1.9} />
                    )}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p
                      className={cn(
                        "text-[11.5px] font-semibold leading-tight",
                        isDone || isActive
                          ? "text-espresso"
                          : "text-espresso/35",
                      )}
                    >
                      {t.confirmation.steps[step.key].title}
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 text-[9.5px] leading-relaxed",
                        isDone || isActive
                          ? "text-espresso/45"
                          : "text-espresso/25",
                      )}
                    >
                      {t.confirmation.steps[step.key].description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-cream/70 px-3 py-2">
            <span className="shrink-0 text-[9px] text-espresso/40">
              {t.confirmation.currentStatus}
            </span>
            <span className="flex items-center gap-1.5 text-[9.5px] font-semibold text-espresso">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  order.status === "new" && "bg-amber-500",
                  order.status === "preparing" && "bg-espresso/60",
                  order.status === "served" && "bg-emerald-500",
                )}
              />
              {localizeOrderStatus(order.status, locale)}
            </span>
          </div>
        </section>

        <section className="relative mx-5 mt-3 rounded-[22px] bg-white p-4 shadow-[0_4px_18px_rgba(44,30,22,0.04)] ring-1 ring-espresso/[0.06]">
          <div className="flex items-center justify-between">
            <h2 className="text-[11.5px] font-semibold text-espresso">
              {t.confirmation.yourOrder}
            </h2>
            <span className="text-[9px] text-espresso/35">
              {t.confirmation.itemCount(itemCount, formatClock(order.createdAt))}
            </span>
          </div>

          <ul className="mt-2 divide-y divide-espresso/[0.06]">
            {order.items.map((item) => (
              <li
                key={`${item.itemId}-${item.name}`}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md bg-cream-deep px-1 text-[8.5px] font-bold text-espresso/55">
                    {item.qty}×
                  </span>
                  <span className="truncate text-[10.5px] text-espresso/70">
                    {localizeOrderLineName(
                      item.name,
                      menu.find((menuItem) => menuItem.id === item.itemId),
                      locale,
                    )}
                  </span>
                </div>
                <span className="shrink-0 text-[10px] font-semibold tabular-nums text-espresso/70">
                  {formatAmd(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          {kitchenNote ? (
            <div className="mt-2 flex gap-2 rounded-xl bg-amber-50 px-3 py-2 ring-1 ring-inset ring-amber-200/70">
              <MessageSquareQuote
                size={13}
                className="mt-0.5 shrink-0 text-amber-700"
              />
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-amber-800/60">
                  {t.confirmation.kitchenNote}
                </p>
                <p className="mt-0.5 text-[9.5px] leading-relaxed text-amber-900">
                  {kitchenNote}
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-2.5 flex items-end justify-between border-t border-dashed border-espresso/15 pt-2.5">
            <div>
              <p className="text-[9px] text-espresso/35">
                {t.confirmation.total}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[8px] text-espresso/35">
                <Wallet size={10} /> {t.confirmation.paymentPrefix}{" "}
                {localizePaymentMethodLabel(order.paymentMethod, locale)}
              </p>
            </div>
            <p className="font-display text-[21px] font-semibold leading-none text-espresso">
              {formatAmd(order.total)}
            </p>
          </div>
        </section>

        <div className="relative px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex w-full items-center justify-between rounded-2xl bg-espresso px-4 py-3.5 text-cream shadow-[0_14px_26px_-14px_rgba(44,30,22,0.85)] transition hover:bg-espresso-soft active:scale-[0.99]"
          >
            <span className="text-[11.5px] font-semibold">
              {t.confirmation.backToMenu}
            </span>
            <ArrowRight size={15} className="text-gold-soft" />
          </button>
          <p className="mt-2.5 text-center text-[8.5px] text-espresso/30">
            {t.confirmation.footer(formatOrderCode(order.number), order.table)}
          </p>
        </div>
      </div>
    </div>
  );
}

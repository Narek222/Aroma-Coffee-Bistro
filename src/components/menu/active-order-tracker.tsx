"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Clock3, X } from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { orderStatusFromDb, type OrderRow } from "@/lib/db";
import { formatAmd, formatOrderCode } from "@/lib/format";
import {
  getDictionary,
  localizePaymentMethodLabel,
} from "@/lib/translations";
import { supabase } from "@/lib/supabase";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEPS: {
  key: OrderStatus;
  emoji: string;
}[] = [
  { key: "new", emoji: "🕒" },
  { key: "preparing", emoji: "👨‍🍳" },
  { key: "served", emoji: "✅" },
];

const STATUS_RANK: Record<OrderStatus, number> = {
  new: 0,
  preparing: 1,
  served: 2,
};

const STAR_VALUES = [1, 2, 3, 4, 5] as const;

interface ActiveOrderTrackerProps {
  activeOrderId: string | null;
  onDismiss: () => void;
}

export function ActiveOrderTracker({
  activeOrderId,
  onDismiss,
}: ActiveOrderTrackerProps) {
  const { orders, totalItems, locale } = useCafe();
  const t = getDictionary(locale);
  const [realtimeStatus, setRealtimeStatus] = useState<OrderStatus | null>(
    null,
  );
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const order = activeOrderId
    ? orders.find((candidate) => candidate.id === activeOrderId)
    : undefined;

  useEffect(() => {
    setRealtimeStatus(null);
    if (!activeOrderId || !supabase) return;

    const client = supabase;
    const channel = client
      .channel(`active-order-${activeOrderId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${activeOrderId}`,
        },
        (payload) => {
          const row = payload.new as OrderRow;
          if (!row?.status) return;
          setRealtimeStatus(orderStatusFromDb(row.status));
        },
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  }, [activeOrderId]);

  useEffect(() => {
    setRating(0);
    setHoveredRating(0);
    setComment("");
    setSubmitting(false);
    setSubmitted(false);
    setFeedbackError(null);
  }, [activeOrderId]);

  if (!order) return null;

  const status =
    realtimeStatus && STATUS_RANK[realtimeStatus] > STATUS_RANK[order.status]
      ? realtimeStatus
      : order.status;
  const rank = STATUS_RANK[status];
  const served = status === "served";
  const activeRating = hoveredRating || rating;

  async function handleFeedbackSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!order || rating < 1 || submitting) return;

    setSubmitting(true);
    setFeedbackError(null);

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(order.table ? { tableNumber: order.table } : {}),
          // Optional: legacy orders may not have a generated number. The API
          // then falls back to the table label in the Telegram alert.
          ...(order.number > 0 ? { orderNumber: order.number } : {}),
          rating: Number(rating),
          comment: comment.trim(),
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          payload?.error || t.tracker.feedbackError || "Չհաջողվեց ուղարկել գնահատականը։",
        );
      }

      setSubmitted(true);
    } catch (error) {
      setFeedbackError(
        error instanceof Error ? error.message : t.tracker.feedbackError,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 z-[45] px-4",
        totalItems > 0
          ? "bottom-[94px] lg:bottom-[112px]"
          : "bottom-[max(1rem,env(safe-area-inset-bottom))] lg:bottom-8",
      )}
    >
      <section
        role="status"
        aria-live="polite"
        aria-label={t.tracker.aria}
        className="pointer-events-auto relative mx-auto w-full max-w-[420px] animate-toast-in overflow-hidden rounded-[20px] bg-espresso p-3.5 text-cream shadow-[0_22px_48px_-18px_rgba(24,15,10,0.95)] ring-1 ring-white/10"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-12 -top-16 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.28),transparent_70%)]"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold-soft ring-1 ring-inset ring-gold/25">
              {served ? (
                <Check size={17} strokeWidth={2.5} />
              ) : (
                <Clock3 size={17} strokeWidth={1.9} />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-cream/40">
                {t.tracker.activeOrder}
              </p>
              <p className="mt-0.5 truncate font-display text-[16px] font-semibold leading-none text-cream">
                {formatOrderCode(order.number)}
                <span className="ml-1.5 font-sans text-[9.5px] font-medium text-cream/45">
                  · {t.header.tableLabel} #{order.table}
                </span>
              </p>
            </div>
          </div>

          {served ? (
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t.tracker.closeAria}
              className="flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[8.5px] font-semibold text-cream/70 transition hover:bg-white/15 hover:text-cream active:scale-95"
            >
              <X size={11} strokeWidth={2.4} />
              {t.tracker.close}
            </button>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[8px] font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/20">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              {t.common.live}
            </span>
          )}
        </div>

        <div className="relative mt-3.5">
          <span className="absolute left-[16.666%] right-[16.666%] top-[17px] h-0.5 rounded-full bg-white/10" />
          <span
            className="absolute left-[16.666%] top-[17px] h-0.5 rounded-full bg-gradient-to-r from-gold-soft to-gold transition-all duration-500"
            style={{ width: `${(rank / 2) * 66.666}%` }}
          />

          <ol className="relative grid grid-cols-3 gap-1">
            {STEPS.map((step, index) => {
              const done = index < rank || (rank === 2 && index === 2);
              const active = index === rank && !done;
              const current = done || active;
              return (
                <li
                  key={step.key}
                  className="flex flex-col items-center text-center"
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-full border text-[15px] leading-none transition-colors",
                      done && "border-gold bg-gold text-espresso",
                      active &&
                        "animate-soft-pulse border-gold bg-espresso text-gold-soft ring-4 ring-gold/10",
                      !current &&
                        "border-white/10 bg-white/[0.04] text-cream/35 grayscale",
                    )}
                  >
                    <span aria-hidden>{step.emoji}</span>
                  </span>
                  <p
                    className={cn(
                      "mt-1.5 text-[9px] font-semibold leading-tight",
                      current ? "text-cream" : "text-cream/35",
                    )}
                  >
                    {t.tracker.steps[step.key].label}
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 text-[7.5px] leading-tight",
                      current ? "text-cream/45" : "text-cream/25",
                    )}
                  >
                    {t.tracker.steps[step.key].hint}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="relative mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
          <span className="flex min-w-0 items-center gap-1.5 text-[9px] text-cream/50">
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[8px]">
              💳
            </span>
            <span className="truncate">
              {localizePaymentMethodLabel(order.paymentMethod, locale)}
            </span>
          </span>
          <span className="shrink-0 text-[10.5px] font-semibold tabular-nums text-gold-soft">
            {formatAmd(order.total)}
          </span>
        </div>

        {served ? (
          <div className="relative mt-3 border-t border-white/10 pt-3">
            {submitted ? (
              <div className="flex animate-fade-in flex-col items-center gap-2 py-1 text-center">
                <div
                  aria-hidden
                  className="flex items-center gap-1 text-[20px] leading-none"
                >
                  {STAR_VALUES.map((value) => (
                    <span
                      key={value}
                      className={cn(
                        "transition-colors",
                        value <= rating ? "text-gold-soft" : "text-white/15",
                      )}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <p className="text-[12px] font-semibold leading-snug text-cream">
                  {t.tracker.thanks}
                </p>
                <button
                  type="button"
                  onClick={onDismiss}
                  className="mt-0.5 inline-flex h-8 items-center justify-center gap-1 rounded-full bg-white/10 px-4 text-[9.5px] font-semibold text-cream/75 transition hover:bg-white/15 hover:text-cream active:scale-95"
                >
                  <X size={11} strokeWidth={2.4} />
                  {t.tracker.close}
                </button>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} noValidate>
                <p className="text-center font-display text-[12.5px] font-semibold leading-snug text-cream">
                  {t.tracker.feedbackPrompt}
                </p>

                <div
                  role="group"
                  aria-label={t.tracker.feedbackGroupAria}
                  className="mt-2 flex items-center justify-center gap-0.5"
                >
                  {STAR_VALUES.map((value) => {
                    const filled = value <= activeRating;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-label={t.tracker.starAria(value)}
                        aria-pressed={rating === value}
                        onClick={() => {
                          setRating(value);
                          setFeedbackError(null);
                        }}
                        onMouseEnter={() => setHoveredRating(value)}
                        onMouseLeave={() => setHoveredRating(0)}
                        onFocus={() => setHoveredRating(value)}
                        onBlur={() => setHoveredRating(0)}
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-full text-[25px] leading-none transition-all duration-150 active:scale-90",
                          filled
                            ? "scale-105 text-gold-soft drop-shadow-[0_0_10px_rgba(240,180,94,0.45)]"
                            : "text-white/20 hover:text-gold-soft/60",
                        )}
                      >
                        <span aria-hidden>★</span>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  maxLength={300}
                  enterKeyHint="send"
                  aria-label={t.tracker.commentAria}
                  placeholder={t.tracker.commentPlaceholder}
                  className="mt-2 h-9 w-full rounded-xl border border-white/10 bg-white/[0.06] px-3 text-[10.5px] text-cream outline-none transition placeholder:text-cream/30 focus:border-gold/50 focus:bg-white/[0.09]"
                />

                {feedbackError ? (
                  <p
                    role="alert"
                    className="mt-2 rounded-lg bg-rose-400/10 px-2.5 py-1.5 text-center text-[9px] leading-snug text-rose-200"
                  >
                    {feedbackError}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={rating < 1 || submitting}
                  className={cn(
                    "mt-2.5 flex h-[38px] w-full items-center justify-center gap-1.5 rounded-xl px-3 text-[10.5px] font-bold transition active:scale-[0.98]",
                    rating > 0 && !submitting
                      ? "bg-gold text-espresso shadow-[0_10px_24px_-12px_rgba(217,119,6,0.9)] hover:bg-gold-soft"
                      : "cursor-not-allowed bg-white/[0.07] text-cream/35",
                  )}
                >
                  {submitting
                    ? t.tracker.feedbackSending
                    : t.tracker.feedbackSubmit}
                </button>
              </form>
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}

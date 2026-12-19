"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BellRing,
  ClipboardList,
  MapPin,
  MessageSquareQuote,
  Wallet,
} from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { formatAmd, formatOrderCode, timeAgo } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/labels";
import { paymentMethodLabel, splitOrderNote } from "@/lib/payments";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type OrderFilter = "all" | OrderStatus;

const FILTERS: { id: OrderFilter; label: string }[] = [
  { id: "all", label: "Բոլորը" },
  { id: "new", label: ORDER_STATUS_LABELS.new },
  { id: "preparing", label: ORDER_STATUS_LABELS.preparing },
  { id: "served", label: ORDER_STATUS_LABELS.served },
];

const STATUS_BUTTONS: {
  id: OrderStatus;
  activeClass: string;
}[] = [
  {
    id: "new",
    activeClass: "bg-amber-500 text-white shadow-sm",
  },
  {
    id: "preparing",
    activeClass: "bg-espresso text-cream shadow-sm",
  },
  {
    id: "served",
    activeClass: "bg-emerald-600 text-white shadow-sm",
  },
];

function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[8.5px] font-semibold",
        status === "new" && "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200/70",
        status === "preparing" &&
          "bg-espresso/[0.06] text-espresso/70 ring-1 ring-inset ring-espresso/10",
        status === "served" &&
          "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200/70",
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "new" && "bg-amber-500",
          status === "preparing" && "bg-espresso/50",
          status === "served" && "bg-emerald-500",
        )}
      />
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}

function OrdersSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-2xl bg-white p-4 ring-1 ring-espresso/[0.06]"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-24 animate-pulse rounded-full bg-espresso/[0.07]" />
            <div className="h-4 w-16 animate-pulse rounded-full bg-espresso/[0.07]" />
          </div>
          <div className="mt-3 h-3 w-32 animate-pulse rounded-full bg-espresso/[0.05]" />
          <div className="mt-4 h-9 w-full animate-pulse rounded-xl bg-espresso/[0.04]" />
        </div>
      ))}
    </div>
  );
}

export function OrdersPanel() {  const { orders, updateOrderStatus, hydrated } = useCafe();
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setTick((tick) => tick + 1), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => b.createdAt - a.createdAt),
    [orders],
  );

  const counts = useMemo(
    () => ({
      all: sortedOrders.length,
      new: sortedOrders.filter((order) => order.status === "new").length,
      preparing: sortedOrders.filter((order) => order.status === "preparing")
        .length,
      served: sortedOrders.filter((order) => order.status === "served").length,
    }),
    [sortedOrders],
  );

  const visibleOrders =
    filter === "all"
      ? sortedOrders
      : sortedOrders.filter((order) => order.status === filter);

  return (
    <section className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-[22px] font-semibold text-espresso">
              Պատվերների հոսք
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[8.5px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200/60">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-600" />
              </span>
              Կենդանի
            </span>
          </div>
          <p className="mt-1 text-[10.5px] text-espresso/40">
            Վերջին պատվերները՝ ըստ ստացման ժամանակի։
          </p>
        </div>
      </div>

      <div className="no-scrollbar -mx-1 mt-4 flex gap-1 overflow-x-auto px-1 pb-0.5">
        {FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={active}
              className={cn(
                "flex shrink-0 items-center gap-1 rounded-full border px-2 py-1.5 text-[9px] font-semibold transition",
                active
                  ? "border-espresso bg-espresso text-cream shadow-sm"
                  : "border-espresso/10 bg-white text-espresso/50 hover:border-espresso/20 hover:text-espresso",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1 py-0.5 text-[7.5px] font-bold leading-none",
                  active
                    ? "bg-white/15 text-cream"
                    : "bg-espresso/[0.06] text-espresso/40",
                )}
              >
                {counts[item.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-3">
        {!hydrated ? (
          <OrdersSkeleton />
        ) : visibleOrders.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-espresso/15 bg-white/60 px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-espresso/[0.05] text-espresso/30">
              <ClipboardList size={22} strokeWidth={1.6} />
            </div>
            <p className="mt-3 font-display text-lg font-semibold">
              Պատվերներ չկան
            </p>
            <p className="mt-1 max-w-[250px] text-[10.5px] leading-relaxed text-espresso/40">
              {filter === "all"
                ? "Հաճախորդի նոր պատվերները կհայտնվեն այստեղ ավտոմատ։"
                : "Այս կարգավիճակում պատվերներ դեռ չկան։"}
            </p>
            {filter !== "all" ? (
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="mt-3 rounded-full bg-espresso px-3.5 py-1.5 text-[9.5px] font-semibold text-cream"
              >
                Ցույց տալ բոլորը
              </button>
            ) : null}
          </div>
        ) : (
          visibleOrders.map((order) => {
            const { kitchenNote } = splitOrderNote(order.note);
            return (
            <article
              key={order.id}
              className="min-w-0 overflow-hidden rounded-2xl bg-white shadow-[0_5px_20px_rgba(44,30,22,0.045)] ring-1 ring-espresso/[0.06]"
            >
              <div className="flex items-start justify-between gap-3 border-b border-espresso/[0.06] px-4 py-3.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-[19px] font-semibold leading-none text-espresso">
                      {formatOrderCode(order.number)}
                    </span>
                    <StatusPill status={order.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[9.5px] text-espresso/40">
                    <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2 py-0.5 font-semibold text-espresso/60">
                      <MapPin size={10} />
                      Սեղան #{order.table}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2 py-0.5 font-semibold text-espresso/60">
                      <Wallet size={10} />
                      {paymentMethodLabel(order.paymentMethod)}
                    </span>
                    <span className="h-2.5 w-px bg-espresso/10" />
                    <span>{timeAgo(order.createdAt)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[15px] font-extrabold tabular-nums text-espresso">
                    {formatAmd(order.total)}
                  </p>
                  <p className="mt-1 text-[8.5px] text-espresso/35">
                    {order.items.reduce((sum, item) => sum + item.qty, 0)}{" "}
                    ապրանք
                  </p>
                </div>
              </div>

              <div className="px-4 py-2.5">
                <ul className="divide-y divide-espresso/[0.05]">
                  {order.items.map((item, itemIndex) => (
                    <li
                      key={`${item.itemId}-${item.name}-${itemIndex}`}
                      className="flex items-start justify-between gap-3 py-1.5 text-[10.5px]"
                    >
                      <div className="flex min-w-0 items-start gap-2">
                        <span className="mt-0.5 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md bg-cream-deep px-1 text-[8.5px] font-bold text-espresso/55">
                          {item.qty}×
                        </span>
                        <span className="min-w-0 break-words text-[10.5px] leading-snug text-espresso/70">
                          {item.name}
                        </span>
                      </div>
                      <span className="shrink-0 font-semibold tabular-nums text-espresso/55">
                        {formatAmd(item.price * item.qty)}
                      </span>
                    </li>
                  ))}
                </ul>

                {kitchenNote ? (
                  <div className="mt-2 flex gap-2 rounded-xl bg-amber-50 px-3 py-2 ring-1 ring-inset ring-amber-200/60">
                    <MessageSquareQuote
                      size={13}
                      className="mt-0.5 shrink-0 text-amber-700"
                    />
                    <div>
                      <p className="text-[7.5px] font-semibold uppercase tracking-[0.12em] text-amber-800/55">
                        Նշում խոհանոցին
                      </p>
                      <p className="mt-0.5 text-[9.5px] leading-relaxed text-amber-900">
                        {kitchenNote}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="border-t border-espresso/[0.06] bg-cream/50 px-4 py-2.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="hidden text-[8px] font-semibold uppercase tracking-[0.16em] text-espresso/30 sm:block">
                    Փոխել կարգավիճակը
                  </p>
                  <div className="grid w-full grid-cols-3 gap-1 rounded-xl border border-espresso/[0.07] bg-white p-1 sm:w-auto">
                    {STATUS_BUTTONS.map((status) => {
                      const active = order.status === status.id;
                      return (
                        <button
                          key={status.id}
                          type="button"
                          onClick={() =>
                            updateOrderStatus(order.id, status.id)
                          }
                          aria-pressed={active}
                          className={cn(
                            "rounded-lg px-2 py-1.5 text-[8.5px] font-semibold transition sm:px-2.5",
                            active
                              ? status.activeClass
                              : "text-espresso/35 hover:bg-cream hover:text-espresso/65",
                          )}
                        >
                          {ORDER_STATUS_LABELS[status.id]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
            );
          })
        )}
      </div>

      {hydrated && orders.some((order) => order.status === "new") ? (
        <p className="mt-3 flex items-center gap-1.5 px-1 text-[9px] text-espresso/35">
          <BellRing size={11} className="text-gold" />
          Նոր պատվերները պահանջում են հաստատում։
        </p>
      ) : null}
    </section>
  );
}

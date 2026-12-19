"use client";

import { useEffect, useMemo, useState } from "react";
import { BellRing, Check, MapPin } from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { timeAgo } from "@/lib/format";

export function WaiterCalls() {
  const { waiterCalls, resolveWaiterCall, hydrated } = useCafe();
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setTick((tick) => tick + 1), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const sortedCalls = useMemo(
    () => [...waiterCalls].sort((a, b) => b.createdAt - a.createdAt),
    [waiterCalls],
  );

  return (
    <section className="relative overflow-hidden rounded-2xl bg-espresso p-4 text-cream shadow-[0_18px_40px_-24px_rgba(44,30,22,0.9)]">
      <div
        aria-hidden
        className="absolute -right-14 -top-16 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.28),transparent_70%)]"
      />
      <div className="relative flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gold/15 text-gold-soft ring-1 ring-inset ring-gold/20">
            <BellRing size={15} strokeWidth={1.9} />
          </span>
          <div>
            <h2 className="text-[11.5px] font-semibold">Սեղանների կանչեր</h2>
            <p className="mt-0.5 text-[8.5px] text-cream/35">
              Մատուցողի հարցումներ
            </p>
          </div>
        </div>
        <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[9px] font-bold text-gold-soft ring-1 ring-inset ring-gold/20">
          {sortedCalls.length}
        </span>
      </div>

      <div className="relative mt-3.5 space-y-2">
        {!hydrated ? (
          <div className="h-16 animate-pulse rounded-xl bg-white/[0.04]" />
        ) : sortedCalls.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-white/10 bg-white/[0.025] px-4 py-6 text-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.05] text-cream/25">
              <Check size={17} strokeWidth={2} />
            </div>
            <p className="mt-2 text-[10px] font-medium text-cream/50">
              Ակտիվ կանչեր չկան
            </p>
            <p className="mt-0.5 text-[8.5px] text-cream/25">
              Նոր հարցումները կհայտնվեն այստեղ։
            </p>
          </div>
        ) : (
          sortedCalls.map((call) => (
            <div
              key={call.id}
              className="flex items-center gap-2.5 rounded-xl bg-white/[0.055] p-2.5 ring-1 ring-inset ring-white/10 animate-toast-in"
            >
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-soft">
                <BellRing size={14} strokeWidth={2} />
                <span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-gold ring-2 ring-espresso" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 text-[10.5px] font-semibold">
                  <MapPin size={10} className="text-gold-soft/70" />
                  Սեղան #{call.table}
                </p>
                <p className="mt-0.5 text-[8.5px] text-cream/35">
                  {timeAgo(call.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => resolveWaiterCall(call.id)}
                className="rounded-lg bg-gold px-2.5 py-1.5 text-[8.5px] font-bold text-espresso transition hover:bg-gold-soft active:scale-95"
              >
                Մոտենալ
              </button>
            </div>
          ))
        )}
      </div>

      <p className="relative mt-3 border-t border-white/10 pt-2.5 text-[8px] leading-relaxed text-cream/25">
        Հաճախորդի «Կանչել մատուցողին» հարցումները հասնում են անմիջապես։
      </p>
    </section>
  );
}

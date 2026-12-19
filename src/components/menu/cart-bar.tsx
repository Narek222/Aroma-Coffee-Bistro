"use client";

import { ArrowRight, ShoppingBag } from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { formatAmd } from "@/lib/format";
import { getDictionary } from "@/lib/translations";

interface CartBarProps {
  totalItems: number;
  totalPrice: number;
  onOpen: () => void;
}

export function CartBar({ totalItems, totalPrice, onOpen }: CartBarProps) {
  const { locale } = useCafe();
  const t = getDictionary(locale);

  if (totalItems === 0) return null;

  const itemsLabel = t.cartBar.itemCount(totalItems);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:bottom-6 lg:pb-0">
      <button
        type="button"
        onClick={onOpen}
        aria-label={t.cartBar.openAria(itemsLabel, formatAmd(totalPrice))}
        className="pointer-events-auto mx-auto flex w-full max-w-[420px] animate-toast-in items-center gap-2.5 rounded-2xl bg-espresso p-2 pl-3.5 pr-2 text-cream shadow-[0_20px_44px_-18px_rgba(24,15,10,0.95)] ring-1 ring-white/10 transition-transform active:scale-[0.99]"
      >
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-gold-soft ring-1 ring-inset ring-white/10">
          <ShoppingBag size={18} strokeWidth={1.9} />
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[9px] font-extrabold text-espresso ring-2 ring-espresso">
            {totalItems}
          </span>
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className="block text-[8.5px] font-semibold uppercase tracking-[0.2em] text-cream/40">
            {t.cartBar.kicker}
          </span>
          <span className="mt-0.5 block truncate text-[12.5px] font-semibold">
            {itemsLabel} ·{" "}
            <span className="text-gold-soft">{formatAmd(totalPrice)}</span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-xl bg-gold px-3 py-2.5 text-[11px] font-bold text-espresso">
          {t.cartBar.view}
          <ArrowRight size={14} strokeWidth={2.3} />
        </span>
      </button>
    </div>
  );
}

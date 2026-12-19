"use client";

import { BellRing, Coffee, MapPin, Pencil, ReceiptText } from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { CategoryIcon } from "@/components/category-icon";
import { LanguageSwitcher } from "@/components/menu/language-switcher";
import { CATEGORIES } from "@/lib/menu-data";
import { getDictionary } from "@/lib/translations";
import type { CategoryId } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MenuHeaderProps {
  category: CategoryId;
  table: string;
  onCategoryChange: (category: CategoryId) => void;
  onOpenTable: () => void;
  onCallWaiter: () => void;
  onRequestBill: () => void;
  waiterCooldown?: number;
  billCooldown?: number;
}

export function MenuHeader({
  category,
  table,
  onCategoryChange,
  onOpenTable,
  onCallWaiter,
  onRequestBill,
  waiterCooldown = 0,
  billCooldown = 0,
}: MenuHeaderProps) {
  const { locale } = useCafe();
  const t = getDictionary(locale);

  return (
    <header className="sticky top-0 z-40">
      <div className="border-b border-espresso/[0.07] bg-cream/92 backdrop-blur-xl lg:rounded-t-[2.5rem]">
        <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-espresso text-gold-soft shadow-[inset_0_1px_0_rgba(255,255,255,.12)]">
              <Coffee size={19} strokeWidth={1.8} />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-cream bg-gold" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-[20px] font-semibold leading-none tracking-[0.01em] text-espresso">
                Aroma
              </p>
              <p className="mt-1 truncate text-[8px] font-semibold uppercase tracking-[0.14em] text-espresso/40">
                {t.header.tagline}
              </p>
            </div>
          </div>

          <LanguageSwitcher />
        </div>

        <div className="flex items-center gap-1.5 px-4 pb-2.5">
          <button
            type="button"
            onClick={onOpenTable}
            aria-label={t.header.changeTableAria(table)}
            className="flex min-w-0 shrink-0 items-center gap-1.5 rounded-full border border-espresso/10 bg-white/80 py-1 pl-1.5 pr-2.5 shadow-[0_2px_8px_rgba(44,30,22,0.04)] transition active:scale-95"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-espresso text-cream">
              <MapPin size={12} strokeWidth={2} />
            </span>
            <span className="text-left leading-none">
              <span className="block text-[7.5px] font-semibold uppercase tracking-[0.16em] text-espresso/40">
                {t.header.tableLabel}
              </span>
              <span className="mt-0.5 block max-w-[64px] truncate text-[11.5px] font-bold text-espresso">
                #{table}
              </span>
            </span>
            <Pencil size={10} className="hidden shrink-0 text-espresso/30 sm:block" />
          </button>

          <button
            type="button"
            onClick={onRequestBill}
            disabled={billCooldown > 0}
            aria-label={
              billCooldown > 0
                ? t.header.sentCooldown(billCooldown)
                : t.header.billAria
            }
            title={t.header.billAria}
            className="flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border border-espresso/10 bg-white/85 px-2.5 text-espresso shadow-[0_2px_8px_rgba(44,30,22,0.04)] transition hover:border-gold/40 hover:bg-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
          >
            <ReceiptText size={15} strokeWidth={2} className="shrink-0 text-gold" />
            <span className="truncate text-[10.5px] font-bold leading-none">
              {billCooldown > 0
                ? t.header.sentCooldown(billCooldown)
                : t.header.bill}
            </span>
          </button>

          <button
            type="button"
            onClick={onCallWaiter}
            disabled={waiterCooldown > 0}
            aria-label={
              waiterCooldown > 0
                ? t.header.sentCooldown(waiterCooldown)
                : t.header.callWaiterAria
            }
            title={t.header.callWaiterAria}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-gold px-3 text-espresso shadow-[0_8px_18px_-10px_rgba(217,119,6,0.95)] transition hover:bg-gold-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
          >
            <BellRing size={15} strokeWidth={2.1} />
            <span className="whitespace-nowrap text-[10.5px] font-bold leading-none">
              {waiterCooldown > 0
                ? t.header.sentCooldown(waiterCooldown)
                : t.header.callWaiter}
            </span>
          </button>
        </div>

        <div className="relative">
          <nav
            aria-label={t.header.navAria}
            className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3"
          >
            {CATEGORIES.map((item) => {
              const active = item.id === category;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onCategoryChange(item.id)}
                  aria-pressed={active}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition-all duration-200",
                    active
                      ? "border-espresso bg-espresso text-cream shadow-[0_5px_14px_-6px_rgba(44,30,22,0.65)]"
                      : "border-espresso/10 bg-white/60 text-espresso/55 hover:border-espresso/20 hover:text-espresso",
                  )}
                >
                  <CategoryIcon
                    category={item.id}
                    size={14}
                    strokeWidth={active ? 2.2 : 1.8}
                  />
                  {t.categories[item.id]}
                </button>
              );
            })}
          </nav>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-cream via-cream/75 to-transparent"
          />
        </div>
      </div>
    </header>
  );
}

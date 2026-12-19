"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Check, Plus } from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { formatAmd } from "@/lib/format";
import { getDefaultLineId } from "@/lib/modifiers";
import { getDictionary, localizeMenuItem } from "@/lib/translations";
import type { MenuItem } from "@/lib/types";
import { getUpsellSuggestions } from "@/lib/upsell";
import { cn } from "@/lib/utils";

const ADDED_HOLD_MS = 900;

interface CartUpsellProps {
  onQuickAdd?: (item: MenuItem, lineId: string) => void;
}

interface HeldItem {
  item: MenuItem;
  index: number;
}

export function CartUpsell({ onQuickAdd }: CartUpsellProps) {
  const { menu, cartDetails, addToCart, locale } = useCafe();
  const t = getDictionary(locale);
  const [added, setAdded] = useState<HeldItem | null>(null);
  const timerRef = useRef<number | null>(null);

  const suggestions = useMemo(
    () => getUpsellSuggestions(menu, cartDetails),
    [menu, cartDetails],
  );

  // Keep the just-added card in place for a beat so the confirmation
  // animation can play before it leaves the recommendation strip.
  const displayItems = useMemo(() => {
    if (!added) return suggestions;
    if (suggestions.some((item) => item.id === added.item.id)) {
      return suggestions;
    }
    const next = [...suggestions];
    next.splice(Math.min(added.index, next.length), 0, added.item);
    return next.slice(0, 3);
  }, [suggestions, added]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!displayItems.length) return null;

  function handleAdd(item: MenuItem, index: number) {
    const lineId = getDefaultLineId(item);
    addToCart(item.id);
    setAdded({ item, index });
    onQuickAdd?.(item, lineId);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setAdded(null), ADDED_HOLD_MS);
  }

  return (
    <section
      aria-label={t.upsell.aria}
      className="mb-4 mt-1 animate-upsell-in"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11.5px] font-semibold text-espresso">
          {t.upsell.title}
        </h3>
        <span className="shrink-0 text-[8px] font-medium uppercase tracking-[0.14em] text-espresso/30">
          {t.upsell.badge}
        </span>
      </div>

      <div className="no-scrollbar -mx-5 mt-2.5 flex gap-2.5 overflow-x-auto px-5 pb-1.5">
        {displayItems.map((item, index) => {
          const isAdded = added?.item.id === item.id;
          const popular = item.tags.includes("popular");
          const displayItem = localizeMenuItem(item, locale);

          return (
            <article
              key={item.id}
              className={cn(
                "group flex w-[146px] shrink-0 flex-col overflow-hidden rounded-2xl bg-white ring-1 transition-all duration-300",
                isAdded
                  ? "animate-upsell-added ring-gold shadow-[0_12px_26px_-16px_rgba(217,119,6,0.9)]"
                  : "ring-espresso/[0.07] shadow-[0_6px_18px_-14px_rgba(44,30,22,0.4)]",
              )}
            >
              <div className="relative h-[70px] w-full overflow-hidden bg-cream-deep">
                <Image
                  src={item.image}
                  alt={displayItem.imageAlt}
                  fill
                  sizes="146px"
                  className={cn(
                    "object-cover transition-transform duration-500",
                    isAdded ? "scale-105" : "group-hover:scale-105",
                  )}
                />
                {popular ? (
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-espresso/90 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-[0.06em] text-gold-soft">
                    {t.tags.popular}
                  </span>
                ) : null}
                {isAdded ? (
                  <span className="absolute inset-0 flex animate-fade-in items-center justify-center bg-gold/25 backdrop-blur-[1px]">
                    <span className="flex h-7 w-7 animate-badge-pop items-center justify-center rounded-full bg-espresso text-gold-soft shadow-lg">
                      <Check size={14} strokeWidth={3} />
                    </span>
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-2">
                <h4 className="line-clamp-2 min-h-[27px] text-[10.5px] font-semibold leading-[1.3] text-espresso">
                  {displayItem.name}
                </h4>
                <div className="mt-auto flex items-center justify-between gap-1 pt-1.5">
                  <span className="text-[11px] font-extrabold tracking-tight tabular-nums text-espresso">
                    {formatAmd(item.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAdd(item, index)}
                    disabled={isAdded}
                    aria-label={t.upsell.addAria(displayItem.name)}
                    className={cn(
                      "inline-flex h-7 shrink-0 items-center gap-0.5 rounded-full px-2 text-[8.5px] font-bold transition-all duration-200 active:scale-90",
                      isAdded
                        ? "bg-gold text-espresso"
                        : "bg-espresso text-cream hover:bg-gold hover:text-espresso",
                    )}
                  >
                    {isAdded ? (
                      <Check size={10} strokeWidth={3} />
                    ) : (
                      <Plus size={10} strokeWidth={3} />
                    )}
                    {isAdded ? t.upsell.added : t.upsell.add}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

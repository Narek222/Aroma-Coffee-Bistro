"use client";

import Image from "next/image";
import {
  Flame,
  Leaf,
  Plus,
  SearchX,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { getDictionary, localizeMenuItem } from "@/lib/translations";
import type { MenuItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatAmd } from "@/lib/format";

interface MenuGridProps {
  items: MenuItem[];
  categoryLabel: string;
  query: string;
  filterLabel: string | null;
  quantities: Record<string, number>;
  loading?: boolean;
  onAdd: (item: MenuItem) => void;
  onReset: () => void;
}

export function MenuGrid({
  items,
  categoryLabel,
  query,
  filterLabel,
  quantities,
  loading = false,
  onAdd,
  onReset,
}: MenuGridProps) {
  const { locale } = useCafe();
  const t = getDictionary(locale);

  return (
    <section className="px-4 pb-2 pt-5">
      <div className="flex items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-[8.5px] font-bold uppercase tracking-[0.24em] text-gold">
            {query
              ? t.grid.searchResults
              : filterLabel
                ? `${t.grid.filterPrefix} · ${filterLabel}`
                : t.grid.fresh}
          </p>
          <h2 className="mt-1 truncate font-display text-[21px] font-semibold leading-tight text-espresso">
            {query ? `«${query}»` : categoryLabel}
          </h2>
        </div>
        <span className="mb-0.5 shrink-0 rounded-full border border-espresso/10 bg-white/60 px-2.5 py-1 text-[9px] font-medium text-espresso/40">
          {loading ? "…" : t.grid.positionCount(items.length)}
        </span>
      </div>

      {loading ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-2xl bg-white ring-1 ring-espresso/[0.06]"
            >
              <div className="aspect-[5/4] animate-pulse bg-cream-deep" />
              <div className="space-y-2 p-2.5">
                <div className="h-3 w-4/5 animate-pulse rounded-full bg-espresso/[0.06]" />
                <div className="h-2.5 w-full animate-pulse rounded-full bg-espresso/[0.04]" />
                <div className="h-6 w-16 animate-pulse rounded-full bg-espresso/[0.05]" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-[26px] border border-dashed border-espresso/15 bg-white/55 px-6 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-espresso/[0.05] text-espresso/35">
            <SearchX size={24} strokeWidth={1.6} />
          </div>
          <h3 className="mt-3 font-display text-lg font-semibold">
            {t.grid.emptyTitle}
          </h3>
          <p className="mt-1 max-w-[230px] text-[11px] leading-relaxed text-espresso/45">
            {t.grid.emptyText}
          </p>
          <button
            type="button"
            onClick={onReset}
            className="mt-4 rounded-full bg-espresso px-4 py-2 text-[10.5px] font-semibold text-cream transition hover:bg-espresso-soft active:scale-95"
          >
            {t.grid.emptyAction}
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {items.map((item, index) => {
            const qty = quantities[item.id] ?? 0;
            const popular = item.tags.includes("popular");
            const vegan = item.tags.includes("vegan");
            const sugarFree = item.tags.includes("sugar-free");
            const displayItem = localizeMenuItem(item, locale);

            return (
              <article
                key={item.id}
                data-cursor="hover"
                role="button"
                tabIndex={0}
                aria-label={
                  item.available
                    ? t.grid.customizeAria(displayItem.name)
                    : t.grid.soldOutAria(displayItem.name)
                }
                onClick={() => {
                  if (item.available) onAdd(item);
                }}
                onKeyDown={(event) => {
                  if (!item.available) return;
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onAdd(item);
                  }
                }}
                className={cn(
                  "group relative overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_-18px_rgba(44,30,22,0.45)] ring-1 ring-espresso/[0.06] transition-all duration-300",
                  item.available
                    ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-20px_rgba(44,30,22,0.55)]"
                    : "cursor-default ring-espresso/[0.04]",
                )}
              >
                <div className="relative aspect-[5/4] overflow-hidden bg-cream-deep">
                  <Image
                    src={item.image}
                    alt={displayItem.imageAlt}
                    fill
                    sizes="(max-width: 460px) 45vw, 200px"
                    priority={index < 2}
                    className={cn(
                      "object-cover transition-transform duration-700 ease-out",
                      item.available ? "group-hover:scale-[1.045]" : "grayscale",
                    )}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/40 via-transparent to-espresso/5" />

                  {popular && item.available ? (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-espresso/90 px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.08em] text-gold-soft backdrop-blur-sm">
                      <Flame size={8.5} strokeWidth={2.4} />
                      {t.tags.popular}
                    </span>
                  ) : null}

                  {item.available ? (
                    <div className="absolute bottom-2 left-2 flex gap-1">
                      {vegan ? (
                        <span
                          title={t.tags.vegan}
                          className="flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-emerald-700 shadow-sm"
                        >
                          <Leaf size={10} strokeWidth={2.2} />
                        </span>
                      ) : null}
                      {sugarFree ? (
                        <span
                          title={t.tags["sugar-free"]}
                          className="flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-amber-700 shadow-sm"
                        >
                          <Sparkles size={10} strokeWidth={2.2} />
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  {!item.available ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-cream/55 backdrop-blur-[1.5px]">
                      <span className="rounded-full bg-espresso/90 px-2.5 py-1 text-[9px] font-semibold text-cream">
                        {t.grid.soldOut}
                      </span>
                    </div>
                  ) : (
                    <span className="pointer-events-none absolute right-2 top-2 flex -translate-y-1 items-center gap-1 rounded-full bg-espresso/85 px-2.5 py-1 text-[8px] font-semibold text-cream opacity-0 shadow-lg backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <SlidersHorizontal size={9} strokeWidth={2.4} />
                      {t.grid.customize}
                    </span>
                  )}
                </div>

                <div className="px-2.5 pt-2.5">
                  <h3 className="line-clamp-2 min-h-[32px] text-[12.5px] font-semibold leading-[1.3] text-espresso">
                    {displayItem.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 min-h-[28px] text-[9.5px] leading-[1.5] text-espresso/45">
                    {displayItem.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-1 px-2.5 pb-2.5 pt-1.5">
                  <div className="flex min-w-0 flex-col leading-none">
                    <span className="text-[12.5px] font-extrabold tracking-tight text-espresso">
                      {formatAmd(item.price)}
                    </span>
                    {item.available ? (
                      <span className="mt-1.5 inline-flex items-center gap-0.5 text-[8px] font-semibold text-gold">
                        <SlidersHorizontal size={8.5} strokeWidth={2.4} />
                        {t.grid.customize}
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (item.available) onAdd(item);
                    }}
                    disabled={!item.available}
                    aria-label={
                      item.available
                        ? t.grid.addToCartAria(displayItem.name)
                        : t.grid.soldOutAria(displayItem.name)
                    }
                    className={cn(
                      "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 active:scale-90",
                      item.available
                        ? qty > 0
                          ? "bg-gold text-espresso shadow-[0_5px_12px_-6px_rgba(217,119,6,0.9)] hover:bg-gold-soft"
                          : "bg-espresso text-cream hover:bg-gold hover:text-espresso"
                        : "cursor-not-allowed bg-espresso/[0.07] text-espresso/25",
                    )}
                  >
                    <Plus size={16} strokeWidth={2.2} />
                    {qty > 0 ? (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-espresso px-1 text-[8px] font-bold text-cream ring-2 ring-white">
                        {qty}
                      </span>
                    ) : null}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

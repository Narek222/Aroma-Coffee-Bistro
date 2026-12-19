"use client";

import {
  Flame,
  LayoutGrid,
  Leaf,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { getDictionary } from "@/lib/translations";
import type { FilterId } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS: {
  id: FilterId;
  icon: typeof LayoutGrid;
}[] = [
  { id: "all", icon: LayoutGrid },
  { id: "sugar-free", icon: Sparkles },
  { id: "vegan", icon: Leaf },
  { id: "popular", icon: Flame },
];

interface MenuToolbarProps {
  query: string;
  onQueryChange: (query: string) => void;
  filter: FilterId;
  onFilterChange: (filter: FilterId) => void;
}

export function MenuToolbar({
  query,
  onQueryChange,
  filter,
  onFilterChange,
}: MenuToolbarProps) {
  const { locale } = useCafe();
  const t = getDictionary(locale);

  return (
    <section className="px-4 pt-5">
      <div className="relative">
        <Search
          size={17}
          strokeWidth={1.9}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-espresso/35"
        />
        <input
          type="text"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={t.toolbar.searchPlaceholder}
          aria-label={t.toolbar.searchAria}
          autoComplete="off"
          className="h-12 w-full rounded-2xl border border-espresso/[0.09] bg-white pl-11 pr-10 text-[12.5px] text-espresso shadow-[0_3px_14px_rgba(44,30,22,0.035)] outline-none transition placeholder:text-espresso/30 focus:border-gold/50 focus:ring-4 focus:ring-gold/10"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label={t.toolbar.clearSearch}
            className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-espresso/[0.06] text-espresso/45 transition hover:bg-espresso/10 hover:text-espresso"
          >
            <X size={14} />
          </button>
        ) : null}
      </div>

      <div
        className="no-scrollbar -mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 pb-0.5"
        role="group"
        aria-label={t.toolbar.filterGroupAria}
      >
        {FILTERS.map((item) => {
          const active = filter === item.id;
          const Icon = item.icon;
          const label =
            item.id === "all" ? t.toolbar.filterAll : t.tags[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onFilterChange(item.id)}
              aria-pressed={active}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10.5px] font-semibold transition-all duration-200",
                active
                  ? "border-espresso bg-espresso text-cream shadow-[0_4px_10px_-5px_rgba(44,30,22,0.55)]"
                  : "border-espresso/[0.09] bg-white/70 text-espresso/50 hover:border-espresso/20 hover:text-espresso",
              )}
            >
              <Icon
                size={12.5}
                strokeWidth={active ? 2.4 : 1.9}
                className={cn(
                  item.id === "popular" && active && "text-gold-soft",
                  item.id === "vegan" && active && "text-emerald-300",
                )}
              />
              {label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  CircleCheck,
  LoaderCircle,
  PackageSearch,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { CategoryIcon } from "@/components/category-icon";
import { MenuItemForm } from "@/components/admin/menu-item-form";
import { formatAmd } from "@/lib/format";
import { TAG_LABELS } from "@/lib/labels";
import { CATEGORIES } from "@/lib/menu-data";
import type { MenuItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ToastState {
  message: string;
  tone: "success" | "error";
}

export function MenuManager() {
  const { menu, toggleAvailability, deleteMenuItem, hydrated } = useCafe();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  function showToast(message: string, tone: ToastState["tone"] = "success") {
    setToast({ message, tone });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3000);
  }

  function handleCreated() {
    setQuery("");
    showToast("Նոր ուտեստը հաջողությամբ ավելացվեց");
  }

  async function handleDelete(item: MenuItem) {
    const confirmed = window.confirm(
      "Վստա՞հ եք, որ ուզում եք ջնջել այս ուտեստը",
    );
    if (!confirmed) return;

    setDeletingId(item.id);
    const result = await deleteMenuItem(item.id);
    setDeletingId(null);

    if (result.ok) {
      showToast(`«${item.name}» ուտեստը ջնջվեց։`);
      return;
    }

    showToast(
      result.error ?? "Ուտեստը չհաջողվեց ջնջել։ Փորձեք կրկին։",
      "error",
    );
  }

  const availableCount = menu.filter((item) => item.available).length;
  const outOfStockCount = menu.length - availableCount;

  const normalizedQuery = query.trim().toLocaleLowerCase("hy-AM");

  const groups = useMemo(
    () =>
      CATEGORIES.map((category) => {
        const items = menu.filter((item) => {
          if (item.category !== category.id) return false;
          if (!normalizedQuery) return true;
          return `${item.name} ${item.description}`
            .toLocaleLowerCase("hy-AM")
            .includes(normalizedQuery);
        });
        return { ...category, items };
      }).filter((group) => group.items.length > 0),
    [menu, normalizedQuery],
  );

  return (
    <section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-[22px] font-semibold text-espresso">
            Ճաշացանկի կառավարում
          </h2>
          <p className="mt-1 max-w-xl text-[10.5px] leading-relaxed text-espresso/40">
            Փոխարկեք դիրքերի առկայությունը, ավելացրեք նոր ուտեստ կամ ջնջեք
            հինը։ Հաճախորդի ճաշացանկը թարմացվում է անմիջապես, առանց էջը
            թարմացնելու։
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-espresso px-4 text-[10.5px] font-semibold text-cream shadow-[0_8px_18px_-12px_rgba(44,30,22,0.9)] transition hover:bg-espresso-soft active:scale-[0.99]"
          >
            <Plus size={14} strokeWidth={2.4} className="text-gold-soft" />
            Ավելացնել նոր ուտեստ
          </button>

          <div className="relative w-full sm:w-56">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-espresso/30"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Փնտրել ուտեստ…"
              aria-label="Փնտրել ուտեստ ճաշացանկում"
              className="h-10 w-full rounded-xl border border-espresso/[0.09] bg-white pl-9 pr-3 text-[11px] text-espresso outline-none transition placeholder:text-espresso/30 focus:border-gold/50 focus:ring-4 focus:ring-gold/10"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full border border-espresso/10 bg-white px-2.5 py-1 text-[8.5px] font-medium text-espresso/45">
          {menu.length} դիրք
        </span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[8.5px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200/60">
          {availableCount} առկա
        </span>
        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[8.5px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200/60">
          {outOfStockCount} վերջացել
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-espresso/15 px-2.5 py-1 text-[8px] text-espresso/35">
          <Sparkles size={9} className="text-gold" />
          Փոփոխությունները պահվում են Supabase-ում
        </span>
      </div>

      {!hydrated ? (
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-2xl bg-white ring-1 ring-espresso/[0.05]"
            />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-espresso/15 bg-white/60 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-espresso/[0.05] text-espresso/30">
            <PackageSearch size={22} strokeWidth={1.6} />
          </div>
          <p className="mt-3 font-display text-lg font-semibold">
            Ուտեստ չգտնվեց
          </p>
          <p className="mt-1 text-[10.5px] text-espresso/40">
            Փորձեք որոնել այլ անվանումով։
          </p>
        </div>
      ) : (
        groups.map((group) => {
          const groupAvailable = group.items.filter(
            (item) => item.available,
          ).length;

          return (
            <div
              key={group.id}
              className="mt-4 overflow-hidden rounded-2xl bg-white shadow-[0_4px_18px_rgba(44,30,22,0.035)] ring-1 ring-espresso/[0.06]"
            >
              <div className="flex items-center justify-between gap-2 border-b border-espresso/[0.06] bg-cream/60 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-espresso/[0.06] text-espresso/55">
                    <CategoryIcon category={group.id} size={13} />
                  </span>
                  <h3 className="text-[11px] font-semibold text-espresso">
                    {group.label}
                  </h3>
                  <span className="text-[8.5px] text-espresso/30">
                    {group.items.length} դիրք
                  </span>
                </div>
                <span
                  className={cn(
                    "text-[8px] font-semibold",
                    groupAvailable === group.items.length
                      ? "text-emerald-600"
                      : "text-rose-500",
                  )}
                >
                  {groupAvailable}/{group.items.length} առկա
                </span>
              </div>

              <ul className="divide-y divide-espresso/[0.05]">
                {group.items.map((item) => (
                  <li
                    key={item.id}
                    className={cn(
                      "flex items-center gap-3 px-4 py-2.5 transition-colors",
                      !item.available && "bg-espresso/[0.015]",
                    )}
                  >
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-cream-deep ring-1 ring-espresso/[0.05]">
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        sizes="44px"
                        className={cn(
                          "object-cover transition",
                          !item.available && "grayscale",
                        )}
                      />
                      {!item.available ? (
                        <span className="absolute inset-0 bg-cream/30" />
                      ) : null}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "truncate text-[11.5px] font-semibold text-espresso",
                          !item.available && "text-espresso/45",
                        )}
                      >
                        {item.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-[8.5px] text-espresso/35">
                        <span className="font-semibold text-espresso/50">
                          {formatAmd(item.price)}
                        </span>
                        {item.tags.length > 0 ? (
                          <>
                            <span>·</span>
                            <span className="truncate">
                              {item.tags.map((tag) => TAG_LABELS[tag]).join(", ")}
                            </span>
                          </>
                        ) : null}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={cn(
                          "w-[58px] text-right text-[8px] font-semibold",
                          item.available ? "text-emerald-600" : "text-rose-500",
                        )}
                      >
                        {item.available ? "Առկա է" : "Վերջացել է"}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.available}
                        aria-label={`${item.name}․ ${item.available ? "առկա է" : "վերջացել է"}`}
                        onClick={() => toggleAvailability(item.id)}
                        className={cn(
                          "relative h-7 w-11 rounded-full transition-colors duration-200",
                          item.available
                            ? "bg-emerald-600"
                            : "bg-espresso/20",
                        )}
                      >
                        <span
                          className={cn(
                            "absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200",
                            item.available ? "translate-x-4" : "translate-x-0",
                          )}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        disabled={deletingId === item.id}
                        aria-label={`Ջնջել ${item.name} ուտեստը`}
                        title="Ջնջել ուտեստը"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-espresso/30 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === item.id ? (
                          <LoaderCircle
                            size={14}
                            className="animate-spin"
                            aria-hidden
                          />
                        ) : (
                          <Trash2 size={14} aria-hidden />
                        )}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}

      <MenuItemForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onCreated={handleCreated}
      />

      {toast ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex justify-center px-4">
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "flex animate-toast-in items-center gap-2 rounded-full px-4 py-2.5 text-[10.5px] font-medium text-cream shadow-[0_18px_40px_-16px_rgba(20,12,8,0.95)] ring-1 ring-white/10",
              toast.tone === "error" ? "bg-rose-700" : "bg-espresso",
            )}
          >
            {toast.tone === "error" ? (
              <TriangleAlert size={14} className="shrink-0 text-rose-100" />
            ) : (
              <CircleCheck size={14} className="shrink-0 text-gold-soft" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      ) : null}
    </section>
  );
}

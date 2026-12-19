"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Check, Flame, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { Sheet } from "@/components/ui/sheet";
import { formatAmd } from "@/lib/format";
import {
  calculateUnitPrice,
  getModifierGroups,
  isDrinkItem,
  normalizeSelections,
} from "@/lib/modifiers";
import {
  getDictionary,
  localizeMenuItem,
  localizeModifierGroups,
} from "@/lib/translations";
import type {
  MenuItem,
  ModifierChoice,
  ModifierGroup,
  ModifierOption,
  ModifierSelection,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_QTY = 20;

interface ItemCustomizerProps {
  item: MenuItem | null;
  onClose: () => void;
  onAdd: (item: MenuItem, qty: number, selections: ModifierSelection[]) => void;
}

export function ItemCustomizer({ item, onClose, onAdd }: ItemCustomizerProps) {
  return (
    <Sheet
      open={item !== null}
      onClose={onClose}
      labelledBy="customizer-title"
      panelClassName="max-h-[92dvh]"
    >
      {item ? (
        <CustomizerBody
          key={item.id}
          item={item}
          onClose={onClose}
          onAdd={onAdd}
        />
      ) : null}
    </Sheet>
  );
}

function toChoice(selection: ModifierSelection): ModifierChoice {
  return { groupId: selection.groupId, optionId: selection.optionId };
}

function CustomizerBody({
  item,
  onClose,
  onAdd,
}: {
  item: MenuItem;
  onClose: () => void;
  onAdd: (item: MenuItem, qty: number, selections: ModifierSelection[]) => void;
}) {
  const { locale } = useCafe();
  const t = getDictionary(locale);
  const drink = isDrinkItem(item);
  const groups = useMemo(
    () => localizeModifierGroups(getModifierGroups(item), locale),
    [item, locale],
  );
  const displayItem = useMemo(
    () => localizeMenuItem(item, locale),
    [item, locale],
  );
  const [selections, setSelections] = useState<ModifierSelection[]>(() =>
    normalizeSelections(item),
  );
  const [qty, setQty] = useState(1);

  const unitPrice = useMemo(
    () => calculateUnitPrice(item, selections),
    [item, selections],
  );
  const totalPrice = unitPrice * qty;
  const popular = item.tags.includes("popular");

  function isSelected(groupId: string, optionId: string) {
    return selections.some(
      (selection) =>
        selection.groupId === groupId && selection.optionId === optionId,
    );
  }

  function choose(group: ModifierGroup, option: ModifierOption) {
    setSelections((prev) => {
      const others = prev
        .filter((selection) => selection.groupId !== group.id)
        .map(toChoice);
      const current = prev.filter(
        (selection) => selection.groupId === group.id,
      );

      if (group.multi) {
        const exists = current.some(
          (selection) => selection.optionId === option.id,
        );
        const kept = current
          .filter((selection) => selection.optionId !== option.id)
          .map(toChoice);
        return normalizeSelections(item, [
          ...others,
          ...kept,
          ...(exists ? [] : [{ groupId: group.id, optionId: option.id }]),
        ]);
      }

      return normalizeSelections(item, [
        ...others,
        { groupId: group.id, optionId: option.id },
      ]);
    });
  }

  return (
    <>
      <div className="relative h-[152px] shrink-0 overflow-hidden bg-cream-deep">
        <Image
          src={item.image}
          alt={displayItem.imageAlt}
          fill
          sizes="460px"
          className="object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/30 to-espresso/10" />

        {popular ? (
          <span className="absolute left-5 top-4 inline-flex items-center gap-1 rounded-full bg-espresso/85 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.08em] text-gold-soft backdrop-blur-sm">
            <Flame size={9.5} strokeWidth={2.4} />
            {t.tags.popular}
          </span>
        ) : null}

        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-espresso/55 text-cream backdrop-blur-sm transition hover:bg-espresso/80 active:scale-95"
        >
          <X size={16} />
        </button>

        <div className="absolute inset-x-5 bottom-3.5">
          <p className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-gold-soft">
            {t.customizer.kicker}
          </p>
          <h2
            id="customizer-title"
            className="mt-1 font-display text-[22px] font-semibold leading-tight text-cream"
          >
            {displayItem.name}
          </h2>
          <p className="mt-1 text-[10px] font-medium text-cream/75">
            {t.customizer.basePrice(formatAmd(item.price))}
          </p>
        </div>
      </div>

      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-2 pt-4">
        <p className="text-[11px] leading-relaxed text-espresso/50">
          {displayItem.description}
        </p>

        {groups.map((group) => (
          <section key={group.id} className="mt-4 first-of-type:mt-3">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[12.5px] font-semibold text-espresso">
                {group.title}
              </h3>
              {group.hint ? (
                <span className="text-[8.5px] font-medium text-espresso/35">
                  {group.hint}
                </span>
              ) : null}
            </div>

            {group.id === "size" ? (
              <div
                role="radiogroup"
                aria-label={group.title}
                className="mt-2 grid grid-cols-3 gap-2"
              >
                {group.options.map((option) => {
                  const active = isSelected(group.id, option.id);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => choose(group, option)}
                      className={cn(
                        "flex flex-col items-center rounded-2xl border px-2 py-2.5 text-center transition-all duration-200 active:scale-[0.97]",
                        active
                          ? "border-gold bg-gold/[0.09] shadow-[0_10px_20px_-16px_rgba(217,119,6,0.95)] ring-1 ring-inset ring-gold/25"
                          : "border-espresso/[0.08] bg-white hover:border-espresso/20",
                      )}
                    >
                      <span
                        className={cn(
                          "text-[11.5px] font-semibold",
                          active ? "text-espresso" : "text-espresso/65",
                        )}
                      >
                        {option.label}
                      </span>
                      {option.detail ? (
                        <span className="mt-0.5 text-[9px] text-espresso/40">
                          {option.detail}
                        </span>
                      ) : null}
                      <span
                        className={cn(
                          "mt-1.5 rounded-full px-2 py-0.5 text-[8.5px] font-bold tabular-nums transition",
                          active
                            ? "bg-gold text-espresso"
                            : "bg-espresso/[0.05] text-espresso/45",
                        )}
                      >
                        +{formatAmd(option.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div
                role={group.multi ? "group" : "radiogroup"}
                aria-label={group.title}
                className="mt-2 space-y-1.5"
              >
                {group.options.map((option) => {
                  const active = isSelected(group.id, option.id);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role={group.multi ? undefined : "radio"}
                      aria-checked={group.multi ? undefined : active}
                      aria-pressed={group.multi ? active : undefined}
                      onClick={() => choose(group, option)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 active:scale-[0.99]",
                        active
                          ? "border-gold/55 bg-gold/[0.08] ring-1 ring-inset ring-gold/15"
                          : "border-espresso/[0.08] bg-white hover:border-espresso/20",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-[18px] w-[18px] shrink-0 items-center justify-center border transition",
                          group.multi ? "rounded-md" : "rounded-full",
                          active
                            ? "border-gold bg-gold text-espresso"
                            : "border-espresso/20 bg-white",
                        )}
                      >
                        {active ? (
                          <Check size={11} strokeWidth={3.2} />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block text-[11.5px] font-medium leading-tight",
                            active ? "text-espresso" : "text-espresso/70",
                          )}
                        >
                          {option.label}
                          {option.detail ? (
                            <span className="font-normal text-espresso/40">
                              {" "}
                              ({option.detail})
                            </span>
                          ) : null}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "shrink-0 text-[10px] font-bold tabular-nums",
                          option.price > 0 ? "text-gold" : "text-espresso/35",
                        )}
                      >
                        +{formatAmd(option.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        ))}

        {!drink ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-espresso/[0.08] bg-white px-3.5 py-3">
            <div>
              <p className="text-[12px] font-semibold text-espresso">
                {t.customizer.quantity}
              </p>
              <p className="mt-0.5 text-[9px] text-espresso/40">
                {t.customizer.quantityHint}
              </p>
            </div>
            <div className="flex items-center rounded-full border border-espresso/10 bg-cream/60 p-1">
              <button
                type="button"
                onClick={() => setQty((value) => Math.max(1, value - 1))}
                disabled={qty <= 1}
                aria-label={t.customizer.decreaseQty}
                className="flex h-7 w-7 items-center justify-center rounded-full text-espresso/60 transition hover:bg-espresso/[0.06] active:scale-90 disabled:opacity-30"
              >
                <Minus size={12.5} strokeWidth={2.2} />
              </button>
              <span className="w-7 text-center text-[12px] font-bold tabular-nums text-espresso">
                {qty}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQty((value) => Math.min(MAX_QTY, value + 1))
                }
                disabled={qty >= MAX_QTY}
                aria-label={t.customizer.increaseQty}
                className="flex h-7 w-7 items-center justify-center rounded-full text-espresso/60 transition hover:bg-espresso/[0.06] active:scale-90 disabled:opacity-30"
              >
                <Plus size={12.5} strokeWidth={2.2} />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <footer className="shrink-0 border-t border-espresso/[0.08] bg-cream px-5 pb-[max(1.15rem,env(safe-area-inset-bottom))] pt-3">
        <div className="flex items-center justify-between gap-3 text-[10px] text-espresso/45">
          <span>
            {qty > 1
              ? `${formatAmd(unitPrice)} × ${qty}`
              : t.customizer.unitPriceWithExtras}
          </span>
          <span className="font-medium tabular-nums text-espresso/65">
            {formatAmd(unitPrice)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onAdd(item, drink ? 1 : qty, selections)}
          disabled={!item.available}
          className="mt-2.5 flex w-full items-center justify-between gap-2 rounded-2xl bg-espresso px-4 py-3.5 text-cream shadow-[0_14px_26px_-14px_rgba(44,30,22,0.85)] transition hover:bg-espresso-soft active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="flex items-center gap-2 whitespace-nowrap text-[12px] font-semibold">
            <ShoppingBag size={16} className="shrink-0 text-gold-soft" />
            {t.customizer.addToCart}
          </span>
          <span className="shrink-0 whitespace-nowrap text-[13px] font-bold tabular-nums text-gold-soft">
            — {formatAmd(totalPrice)}
          </span>
        </button>
      </footer>
    </>
  );
}

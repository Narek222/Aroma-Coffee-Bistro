"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { ActiveOrderTracker } from "@/components/menu/active-order-tracker";
import { CartBar } from "@/components/menu/cart-bar";
import { CartDrawer } from "@/components/menu/cart-drawer";
import { ItemCustomizer } from "@/components/menu/item-customizer";
import { MenuFooter } from "@/components/menu/menu-footer";
import { MenuGrid } from "@/components/menu/menu-grid";
import { MenuHeader } from "@/components/menu/menu-header";
import { MenuHero } from "@/components/menu/menu-hero";
import { MenuToolbar } from "@/components/menu/menu-toolbar";
import { OrderConfirmation } from "@/components/menu/order-confirmation";
import { RequestBillDialog } from "@/components/menu/request-bill-dialog";
import { TableDialog } from "@/components/menu/table-dialog";
import { WaiterDialog } from "@/components/menu/waiter-dialog";
import { useCooldown } from "@/components/ui/use-cooldown";
import type { BillPaymentMethodId } from "@/lib/bill";
import {
  ACTIVE_ORDER_STORAGE_KEY,
  clearActiveOrderId,
  readActiveOrderId,
  saveActiveOrderId,
} from "@/lib/active-order";
import { formatAmd } from "@/lib/format";
import { CATEGORIES } from "@/lib/menu-data";
import {
  calculateUnitPrice,
  normalizeSelections,
} from "@/lib/modifiers";
import {
  getDictionary,
  localizeMenuItem,
  localizedCartLineTitle,
} from "@/lib/translations";
import type {
  CategoryId,
  FilterId,
  MenuItem,
  ModifierSelection,
  Order,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export function MenuExperience() {
  const {
    table,
    setTable,
    menu,
    orders,
    hydrated,
    cartDetails,
    totalItems,
    totalPrice,
    addToCart,
    callWaiter,
    locale,
  } = useCafe();
  const t = getDictionary(locale);

  const [category, setCategory] = useState<CategoryId>("coffee");
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [tableOpen, setTableOpen] = useState(false);
  const [waiterOpen, setWaiterOpen] = useState(false);
  const [billOpen, setBillOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(
    null,
  );
  const [confirmedOrder, setConfirmedOrder] = useState<number | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const waiterCooldown = useCooldown(30);
  const billCooldown = useCooldown(30);
  const waiterSendingRef = useRef(false);

  useEffect(() => {
    setActiveOrderId(readActiveOrderId());

    function handleStorage(event: StorageEvent) {
      if (event.key === ACTIVE_ORDER_STORAGE_KEY) {
        setActiveOrderId(readActiveOrderId());
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  function showToast(message: string, duration = 2200) {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), duration);
  }

  const searching = query.trim().length > 0;

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return menu.filter((item) => {
      if (!searching && item.category !== category) return false;
      if (filter !== "all" && !item.tags.includes(filter)) return false;
      if (needle) {
        const localized = localizeMenuItem(item, locale);
        const haystack =
          `${item.name} ${item.description} ${localized.name} ${localized.description} ${item.tags
            .map((tag) => t.tags[tag])
            .join(" ")}`.toLocaleLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [category, filter, locale, menu, query, searching, t]);

  const quantities = useMemo(() => {
    const result: Record<string, number> = {};
    for (const line of cartDetails) {
      result[line.itemId] = (result[line.itemId] ?? 0) + line.qty;
    }
    return result;
  }, [cartDetails]);

  const activeCategory = CATEGORIES.find((item) => item.id === category);
  const filterLabel = filter === "all" ? null : t.tags[filter];
  const trackerVisible =
    activeOrderId !== null &&
    orders.some((order) => order.id === activeOrderId);

  function handleCategoryChange(nextCategory: CategoryId) {
    setCategory(nextCategory);
    if (query) setQuery("");
  }

  function handleCustomize(item: MenuItem) {
    if (!item.available) return;
    setCustomizingItem(item);
  }

  function handleCustomizerAdd(
    item: MenuItem,
    qty: number,
    selections: ModifierSelection[],
  ) {
    if (!item.available) return;
    const normalized = normalizeSelections(item, selections);
    addToCart(item.id, qty, normalized);
    setCustomizingItem(null);
    const title = localizedCartLineTitle(item, normalized, locale);
    const total = calculateUnitPrice(item, normalized) * qty;
    showToast(t.toasts.added(title, formatAmd(total)));
  }

  async function handleCallWaiter() {
    if (waiterCooldown.active || waiterSendingRef.current) return;
    waiterSendingRef.current = true;
    setWaiterOpen(true);

    try {
      const sent = await callWaiter(table);
      if (sent) waiterCooldown.start();
    } finally {
      waiterSendingRef.current = false;
    }
  }

  function handleBillSuccess(method: BillPaymentMethodId) {
    billCooldown.start();
    showToast(
      method === "card" ? t.bill.successCard : t.bill.successCash,
      5500,
    );
  }

  function handleOrderConfirmed(order: Order) {
    saveActiveOrderId(order.id);
    setActiveOrderId(order.id);
    setCartOpen(false);
    setConfirmedOrder(order.number);
  }

  function handleDismissActiveOrder() {
    clearActiveOrderId();
    setActiveOrderId(null);
  }

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div
        aria-hidden
        className="stage-texture pointer-events-none fixed inset-0 opacity-70"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed left-[8%] top-[10%] hidden h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.12),transparent_68%)] blur-2xl xl:block"
      />

      <div className="relative mx-auto min-h-dvh w-full max-w-[460px] bg-cream lg:my-6 lg:min-h-[calc(100dvh-3rem)] lg:rounded-[2.5rem] lg:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.65)] lg:ring-1 lg:ring-white/10">
        <MenuHeader
          category={category}
          table={table}
          onCategoryChange={handleCategoryChange}
          onOpenTable={() => setTableOpen(true)}
          onCallWaiter={handleCallWaiter}
          onRequestBill={() => {
            if (!billCooldown.active) setBillOpen(true);
          }}
          waiterCooldown={waiterCooldown.remaining}
          billCooldown={billCooldown.remaining}
        />

        <main className={cn(trackerVisible && "pb-40")}>
          <MenuHero
            table={table}
            onCallWaiter={handleCallWaiter}
            waiterCooldown={waiterCooldown.remaining}
          />
          <MenuToolbar
            query={query}
            onQueryChange={setQuery}
            filter={filter}
            onFilterChange={setFilter}
          />
          <MenuGrid
            items={filteredItems}
            categoryLabel={
              activeCategory ? t.categories[activeCategory.id] : t.grid.menuFallback
            }
            query={query.trim()}
            filterLabel={filterLabel}
            quantities={quantities}
            loading={!hydrated}
            onAdd={handleCustomize}
            onReset={() => {
              setQuery("");
              setFilter("all");
            }}
          />
          <MenuFooter />
        </main>

        <CartBar
          totalItems={totalItems}
          totalPrice={totalPrice}
          onOpen={() => setCartOpen(true)}
        />

        <ActiveOrderTracker
          activeOrderId={activeOrderId}
          onDismiss={handleDismissActiveOrder}
        />

        <div
          className={cn(
            "pointer-events-none fixed inset-x-0 z-[65] flex justify-center px-4 transition-all duration-300",
            trackerVisible
              ? totalItems > 0
                ? "bottom-[280px] lg:bottom-[298px]"
                : "bottom-[200px] lg:bottom-[216px]"
              : totalItems > 0
                ? "bottom-[94px] lg:bottom-[112px]"
                : "bottom-6 lg:bottom-8",
          )}
          role="status"
          aria-live="polite"
        >
          {toast ? (
            <div className="flex animate-toast-in items-center gap-2 rounded-full bg-espresso px-3.5 py-2.5 text-cream shadow-[0_16px_36px_-16px_rgba(20,12,8,0.9)] ring-1 ring-white/10">
              <CheckCircle2 size={14} className="shrink-0 text-gold-soft" />
              <span className="max-w-[310px] text-left text-[10px] font-medium leading-snug">
                {toast}
              </span>
            </div>
          ) : null}
        </div>

        <TableDialog
          open={tableOpen}
          currentTable={table}
          onClose={() => setTableOpen(false)}
          onSave={(nextTable) => {
            setTable(nextTable);
            showToast(t.tableDialog.changedToast(nextTable));
          }}
        />

        <WaiterDialog
          open={waiterOpen}
          table={table}
          onClose={() => setWaiterOpen(false)}
        />

        <RequestBillDialog
          open={billOpen}
          table={table}
          onClose={() => setBillOpen(false)}
          onSuccess={handleBillSuccess}
        />

        <ItemCustomizer
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
          onAdd={handleCustomizerAdd}
        />

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          onConfirmed={handleOrderConfirmed}
        />

        {confirmedOrder !== null ? (
          <OrderConfirmation
            orderNumber={confirmedOrder}
            onClose={() => setConfirmedOrder(null)}
          />
        ) : null}
      </div>
    </div>
  );
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MENU_ITEMS } from "@/lib/menu-data";
import {
  buildCartLineId,
  buildCartLineTitle,
  calculateUnitPrice,
  normalizeSelections,
  selectionFullLabel,
} from "@/lib/modifiers";
import {
  mapMenuItemRow,
  mapOrderRow,
  orderStatusToDb,
  type MenuItemRow,
  type OrderRow,
} from "@/lib/db";
import type { PaymentMethodId } from "@/lib/payments";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { DEFAULT_TABLE, sanitizeTableLabel } from "@/lib/table";
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  isLocale,
} from "@/lib/translations";
import type {
  CafeContextValue,
  CafeState,
  CartDetail,
  Locale,
  MenuItem,
  MenuMutationResult,
  ModifierChoice,
  ModifierSelection,
  NewMenuItemInput,
  Order,
  OrderItem,
  OrderStatus,
  WaiterCall,
} from "@/lib/types";

const MAX_QTY = 20;
/** Matches the 30-second UI cooldown on the "call waiter" action button. */
const WAITER_CALL_COOLDOWN = 30 * 1000;

function createDefaultState(): CafeState {
  return {
    menu: [],
    cart: [],
    cartNote: "",
    orders: [],
    waiterCalls: [],
  };
}

function sortOrders(orders: Order[]) {
  return [...orders].sort((a, b) => b.createdAt - a.createdAt);
}

function upsertOrder(orders: Order[], order: Order) {
  const exists = orders.some((candidate) => candidate.id === order.id);
  const next = exists
    ? orders.map((candidate) => (candidate.id === order.id ? order : candidate))
    : [order, ...orders];
  return sortOrders(next);
}

function upsertMenuItem(menu: MenuItem[], item: MenuItem) {
  const exists = menu.some((candidate) => candidate.id === item.id);
  return exists
    ? menu.map((candidate) => (candidate.id === item.id ? item : candidate))
    : [...menu, item];
}

function errorMessage(error: { message?: string } | null, fallback: string) {
  return error?.message ? `${fallback} (${error.message})` : fallback;
}

function menuPolicyMessage(
  action: "insert" | "delete",
  error: { message?: string } | null,
) {
  const policy = action === "insert" ? "INSERT" : "DELETE";
  const verb = action === "insert" ? "ավելացնել" : "ջնջել";
  return errorMessage(
    error,
    `Ուտեստը չհաջողվեց ${verb}։ Ստուգեք Supabase-ի menu_items աղյուսակի ${policy} RLS քաղաքականությունը (կամ կրկին գործարկեք supabase_schema.sql-ը)։`,
  );
}

const CafeContext = createContext<CafeContextValue | null>(null);

export function CafeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CafeState>(createDefaultState);
  const [hydrated, setHydrated] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [incomingOrder, setIncomingOrder] = useState<Order | null>(null);
  const [table, setTableState] = useState<string>(DEFAULT_TABLE);
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const requested = params.get("table") ?? "";
      const nextTable = sanitizeTableLabel(requested, "");
      if (nextTable) setTableState(nextTable);
    } catch {
      // Ignore malformed URLs.
    }
  }, []);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(stored)) setLocaleState(stored);
    } catch {
      // localStorage can be unavailable in private browsing modes.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    if (!supabase) {
      setState((prev) => ({ ...prev, menu: MENU_ITEMS }));
      setSyncError(
        "Supabase-ը կարգավորված չէ։ Ցուցադրվում է պահուստային ճաշացանկը, իսկ պատվերները հասանելի չեն։ Լրացրեք .env.local ֆայլը։",
      );
      setHydrated(true);
      return;
    }

    const client = supabase;
    let active = true;
    let channel: ReturnType<typeof client.channel> | null = null;

    async function load() {
      const [menuResult, ordersResult] = await Promise.all([
        client
          .from("menu_items")
          .select("*")
          .order("created_at", { ascending: true }),
        client
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      if (!active) return;

      const fetchedMenu = menuResult.error
        ? MENU_ITEMS
        : ((menuResult.data ?? []) as MenuItemRow[]).map(mapMenuItemRow);
      const fetchedOrders = ordersResult.error
        ? []
        : ((ordersResult.data ?? []) as OrderRow[]).map(mapOrderRow);

      const messages: string[] = [];
      if (menuResult.error) {
        messages.push(
          errorMessage(
            menuResult.error,
            "Ճաշացանկը Supabase-ից բեռնել չհաջողվեց։ Ցուցադրվում է պահուստային ցանկը։",
          ),
        );
      }
      if (ordersResult.error) {
        messages.push(
          errorMessage(
            ordersResult.error,
            "Պատվերները Supabase-ից բեռնել չհաջողվեց։",
          ),
        );
      }

      setState((prev) => {
        const availableIds = new Set(
          fetchedMenu
            .filter((item) => item.available)
            .map((item) => item.id),
        );
        return {
          ...prev,
          menu: fetchedMenu,
          orders: fetchedOrders,
          cart: prev.cart.filter((line) => availableIds.has(line.itemId)),
        };
      });
      setSyncError(messages.length ? messages.join(" ") : null);
      setHydrated(true);
    }

    async function start() {
      await load();
      if (!active) return;

      channel = client
        .channel("aroma-cafe-realtime")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "menu_items" },
          (payload) => {
            if (payload.eventType === "DELETE") {
              const removedId = (payload.old as { id?: string }).id;
              if (!removedId) return;
              setState((prev) => ({
                ...prev,
                menu: prev.menu.filter((item) => item.id !== removedId),
                cart: prev.cart.filter((line) => line.itemId !== removedId),
              }));
              return;
            }

            const row = payload.new as MenuItemRow;
            if (!row?.id) return;
            const item = mapMenuItemRow(row);

            setState((prev) => ({
              ...prev,
              menu: upsertMenuItem(prev.menu, item),
              cart: item.available
                ? prev.cart
                : prev.cart.filter((line) => line.itemId !== item.id),
            }));
          },
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "orders" },
          (payload) => {
            if (payload.eventType === "DELETE") {
              const removedId = (payload.old as { id?: string }).id;
              if (!removedId) return;
              setState((prev) => ({
                ...prev,
                orders: prev.orders.filter((order) => order.id !== removedId),
              }));
              return;
            }

            const row = payload.new as OrderRow;
            if (!row?.id) return;
            const order = mapOrderRow(row);

            setState((prev) => ({
              ...prev,
              orders: upsertOrder(prev.orders, order),
            }));

            if (payload.eventType === "INSERT") {
              setIncomingOrder(order);
            }
          },
        )
        .subscribe((status) => {
          if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            setSyncError(
              "Կենդանի կապը Supabase-ի հետ ընդհատվեց։ Թարմացրեք էջը։",
            );
          }
        });
    }

    void start();

    return () => {
      active = false;
      if (channel) client.removeChannel(channel);
    };
  }, []);

  const setTable = useCallback((nextTable: string) => {
    const safeTable = sanitizeTableLabel(nextTable);
    setTableState(safeTable);

    try {
      const url = new URL(window.location.href);
      url.searchParams.set("table", safeTable);
      window.history.replaceState(
        window.history.state,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
    } catch {
      // URL updates are a progressive enhancement.
    }
  }, []);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore unavailable storage.
    }
  }, []);

  const cartDetails = useMemo<CartDetail[]>(
    () =>
      state.cart.flatMap((line) => {
        const item = state.menu.find(
          (candidate) => candidate.id === line.itemId,
        );
        if (!item) return [];
        const selections = normalizeSelections(item, line.selections ?? []);
        return [
          {
            ...line,
            selections,
            item,
            title: buildCartLineTitle(item.name, selections),
            unitPrice: calculateUnitPrice(item, selections),
          },
        ];
      }),
    [state.cart, state.menu],
  );

  const totalItems = useMemo(
    () => cartDetails.reduce((sum, line) => sum + line.qty, 0),
    [cartDetails],
  );

  const totalPrice = useMemo(
    () =>
      cartDetails.reduce((sum, line) => sum + line.unitPrice * line.qty, 0),
    [cartDetails],
  );

  const addToCart = useCallback(
    (itemId: string, qty = 1, selections?: ModifierChoice[]) => {
      setState((prev) => {
        const item = prev.menu.find((candidate) => candidate.id === itemId);
        if (!item || !item.available) return prev;

        const amount = Math.min(
          MAX_QTY,
          Math.max(1, Math.floor(Number.isFinite(qty) ? qty : 1)),
        );
        const normalized: ModifierSelection[] = normalizeSelections(
          item,
          selections ?? [],
        );
        const lineId = buildCartLineId(item.id, normalized);
        const existing = prev.cart.find((line) => line.id === lineId);
        const nextCart = existing
          ? prev.cart.map((line) =>
              line.id === lineId
                ? { ...line, qty: Math.min(MAX_QTY, line.qty + amount) }
                : line,
            )
          : [...prev.cart, { id: lineId, itemId, qty: amount, selections: normalized }];
        return { ...prev, cart: nextCart };
      });
    },
    [],
  );

  const setCartQty = useCallback((lineId: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      cart:
        qty <= 0
          ? prev.cart.filter((line) => line.id !== lineId)
          : prev.cart.map((line) =>
              line.id === lineId
                ? { ...line, qty: Math.min(MAX_QTY, Math.floor(qty)) }
                : line,
            ),
    }));
  }, []);

  const removeFromCart = useCallback((lineId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((line) => line.id !== lineId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [], cartNote: "" }));
  }, []);

  const setCartNote = useCallback((note: string) => {
    setState((prev) => ({ ...prev, cartNote: note.slice(0, 160) }));
  }, []);

  const confirmOrder = useCallback(
    async (
      orderTable: string,
      paymentMethod: PaymentMethodId,
    ): Promise<Order | null> => {
      const orderItems: OrderItem[] = cartDetails.flatMap((line) => {
        if (!line.item.available) return [];
        const modifiers = line.selections.map((selection) => ({
          group: selection.groupLabel,
          option: selectionFullLabel(selection),
          price: selection.price,
        }));
        return [
          {
            itemId: line.item.id,
            name: line.title,
            price: line.unitPrice,
            qty: line.qty,
            ...(modifiers.length ? { modifiers } : {}),
          },
        ];
      });

      if (!orderItems.length) return null;

      if (!supabase) {
        setSyncError(
          "Supabase-ը կարգավորված չէ։ Լրացրեք .env.local ֆայլը և վերագործարկեք հավելվածը։",
        );
        return null;
      }

      const note = state.cartNote.trim();
      const total = orderItems.reduce(
        (sum, item) => sum + item.price * item.qty,
        0,
      );

      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tableNumber: orderTable,
            items: orderItems,
            note,
            totalPrice: total,
            paymentMethod,
          }),
        });
        const payload = (await response.json().catch(() => null)) as
          | { order?: OrderRow; orderNumber?: number; error?: string }
          | null;

        if (!response.ok || !payload?.order) {
          throw new Error(
            payload?.error ?? "Պատվերը չհաջողվեց ուղարկել։ Փորձեք կրկին։",
          );
        }

        // Prefer the order_number stored in the returned row, with the
        // top-level response value as a fallback, so the active order always
        // displays the database-generated number.
        const order = mapOrderRow({
          ...payload.order,
          order_number:
            Number(payload.order.order_number) ||
            Number(payload.orderNumber) ||
            0,
        });
        setState((prev) => ({
          ...prev,
          cart: [],
          cartNote: "",
          orders: upsertOrder(prev.orders, order),
        }));
        setSyncError(null);
        return order;
      } catch (error) {
        setSyncError(
          error instanceof Error
            ? error.message
            : "Պատվերը չհաջողվեց ուղարկել։",
        );
        return null;
      }
    },
    [cartDetails, state.cartNote],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      const previous = state.orders.find((order) => order.id === orderId);
      if (!previous || previous.status === status) return;

      if (!supabase) {
        setSyncError(
          "Supabase-ը կարգավորված չէ։ Կարգավիճակը չի պահվի։",
        );
        return;
      }

      const optimistic: Order = { ...previous, status };
      setState((prev) => ({
        ...prev,
        orders: upsertOrder(prev.orders, optimistic),
      }));

      const { error } = await supabase
        .from("orders")
        .update({ status: orderStatusToDb(status) })
        .eq("id", orderId);

      if (error) {
        setState((prev) => ({
          ...prev,
          orders: upsertOrder(prev.orders, previous),
        }));
        setSyncError(
          errorMessage(
            error,
            "Պատվերի կարգավիճակը չհաջողվեց փոխել։",
          ),
        );
      }
    },
    [state.orders],
  );

  const toggleAvailability = useCallback(
    async (itemId: string) => {
      const previous = state.menu.find((item) => item.id === itemId);
      if (!previous) return;

      if (!supabase) {
        setSyncError(
          "Supabase-ը կարգավորված չէ։ Առկայությունը չի պահվի։",
        );
        return;
      }

      const nextAvailable = !previous.available;
      const optimistic: MenuItem = { ...previous, available: nextAvailable };

      setState((prev) => ({
        ...prev,
        menu: upsertMenuItem(prev.menu, optimistic),
        cart: nextAvailable
          ? prev.cart
          : prev.cart.filter((line) => line.itemId !== itemId),
      }));

      const { error } = await supabase
        .from("menu_items")
        .update({ is_available: nextAvailable })
        .eq("id", itemId);

      if (error) {
        setState((prev) => ({
          ...prev,
          menu: upsertMenuItem(prev.menu, previous),
        }));
        setSyncError(
          errorMessage(
            error,
            "Ուտեստի առկայությունը չհաջողվեց փոխել։",
          ),
        );
      }
    },
    [state.menu],
  );

  const addMenuItem = useCallback(
    async (input: NewMenuItemInput): Promise<MenuMutationResult> => {
      if (!supabase) {
        const message =
          "Supabase-ը կարգավորված չէ։ Նոր ուտեստը չի պահվի։ Լրացրեք .env.local ֆայլը։";
        setSyncError(message);
        return { ok: false, error: message };
      }

      const { data, error } = await supabase
        .from("menu_items")
        .insert({
          title: input.name.trim(),
          description: input.description.trim(),
          price: Math.max(0, Math.round(input.price)),
          category: input.category,
          image_url:
            input.image.trim() || MENU_ITEMS[0]?.image || "",
          tags: input.tags,
          is_available: true,
        })
        .select("*")
        .single();

      if (error || !data) {
        const message = menuPolicyMessage("insert", error);
        setSyncError(message);
        return { ok: false, error: message };
      }

      const item = mapMenuItemRow(data as MenuItemRow);
      setState((prev) => ({
        ...prev,
        menu: upsertMenuItem(prev.menu, item),
      }));
      setSyncError(null);
      return { ok: true };
    },
    [],
  );

  const deleteMenuItem = useCallback(
    async (itemId: string): Promise<MenuMutationResult> => {
      const previous = state.menu.find((item) => item.id === itemId);
      if (!previous) {
        return { ok: false, error: "Ուտեստը չգտնվեց ճաշացանկում։" };
      }

      if (!supabase) {
        const message =
          "Supabase-ը կարգավորված չէ։ Ուտեստը չի ջնջվի։ Լրացրեք .env.local ֆայլը։";
        setSyncError(message);
        return { ok: false, error: message };
      }

      setState((prev) => ({
        ...prev,
        menu: prev.menu.filter((item) => item.id !== itemId),
        cart: prev.cart.filter((line) => line.itemId !== itemId),
      }));

      const { error } = await supabase
        .from("menu_items")
        .delete()
        .eq("id", itemId);

      if (error) {
        setState((prev) => ({
          ...prev,
          menu: upsertMenuItem(prev.menu, previous),
        }));
        const message = menuPolicyMessage("delete", error);
        setSyncError(message);
        return { ok: false, error: message };
      }

      setSyncError(null);
      return { ok: true };
    },
    [state.menu],
  );

  const callWaiter = useCallback(
    async (callTable: string): Promise<boolean> => {
      const now = Date.now();
      const alreadyActive = state.waiterCalls.some(
        (call) =>
          call.table === callTable &&
          now - call.createdAt < WAITER_CALL_COOLDOWN,
      );
      if (alreadyActive) return false;

      setState((prev) => ({
        ...prev,
        waiterCalls: [
          {
            id: `waiter_${now}`,
            table: callTable,
            createdAt: now,
          },
          ...prev.waiterCalls,
        ],
      }));

      try {
        const response = await fetch("/api/call-waiter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tableNumber: callTable }),
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as
            | { error?: string }
            | null;
          throw new Error(
            payload?.error ?? "Մատուցողին կանչը չհաջողվեց ուղարկել։",
          );
        }

        return true;
      } catch (error) {
        setSyncError(
          error instanceof Error
            ? error.message
            : "Մատուցողին կանչը չհաջողվեց ուղարկել։",
        );
        return false;
      }
    },
    [state.waiterCalls],
  );

  const resolveWaiterCall = useCallback((callId: string) => {
    setState((prev) => ({
      ...prev,
      waiterCalls: prev.waiterCalls.filter((call) => call.id !== callId),
    }));
  }, []);

  const getItem = useCallback(
    (itemId: string) => state.menu.find((item) => item.id === itemId),
    [state.menu],
  );

  const clearSyncError = useCallback(() => setSyncError(null), []);

  const value = useMemo<CafeContextValue>(
    () => ({
      ...state,
      hydrated,
      configured: isSupabaseConfigured,
      syncError,
      incomingOrder,
      table,
      locale,
      cartDetails,
      totalItems,
      totalPrice,
      setTable,
      setLocale,
      addToCart,
      setCartQty,
      removeFromCart,
      clearCart,
      setCartNote,
      confirmOrder,
      updateOrderStatus,
      toggleAvailability,
      addMenuItem,
      deleteMenuItem,
      callWaiter,
      resolveWaiterCall,
      clearSyncError,
      getItem,
    }),
    [
      state,
      hydrated,
      syncError,
      incomingOrder,
      table,
      locale,
      cartDetails,
      totalItems,
      totalPrice,
      setTable,
      setLocale,
      addToCart,
      setCartQty,
      removeFromCart,
      clearCart,
      setCartNote,
      confirmOrder,
      updateOrderStatus,
      toggleAvailability,
      addMenuItem,
      deleteMenuItem,
      callWaiter,
      resolveWaiterCall,
      clearSyncError,
      getItem,
    ],
  );

  return <CafeContext.Provider value={value}>{children}</CafeContext.Provider>;
}

export function useCafe() {
  const context = useContext(CafeContext);
  if (!context) {
    throw new Error("useCafe must be used inside CafeProvider");
  }
  return context;
}

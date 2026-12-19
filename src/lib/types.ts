import type { PaymentMethodId } from "@/lib/payments";

export const CATEGORY_IDS = [
  "coffee",
  "breakfast",
  "desserts",
  "cold",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export type DishTag = "sugar-free" | "vegan" | "popular";

export const DISH_TAGS: DishTag[] = ["sugar-free", "vegan", "popular"];

export type FilterId = "all" | DishTag;

export type OrderStatus = "new" | "preparing" | "served";

export type Locale = "hy" | "ru" | "en";

export interface MenuItem {
  id: string;
  category: CategoryId;
  name: string;
  description: string;
  price: number;
  image: string;
  imageAlt: string;
  tags: DishTag[];
  available: boolean;
  highlight?: string;
  /** Optional localized overrides (used by custom items when present in DB). */
  title_ru?: string;
  title_en?: string;
  description_ru?: string;
  description_en?: string;
}

export interface NewMenuItemInput {
  name: string;
  description: string;
  price: number;
  category: CategoryId;
  tags: DishTag[];
  image: string;
}

export interface MenuMutationResult {
  ok: boolean;
  error?: string;
}

export type ModifierGroupId = "size" | "milk" | "sugar" | "extras";

export interface ModifierOption {
  id: string;
  label: string;
  detail?: string;
  titleLabel?: string;
  price: number;
  isDefault?: boolean;
}

export interface ModifierGroup {
  id: ModifierGroupId;
  title: string;
  hint?: string;
  multi?: boolean;
  options: ModifierOption[];
}

export interface ModifierSelection {
  groupId: ModifierGroupId;
  groupLabel: string;
  optionId: string;
  label: string;
  detail?: string;
  titleLabel: string;
  price: number;
  isDefault?: boolean;
}

export interface ModifierChoice {
  groupId: ModifierGroupId;
  optionId: string;
}

export interface CartLine {
  /** Unique cart line key: item id + the chosen modifiers. */
  id: string;
  itemId: string;
  qty: number;
  selections: ModifierSelection[];
}

export interface CartDetail extends CartLine {
  item: MenuItem;
  /** Item name with the non-default modifiers, e.g. «Կապուչինո (Միջին, Նշի կաթ)». */
  title: string;
  /** Price for one unit including all selected modifiers. */
  unitPrice: number;
}

export interface OrderItemModifier {
  group: string;
  option: string;
  price: number;
}

export interface OrderItem {
  itemId: string;
  name: string;
  price: number;
  qty: number;
  modifiers?: OrderItemModifier[];
}

export interface Order {
  id: string;
  number: number;
  table: string;
  items: OrderItem[];
  note: string;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethodId;
  createdAt: number;
}

export interface WaiterCall {
  id: string;
  table: string;
  createdAt: number;
}

export interface CafeState {
  menu: MenuItem[];
  cart: CartLine[];
  cartNote: string;
  orders: Order[];
  waiterCalls: WaiterCall[];
}

export interface CafeContextValue extends CafeState {
  hydrated: boolean;
  configured: boolean;
  syncError: string | null;
  incomingOrder: Order | null;
  table: string;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  cartDetails: CartDetail[];
  totalItems: number;
  totalPrice: number;
  setTable: (table: string) => void;
  addToCart: (
    itemId: string,
    qty?: number,
    selections?: ModifierChoice[],
  ) => void;
  setCartQty: (lineId: string, qty: number) => void;
  removeFromCart: (lineId: string) => void;
  clearCart: () => void;
  setCartNote: (note: string) => void;
  confirmOrder: (
    table: string,
    paymentMethod: PaymentMethodId,
  ) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  toggleAvailability: (itemId: string) => Promise<void>;
  addMenuItem: (input: NewMenuItemInput) => Promise<MenuMutationResult>;
  deleteMenuItem: (itemId: string) => Promise<MenuMutationResult>;
  callWaiter: (table: string) => Promise<boolean>;
  resolveWaiterCall: (callId: string) => void;
  clearSyncError: () => void;
  getItem: (itemId: string) => MenuItem | undefined;
}

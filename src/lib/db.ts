import {
  DEFAULT_PAYMENT_METHOD,
  paymentMethodFromNote,
} from "@/lib/payments";
import type {
  CategoryId,
  DishTag,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
} from "@/lib/types";

export interface MenuItemRow {
  id: string;
  title: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  tags: string[] | null;
  is_available: boolean;
  created_at: string;
  /** Optional localized columns; ignored when the DB doesn't define them. */
  title_ru?: string | null;
  title_en?: string | null;
  description_ru?: string | null;
  description_en?: string | null;
}

export interface OrderRow {
  id: string;
  order_number: number;
  table_number: string;
  items: unknown;
  total_price: number;
  note: string | null;
  status: string;
  created_at: string;
}

const CATEGORY_IDS: CategoryId[] = [
  "coffee",
  "breakfast",
  "desserts",
  "cold",
];

const DISH_TAGS: DishTag[] = ["sugar-free", "vegan", "popular"];

const STATUS_TO_DB: Record<OrderStatus, string> = {
  new: "Նոր",
  preparing: "Պատրաստվում է",
  served: "Մատուցված է",
};

const DB_TO_STATUS: Record<string, OrderStatus> = {
  "Նոր": "new",
  "Պատրաստվում է": "preparing",
  "Մատուցված է": "served",
};

function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === "string" && CATEGORY_IDS.includes(value as CategoryId);
}

function isDishTag(value: unknown): value is DishTag {
  return typeof value === "string" && DISH_TAGS.includes(value as DishTag);
}

function toTimestamp(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return Date.now();
}

function mapOrderItem(value: unknown): OrderItem | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  if (
    typeof item.name !== "string" ||
    typeof item.price !== "number" ||
    typeof item.qty !== "number"
  ) {
    return null;
  }
  const modifiers = Array.isArray(item.modifiers)
    ? item.modifiers.flatMap((entry) => {
        if (!entry || typeof entry !== "object") return [];
        const modifier = entry as Record<string, unknown>;
        if (
          typeof modifier.group !== "string" ||
          typeof modifier.option !== "string"
        ) {
          return [];
        }
        const rawPrice = Number(modifier.price);
        return [
          {
            group: modifier.group,
            option: modifier.option,
            price:
              Number.isFinite(rawPrice) && rawPrice > 0
                ? Math.round(rawPrice)
                : 0,
          },
        ];
      })
    : [];

  return {
    itemId:
      typeof item.itemId === "string" ? item.itemId : `item-${item.name}`,
    name: item.name,
    price: Math.max(0, Math.round(item.price)),
    qty: Math.max(1, Math.floor(item.qty)),
    ...(modifiers.length ? { modifiers } : {}),
  };
}

function optionalText(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

export function mapMenuItemRow(row: MenuItemRow): MenuItem {
  const titleRu = optionalText(row.title_ru);
  const titleEn = optionalText(row.title_en);
  const descriptionRu = optionalText(row.description_ru);
  const descriptionEn = optionalText(row.description_en);

  return {
    id: row.id,
    category: isCategoryId(row.category) ? row.category : "coffee",
    name: row.title ?? "",
    description: row.description ?? "",
    price: Math.max(0, Math.round(Number(row.price) || 0)),
    image: row.image_url ?? "",
    imageAlt: row.title ?? "",
    tags: Array.isArray(row.tags) ? row.tags.filter(isDishTag) : [],
    available: row.is_available !== false,
    ...(titleRu ? { title_ru: titleRu } : {}),
    ...(titleEn ? { title_en: titleEn } : {}),
    ...(descriptionRu ? { description_ru: descriptionRu } : {}),
    ...(descriptionEn ? { description_en: descriptionEn } : {}),
  };
}

export function mapOrderRow(row: OrderRow): Order {
  const items = Array.isArray(row.items)
    ? row.items.flatMap((entry) => {
        const item = mapOrderItem(entry);
        return item ? [item] : [];
      })
    : [];

  const table = String(row.table_number ?? "").trim() || "0";
  const note = typeof row.note === "string" ? row.note : "";

  return {
    id: row.id,
    number: Number(row.order_number) || 0,
    table,
    items,
    note,
    total: Math.max(0, Math.round(Number(row.total_price) || 0)),
    status: DB_TO_STATUS[row.status] ?? "new",
    paymentMethod: paymentMethodFromNote(note) ?? DEFAULT_PAYMENT_METHOD,
    createdAt: toTimestamp(row.created_at),
  };
}

export function orderStatusToDb(status: OrderStatus) {
  return STATUS_TO_DB[status];
}

export function orderStatusFromDb(status: string): OrderStatus {
  return DB_TO_STATUS[status] ?? "new";
}

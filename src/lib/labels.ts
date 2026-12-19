import type { DishTag, OrderStatus } from "@/lib/types";

export const TAG_LABELS: Record<DishTag, string> = {
  "sugar-free": "Առանց շաքարի",
  vegan: "Բուսական",
  popular: "Հիթ",
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Նոր",
  preparing: "Պատրաստվում է",
  served: "Մատուցված է",
};

export const ORDER_STATUS_DESCRIPTIONS: Record<OrderStatus, string> = {
  new: "Պատվերն ստացվել է և սպասում է հաստատմանը",
  preparing: "Խոհանոցն ու բարիստան աշխատում են ձեր պատվերի վրա",
  served: "Պատվերը մատուցված է։ Բարի ախորժակ",
};

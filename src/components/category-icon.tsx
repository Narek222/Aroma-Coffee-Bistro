import {
  CakeSlice,
  Coffee,
  Croissant,
  CupSoda,
  type LucideProps,
} from "lucide-react";
import type { ComponentType } from "react";
import type { CategoryId } from "@/lib/types";

const ICONS = {
  coffee: Coffee,
  breakfast: Croissant,
  desserts: CakeSlice,
  cold: CupSoda,
} satisfies Record<CategoryId, ComponentType<LucideProps>>;

export function CategoryIcon({
  category,
  ...props
}: LucideProps & { category: CategoryId }) {
  const Icon = ICONS[category];
  return <Icon {...props} />;
}

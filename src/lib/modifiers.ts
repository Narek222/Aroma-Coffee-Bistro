import type {
  CategoryId,
  MenuItem,
  ModifierChoice,
  ModifierGroup,
  ModifierOption,
  ModifierSelection,
} from "@/lib/types";

type MenuItemLike = Pick<MenuItem, "category">;
type MenuItemIdentity = Pick<MenuItem, "id" | "category">;

const SIZE_GROUP: ModifierGroup = {
  id: "size",
  title: "Չափս",
  hint: "Ընտրեք բաժակի ծավալը",
  options: [
    {
      id: "small",
      label: "Փոքր",
      detail: "250 մլ",
      price: 0,
      isDefault: true,
    },
    { id: "medium", label: "Միջին", detail: "350 մլ", price: 300 },
    { id: "large", label: "Մեծ", detail: "450 մլ", price: 600 },
  ],
};

const MILK_GROUP: ModifierGroup = {
  id: "milk",
  title: "Կաթի տեսակ",
  hint: "Ընտրեք մեկ տարբերակ",
  options: [
    {
      id: "regular",
      label: "Սովորական կաթ",
      price: 0,
      isDefault: true,
    },
    { id: "almond", label: "Նշի կաթ", price: 500 },
    { id: "coconut", label: "Կոկոսի կաթ", price: 500 },
  ],
};

const SUGAR_GROUP: ModifierGroup = {
  id: "sugar",
  title: "Շաքար",
  hint: "Ընտրեք քաղցրության աստիճանը",
  options: [
    {
      id: "none",
      label: "Առանց շաքարի",
      price: 0,
      isDefault: true,
    },
    { id: "one", label: "1 գդալ", titleLabel: "1 գդալ շաքար", price: 0 },
    { id: "two", label: "2 գդալ", titleLabel: "2 գդալ շաքար", price: 0 },
  ],
};

const BREAKFAST_EXTRAS: ModifierGroup = {
  id: "extras",
  title: "Հավելյալ հավելումներ",
  hint: "Ըստ ցանկության",
  multi: true,
  options: [
    { id: "cheese", label: "Հավելյալ պանիր", price: 300 },
    { id: "sauce", label: "Հավելյալ սոուս", price: 300 },
  ],
};

const DESSERT_EXTRAS: ModifierGroup = {
  id: "extras",
  title: "Հավելյալ հավելումներ",
  hint: "Ըստ ցանկության",
  multi: true,
  options: [
    { id: "ice-cream", label: "Պաղպաղակի գնդիկ", price: 400 },
    { id: "berries", label: "Թարմ հատապտուղներ", price: 300 },
  ],
};

export function isDrinkCategory(category: CategoryId) {
  return category === "coffee" || category === "cold";
}

export function isDrinkItem(item: Pick<MenuItem, "category">) {
  return isDrinkCategory(item.category);
}

export function getModifierGroups(item: MenuItemLike): ModifierGroup[] {
  if (isDrinkCategory(item.category)) {
    return [SIZE_GROUP, MILK_GROUP, SUGAR_GROUP];
  }
  return [item.category === "desserts" ? DESSERT_EXTRAS : BREAKFAST_EXTRAS];
}

function toSelection(
  group: ModifierGroup,
  option: ModifierOption,
): ModifierSelection {
  return {
    groupId: group.id,
    groupLabel: group.title,
    optionId: option.id,
    label: option.label,
    detail: option.detail,
    titleLabel: option.titleLabel ?? option.label,
    price: option.price,
    isDefault: option.isDefault,
  };
}

export function selectionFullLabel(
  selection: Pick<ModifierSelection, "label" | "detail">,
) {
  return selection.detail
    ? `${selection.label} (${selection.detail})`
    : selection.label;
}

/**
 * Resolves any (possibly partial or stale) choice list against the current
 * option catalog. Defaults fill single-choice groups, unknown ids are dropped
 * and every price/label comes from the definitions above, never from storage.
 */
export function normalizeSelections(
  item: MenuItemLike,
  choices: readonly ModifierChoice[] = [],
): ModifierSelection[] {
  const groups = getModifierGroups(item);
  const result: ModifierSelection[] = [];

  for (const group of groups) {
    const chosenIds = new Set(
      choices
        .filter((choice) => choice.groupId === group.id)
        .map((choice) => choice.optionId),
    );

    if (group.multi) {
      for (const option of group.options) {
        if (chosenIds.has(option.id)) result.push(toSelection(group, option));
      }
      continue;
    }

    const match =
      group.options.find((option) => chosenIds.has(option.id)) ??
      group.options.find((option) => option.isDefault) ??
      group.options[0];
    if (match) result.push(toSelection(group, match));
  }

  return result;
}

export function buildCartLineId(itemId: string, selections: ModifierSelection[]) {
  if (!selections.length) return itemId;
  const key = selections
    .map((selection) => `${selection.groupId}:${selection.optionId}`)
    .sort()
    .join("|");
  return `${itemId}::${key}`;
}

export function getDefaultLineId(item: MenuItemIdentity) {
  return buildCartLineId(item.id, normalizeSelections(item));
}

export function calculateUnitPrice(
  item: Pick<MenuItem, "price">,
  selections: readonly Pick<ModifierSelection, "price">[],
) {
  return (
    item.price + selections.reduce((sum, selection) => sum + selection.price, 0)
  );
}

export function buildCartLineTitle(
  itemName: string,
  selections: readonly Pick<ModifierSelection, "titleLabel" | "isDefault">[],
) {
  const parts = selections
    .filter((selection) => !selection.isDefault)
    .map((selection) => selection.titleLabel);
  return parts.length ? `${itemName} (${parts.join(", ")})` : itemName;
}

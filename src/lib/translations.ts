import type { PaymentMethodId } from "@/lib/payments";
import type {
  CategoryId,
  DishTag,
  Locale,
  MenuItem,
  ModifierGroup,
  ModifierSelection,
  OrderStatus,
} from "@/lib/types";

export const LOCALES: Locale[] = ["hy", "ru", "en"];
export const DEFAULT_LOCALE: Locale = "hy";
export const LOCALE_STORAGE_KEY = "aroma:locale";

export const LOCALE_LABELS: Record<Locale, string> = {
  hy: "ՀԱՅ",
  ru: "RU",
  en: "ENG",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as string[]).includes(value);
}

const hy = {
  common: {
    close: "Փակել",
    live: "Կենդանի",
  },
  categories: {
    coffee: "Սուրճ",
    breakfast: "Նախաճաշ",
    desserts: "Աղանդեր",
    cold: "Սառը ըմպելիքներ",
  },
  tags: {
    "sugar-free": "Առանց շաքարի",
    vegan: "Բուսական",
    popular: "Հիթ",
  },
  header: {
    tagline: "Coffee & Bistro · Երևան",
    changeTableAria: (table: string) =>
      `Փոխել սեղանի համարը, այժմ սեղան ${table}`,
    tableLabel: "Սեղան",
    bill: "Հաշիվը",
    billAria: "Հաշիվը խնդրել",
    callWaiterAria: "Կանչել մատուցողին",
    callWaiter: "Մատուցող",
    sentCooldown: (seconds: number) => `Ուղարկված է (${seconds}վ)`,
    navAria: "Ճաշացանկի բաժիններ",
    languageAria: "Ընտրել լեզուն",
  },
  hero: {
    openHours: "Բաց է · 09:00–23:00",
    titleLine1: "Ձեր օրը՝",
    titleLine2: "Արոմայում։",
    subtitle:
      "Թարմ սուրճ, տաք նախաճաշ և քաղցր պահեր՝ ուղիղ ձեր սեղանին։",
    callWaiter: "Կանչել մատուցողին",
    callWaiterHint: "Մենք կմոտենանք մեկ րոպեի ընթացքում",
  },
  toolbar: {
    searchPlaceholder: "Որոնեք ճաշացանկում…",
    searchAria: "Որոնել ճաշացանկում",
    clearSearch: "Մաքրել որոնումը",
    filterAll: "Բոլորը",
    filterGroupAria: "Ուտեստի զտիչներ",
  },
  grid: {
    searchResults: "Որոնման արդյունք",
    filterPrefix: "Զտիչ",
    fresh: "Թարմ պատրաստված",
    positionCount: (count: number) => `${count} դիրք`,
    emptyTitle: "Ոչինչ չգտնվեց",
    emptyText: "Փորձեք այլ որոնում կամ վերականգնեք զտիչները։",
    emptyAction: "Ցույց տալ ամբողջ ճաշացանկը",
    customizeAria: (name: string) => `Կարգավորել ${name}-ը`,
    soldOutAria: (name: string) => `${name} այժմ վերջացել է`,
    soldOut: "Վերջացել է",
    customize: "Կարգավորել",
    addToCartAria: (name: string) => `Ավելացնել ${name} զամբյուղում`,
    menuFallback: "Ճաշացանկ",
  },
  footer: {
    qrMenu: "QR ճաշացանկ",
    address: "Երևան, Սարյան 12",
    hours: "Ամեն օր՝ 09:00–23:00",
    copyright: "© 2026 Aroma Coffee & Bistro · Դեմո տարբերակ",
    adminLink: "Ադմին պանել (Դեմո)",
  },
  customizer: {
    kicker: "Ուտեստի հավելումներ",
    basePrice: (price: string) => `Հիմնական գին՝ ${price}`,
    quantity: "Քանակ",
    quantityHint: "Ընտրեք ցանկալի քանակը",
    decreaseQty: "Պակասեցնել քանակը",
    increaseQty: "Ավելացնել քանակը",
    unitPriceWithExtras: "Մեկ միավորի գին՝ հավելումներով",
    addToCart: "Ավելացնել զամբյուղ",
  },
  modifiers: {
    groups: {
      size: { title: "Չափս", hint: "Ընտրեք բաժակի ծավալը" },
      milk: { title: "Կաթի տեսակ", hint: "Ընտրեք մեկ տարբերակ" },
      sugar: { title: "Շաքար", hint: "Ընտրեք քաղցրության աստիճանը" },
      extras: { title: "Հավելյալ հավելումներ", hint: "Ըստ ցանկության" },
    },
    options: {
      size: {
        small: { label: "Փոքր", detail: "250 մլ", titleLabel: "Փոքր" },
        medium: { label: "Միջին", detail: "350 մլ", titleLabel: "Միջին" },
        large: { label: "Մեծ", detail: "450 մլ", titleLabel: "Մեծ" },
      },
      milk: {
        regular: { label: "Սովորական կաթ", titleLabel: "Սովորական կաթ" },
        almond: { label: "Նշի կաթ", titleLabel: "Նշի կաթ" },
        coconut: { label: "Կոկոսի կաթ", titleLabel: "Կոկոսի կաթ" },
      },
      sugar: {
        none: { label: "Առանց շաքարի", titleLabel: "Առանց շաքարի" },
        one: { label: "1 գդալ", titleLabel: "1 գդալ շաքար" },
        two: { label: "2 գդալ", titleLabel: "2 գդալ շաքար" },
      },
      extras: {
        cheese: { label: "Հավելյալ պանիր", titleLabel: "Հավելյալ պանիր" },
        sauce: { label: "Հավելյալ սոուս", titleLabel: "Հավելյալ սոուս" },
        "ice-cream": {
          label: "Պաղպաղակի գնդիկ",
          titleLabel: "Պաղպաղակի գնդիկ",
        },
        berries: {
          label: "Թարմ հատապտուղներ",
          titleLabel: "Թարմ հատապտուղներ",
        },
      },
    },
  },
  cart: {
    title: "Ձեր պատվերը",
    subtitle: (items: string) => `${items} · մատուցում՝ սեղանին`,
    closeAria: "Փակել զամբյուղը",
    emptyTitle: "Զամբյուղը դատարկ է",
    emptyText: "Ավելացրեք ձեր սիրելի ուտեստները ճաշացանկից։",
    emptyAction: "Վերադառնալ ճաշացանկին",
    perUnit: "հատ",
    removeAria: (title: string) => `Հեռացնել ${title}-ը զամբյուղից`,
    decreaseAria: (title: string) => `Կրճատել ${title}-ի քանակը`,
    increaseAria: (title: string) => `Ավելացնել ${title}-ի քանակը`,
    quickNotes: {
      "sugar-free": "Առանց շաքարի",
      "cinnamon-free": "Առանց դարչինի",
      "plant-milk": "Բուսական կաթ",
    },
    kitchenNote: "Նշում խոհանոցին",
    optional: "(ըստ ցանկության)",
    notePlaceholder: "Օր.՝ առանց դարչինի, կաթը՝ բուսական…",
    paymentMethod: "Վճարման եղանակ",
    required: "Պարտադիր",
    subtotal: "Ենթագումար",
    service: "Մատուցում",
    toTable: "Սեղանին",
    payment: "Վճարում",
    total: "Ընդամենը",
    demoTag: "Դեմո",
    submitIdle: "Հաստատել պատվերը",
    submitSending: "Ուղարկվում է…",
    submitPaying: "Վճարումը հաստատվում է…",
    estimatePrefix: "Մոտավոր պատրաստում՝ 10–15 րոպե · ",
    payAtTable: "Վճարումը՝ սեղանին",
    payByCard: "Քարտով վճարում՝ տեղում",
    payOnline: "Օնլայն վճարում՝ Idram / ArCa",
    submitError:
      "Պատվերը չհաջողվեց ուղարկել։ Ստուգեք կապը և փորձեք կրկին։",
    onlineNote: "Անվտանգ դեմո վճարում․ իրական գումար չի գանձվում։",
    onlineSuffix: "(Idram / ArCa Դեմո)",
    payingTitle: "Վճարումը հաստատվում է...",
    payingSubtitle: "Idram / ArCa դեմո · Անվտանգ միացում",
    paymentMethods: {
      cash: {
        label: "Կանխիկ",
        description: "Վճարումը սեղանին՝ մատուցելիս",
      },
      card: {
        label: "Քարտով՝ տեղում",
        description: "POS տերմինալը կբերեն ձեր սեղան",
      },
      online: {
        label: "Օնլայն վճարում",
        description: "Անվտանգ դեմո վճարում",
      },
    },
  },
  cartBar: {
    openAria: (items: string, total: string) =>
      `Բացել զամբյուղը, ${items}, ընդամենը ${total}`,
    kicker: "Ձեր պատվերը",
    view: "Դիտել",
    itemCount: (count: number) => `${count} ապրանք`,
  },
  upsell: {
    aria: "Հաճախ պատվիրում են միասին",
    title: "Հաճախ պատվիրում են միասին ✨",
    badge: "Խելացի առաջարկ",
    addAria: (name: string) => `Ավելացնել ${name}-ը զամբյուղ`,
    add: "Ավելացնել",
    added: "Ավելացվեց",
  },
  tracker: {
    aria: "Ակտիվ պատվերի կարգավիճակ",
    activeOrder: "Ակտիվ պատվեր",
    closeAria: "Փակել ակտիվ պատվերի հետևումը",
    close: "Փակել",
    steps: {
      new: { label: "Պատվերն ընդունված է", hint: "Նոր" },
      preparing: { label: "Պատրաստվում է", hint: "Խոհանոց" },
      served: { label: "Մատուցված է", hint: "Բարի ախորժակ" },
    },
    thanks: "Շնորհակալություն ձեր կարծիքի համար ❤️",
    feedbackPrompt: "Ինչպե՞ս էր ամեն ինչ։ Գնահատեք ձեր պատվերը",
    feedbackGroupAria: "Գնահատեք պատվերը 1-ից 5 աստղով",
    starAria: (value: number) => `Գնահատել ${value} աստղով`,
    commentAria: "Կարճ կարծիք կամ մաղթանք",
    commentPlaceholder: "Թողեք կարճ կարծիք կամ մաղթանք...",
    feedbackSubmit: "Ուղարկել գնահատականը",
    feedbackSending: "Ուղարկվում է...",
    feedbackError: "Գնահատականը չհաջողվեց ուղարկել։ Փորձեք կրկին։",
  },
  orderStatus: {
    new: "Նոր",
    preparing: "Պատրաստվում է",
    served: "Մատուցված է",
  },
  confirmation: {
    closeAria: "Փակել պատվերի էկրանը",
    kicker: "Շնորհակալությո՛ւն",
    title: "Պատվերն ընդունված է",
    subtitle:
      "Մենք արդեն սկսել ենք պատրաստել ձեր պատվերը։ Կարգավիճակը կթարմացվի ավտոմատ։",
    statusLabel: "Կարգավիճակ",
    estimateLabel: "Մոտավոր պատրաստում",
    estimateValue: "10–15 րոպե",
    progressTitle: "Պատվերի ընթացքը",
    currentStatus: "Ընթացիկ կարգավիճակ",
    yourOrder: "Ձեր պատվերը",
    itemCount: (count: number, time: string) => `${count} ապրանք · ${time}`,
    kitchenNote: "Նշում խոհանոցին",
    total: "Ընդամենը",
    paymentPrefix: "Վճարում՝",
    backToMenu: "Վերադառնալ ճաշացանկին",
    footer: (code: string, table: string) =>
      `Պատվեր ${code} · Սեղան #${table}`,
    steps: {
      new: {
        title: "Պատվերն ընդունված է",
        description: "Խոհանոցը ստացել է ձեր պատվերը",
      },
      preparing: {
        title: "Պատրաստվում է",
        description: "Բարիստան և խոհանոցը աշխատում են",
      },
      served: {
        title: "Մատուցված է",
        description: "Բարի ախորժակ",
      },
    },
  },
  bill: {
    title: "Հաշիվը խնդրել",
    description:
      "Ընտրեք՝ ինչպե՞ս կցանկանաք վճարել։ Մատուցողը անմիջապես կմոտենա ձեր սեղանին։",
    paymentGroupAria: "Վճարման եղանակ",
    submit: "Հաստատել և կանչել մատուցողին",
    submitting: "Ուղարկվում է…",
    hint: (table: string) =>
      `Հարցումը կուղարկվի մատուցողին՝ Սեղան #${table}`,
    error: "Հաշվի հարցումը չհաջողվեց ուղարկել։ Փորձեք կրկին։",
    options: {
      cash: {
        label: "Կանխիկ",
        description: "Մատուցողը կբերի հաշիվը կանխիկ վճարման համար",
      },
      card: {
        label: "Քարտով՝ POS տերմինալով",
        description: "POS տերմինալը կբերվի ձեր սեղան",
      },
    },
    successCash: "Հաշվի հարցումն ուղարկված է։ Մատուցողը շուտով կմոտենա։",
    successCard:
      "Հաշվի հարցումն ուղարկված է։ Մատուցողը շուտով կմոտենա։ POS տերմինալը կբերվի ձեր սեղան։",
  },
  tableDialog: {
    title: "Ո՞ր սեղանին եք նստած",
    description:
      "Նշեք սեղանի համարը, որպեսզի պատվերն ուղիղ ձեզ հասնի։ Այն նշված է ձեր սեղանի QR կոդի վրա։",
    label: "Սեղան",
    placeholder: "Օր.՝ 4 կամ VIP-1",
    quickSelect: "Արագ ընտրություն",
    save: "Պահպանել սեղանը",
    hint: "Կարող եք փոխել սեղանը ցանկացած պահի։",
    changedToast: (table: string) => `Սեղանը փոխվեց՝ #${table}`,
  },
  waiterDialog: {
    kicker: "Մատուցման հարցում",
    title: "Մատուցողը մոտենում է",
    description:
      "Մատուցողը մոտենում է ձեր սեղանին։ Խնդրում ենք մի փոքր սպասել։",
    requestSent: "Հարցումն ուղարկված է",
    thanks: "Շնորհակալություն սպասելու համար։",
  },
  toasts: {
    added: (title: string, total: string) =>
      `Ավելացվեց՝ ${title} — ${total}`,
  },
};

export type Dictionary = typeof hy;

const ru: Dictionary = {
  common: {
    close: "Закрыть",
    live: "Онлайн",
  },
  categories: {
    coffee: "Кофе",
    breakfast: "Завтрак",
    desserts: "Десерты",
    cold: "Холодные напитки",
  },
  tags: {
    "sugar-free": "Без сахара",
    vegan: "Веган",
    popular: "Хит",
  },
  header: {
    tagline: "Coffee & Bistro · Ереван",
    changeTableAria: (table: string) =>
      `Изменить номер стола, сейчас стол ${table}`,
    tableLabel: "Стол",
    bill: "Счёт",
    billAria: "Запросить счёт",
    callWaiterAria: "Позвать официанта",
    callWaiter: "Официант",
    sentCooldown: (seconds: number) => `Отправлено (${seconds} с)`,
    navAria: "Разделы меню",
    languageAria: "Выбрать язык",
  },
  hero: {
    openHours: "Открыто · 09:00–23:00",
    titleLine1: "Ваш день —",
    titleLine2: "в Aroma.",
    subtitle:
      "Свежий кофе, тёплый завтрак и сладкие моменты — прямо к вашему столу.",
    callWaiter: "Позвать официанта",
    callWaiterHint: "Мы подойдём в течение минуты",
  },
  toolbar: {
    searchPlaceholder: "Поиск по меню…",
    searchAria: "Искать в меню",
    clearSearch: "Очистить поиск",
    filterAll: "Все",
    filterGroupAria: "Фильтры блюд",
  },
  grid: {
    searchResults: "Результаты поиска",
    filterPrefix: "Фильтр",
    fresh: "Свежеприготовленное",
    positionCount: (count: number) =>
      `${count} ${ruPlural(count, "позиция", "позиции", "позиций")}`,
    emptyTitle: "Ничего не найдено",
    emptyText: "Попробуйте другой запрос или сбросьте фильтры.",
    emptyAction: "Показать всё меню",
    customizeAria: (name: string) => `Настроить: ${name}`,
    soldOutAria: (name: string) => `${name} — сейчас закончилось`,
    soldOut: "Закончилось",
    customize: "Настроить",
    addToCartAria: (name: string) => `Добавить «${name}» в корзину`,
    menuFallback: "Меню",
  },
  footer: {
    qrMenu: "QR-меню",
    address: "Ереван, ул. Сарьяна 12",
    hours: "Ежедневно · 09:00–23:00",
    copyright: "© 2026 Aroma Coffee & Bistro · Демо-версия",
    adminLink: "Админ-панель (Демо)",
  },
  customizer: {
    kicker: "Дополнительно к блюду",
    basePrice: (price: string) => `Базовая цена: ${price}`,
    quantity: "Количество",
    quantityHint: "Выберите нужное количество",
    decreaseQty: "Уменьшить количество",
    increaseQty: "Увеличить количество",
    unitPriceWithExtras: "Цена за единицу с добавками",
    addToCart: "Добавить в корзину",
  },
  modifiers: {
    groups: {
      size: { title: "Размер", hint: "Выберите объём стакана" },
      milk: { title: "Молоко", hint: "Выберите один вариант" },
      sugar: { title: "Сахар", hint: "Выберите уровень сладости" },
      extras: { title: "Дополнительные добавки", hint: "По желанию" },
    },
    options: {
      size: {
        small: { label: "Маленький", detail: "250 мл", titleLabel: "Маленький" },
        medium: { label: "Средний", detail: "350 мл", titleLabel: "Средний" },
        large: { label: "Большой", detail: "450 мл", titleLabel: "Большой" },
      },
      milk: {
        regular: { label: "Обычное молоко", titleLabel: "Обычное молоко" },
        almond: { label: "Миндальное молоко", titleLabel: "Миндальное молоко" },
        coconut: { label: "Кокосовое молоко", titleLabel: "Кокосовое молоко" },
      },
      sugar: {
        none: { label: "Без сахара", titleLabel: "Без сахара" },
        one: { label: "1 ложка", titleLabel: "1 ложка сахара" },
        two: { label: "2 ложки", titleLabel: "2 ложки сахара" },
      },
      extras: {
        cheese: { label: "Дополнительный сыр", titleLabel: "Дополнительный сыр" },
        sauce: { label: "Дополнительный соус", titleLabel: "Дополнительный соус" },
        "ice-cream": {
          label: "Шарик мороженого",
          titleLabel: "Шарик мороженого",
        },
        berries: {
          label: "Свежие ягоды",
          titleLabel: "Свежие ягоды",
        },
      },
    },
  },
  cart: {
    title: "Ваш заказ",
    subtitle: (items: string) => `${items} · подача к столу`,
    closeAria: "Закрыть корзину",
    emptyTitle: "Корзина пуста",
    emptyText: "Добавьте любимые блюда из меню.",
    emptyAction: "Вернуться в меню",
    perUnit: "шт.",
    removeAria: (title: string) => `Удалить «${title}» из корзины`,
    decreaseAria: (title: string) => `Уменьшить количество: ${title}`,
    increaseAria: (title: string) => `Увеличить количество: ${title}`,
    quickNotes: {
      "sugar-free": "Без сахара",
      "cinnamon-free": "Без корицы",
      "plant-milk": "Растительное молоко",
    },
    kitchenNote: "Комментарий на кухню",
    optional: "(необязательно)",
    notePlaceholder: "Напр.: без корицы, молоко растительное…",
    paymentMethod: "Способ оплаты",
    required: "Обязательно",
    subtotal: "Подытог",
    service: "Подача",
    toTable: "К столу",
    payment: "Оплата",
    total: "Итого",
    demoTag: "Демо",
    submitIdle: "Подтвердить заказ",
    submitSending: "Отправляем…",
    submitPaying: "Подтверждаем оплату…",
    estimatePrefix: "Примерное время приготовления: 10–15 минут · ",
    payAtTable: "Оплата за столом",
    payByCard: "Оплата картой на месте",
    payOnline: "Онлайн-оплата: Idram / ArCa",
    submitError:
      "Не удалось отправить заказ. Проверьте соединение и попробуйте снова.",
    onlineNote:
      "Безопасная демо-оплата: реальные деньги не списываются.",
    onlineSuffix: "(Idram / ArCa Демо)",
    payingTitle: "Подтверждаем оплату...",
    payingSubtitle: "Idram / ArCa демо · Безопасное соединение",
    paymentMethods: {
      cash: {
        label: "Наличные",
        description: "Оплата за столом при подаче",
      },
      card: {
        label: "Картой на месте",
        description: "POS-терминал принесут к вашему столу",
      },
      online: {
        label: "Онлайн-оплата",
        description: "Безопасная демо-оплата",
      },
    },
  },
  cartBar: {
    openAria: (items: string, total: string) =>
      `Открыть корзину, ${items}, итого ${total}`,
    kicker: "Ваш заказ",
    view: "Открыть",
    itemCount: (count: number) =>
      `${count} ${ruPlural(count, "товар", "товара", "товаров")}`,
  },
  upsell: {
    aria: "Часто заказывают вместе",
    title: "Часто заказывают вместе ✨",
    badge: "Умная подборка",
    addAria: (name: string) => `Добавить «${name}» в корзину`,
    add: "Добавить",
    added: "Добавлено",
  },
  tracker: {
    aria: "Статус активного заказа",
    activeOrder: "Активный заказ",
    closeAria: "Закрыть отслеживание активного заказа",
    close: "Закрыть",
    steps: {
      new: { label: "Заказ принят", hint: "Новый" },
      preparing: { label: "Готовится", hint: "Кухня" },
      served: { label: "Подан", hint: "Приятного аппетита" },
    },
    thanks: "Спасибо за ваш отзыв ❤️",
    feedbackPrompt: "Как всё прошло? Оцените ваш заказ",
    feedbackGroupAria: "Оцените заказ от 1 до 5 звёзд",
    starAria: (value: number) => `Оценить на ${value} ${ruPlural(value, "звезду", "звезды", "звёзд")}`,
    commentAria: "Короткий отзыв или пожелание",
    commentPlaceholder: "Оставьте короткий отзыв или пожелание...",
    feedbackSubmit: "Отправить оценку",
    feedbackSending: "Отправляем...",
    feedbackError: "Не удалось отправить оценку. Попробуйте снова.",
  },
  orderStatus: {
    new: "Новый",
    preparing: "Готовится",
    served: "Подан",
  },
  confirmation: {
    closeAria: "Закрыть экран заказа",
    kicker: "Спасибо!",
    title: "Заказ принят",
    subtitle:
      "Мы уже начали готовить ваш заказ. Статус обновится автоматически.",
    statusLabel: "Статус",
    estimateLabel: "Примерное время",
    estimateValue: "10–15 минут",
    progressTitle: "Ход заказа",
    currentStatus: "Текущий статус",
    yourOrder: "Ваш заказ",
    itemCount: (count: number, time: string) =>
      `${count} ${ruPlural(count, "товар", "товара", "товаров")} · ${time}`,
    kitchenNote: "Комментарий на кухню",
    total: "Итого",
    paymentPrefix: "Оплата:",
    backToMenu: "Вернуться в меню",
    footer: (code: string, table: string) =>
      `Заказ ${code} · Стол #${table}`,
    steps: {
      new: {
        title: "Заказ принят",
        description: "Кухня получила ваш заказ",
      },
      preparing: {
        title: "Готовится",
        description: "Бариста и кухня работают над заказом",
      },
      served: {
        title: "Подан",
        description: "Приятного аппетита",
      },
    },
  },
  bill: {
    title: "Запросить счёт",
    description:
      "Выберите, как вы хотите оплатить. Официант сразу подойдёт к вашему столу.",
    paymentGroupAria: "Способ оплаты",
    submit: "Подтвердить и позвать официанта",
    submitting: "Отправляем…",
    hint: (table: string) => `Запрос будет отправлен официанту · Стол #${table}`,
    error: "Не удалось отправить запрос счёта. Попробуйте снова.",
    options: {
      cash: {
        label: "Наличные",
        description: "Официант принесёт счёт для оплаты наличными",
      },
      card: {
        label: "Картой через POS-терминал",
        description: "POS-терминал принесут к вашему столу",
      },
    },
    successCash: "Запрос счёта отправлен. Официант скоро подойдёт.",
    successCard:
      "Запрос счёта отправлен. Официант скоро подойдёт. POS-терминал принесут к вашему столу.",
  },
  tableDialog: {
    title: "За каким столом вы сидите?",
    description:
      "Укажите номер стола, чтобы заказ пришёл точно к вам. Он указан на QR-коде вашего стола.",
    label: "Стол",
    placeholder: "Напр.: 4 или VIP-1",
    quickSelect: "Быстрый выбор",
    save: "Сохранить стол",
    hint: "Стол можно изменить в любой момент.",
    changedToast: (table: string) => `Стол изменён: #${table}`,
  },
  waiterDialog: {
    kicker: "Запрос официанта",
    title: "Официант уже идёт",
    description: "Официант направляется к вашему столу. Пожалуйста, подождите немного.",
    requestSent: "Запрос отправлен",
    thanks: "Спасибо за ожидание.",
  },
  toasts: {
    added: (title: string, total: string) => `Добавлено: ${title} — ${total}`,
  },
};

const en: Dictionary = {
  common: {
    close: "Close",
    live: "Live",
  },
  categories: {
    coffee: "Coffee",
    breakfast: "Breakfast",
    desserts: "Desserts",
    cold: "Cold Drinks",
  },
  tags: {
    "sugar-free": "Sugar-free",
    vegan: "Vegan",
    popular: "Popular",
  },
  header: {
    tagline: "Coffee & Bistro · Yerevan",
    changeTableAria: (table: string) =>
      `Change table number, currently table ${table}`,
    tableLabel: "Table",
    bill: "Bill",
    billAria: "Request the bill",
    callWaiterAria: "Call the waiter",
    callWaiter: "Waiter",
    sentCooldown: (seconds: number) => `Sent (${seconds}s)`,
    navAria: "Menu sections",
    languageAria: "Choose language",
  },
  hero: {
    openHours: "Open · 09:00–23:00",
    titleLine1: "Your day,",
    titleLine2: "at Aroma.",
    subtitle:
      "Fresh coffee, warm breakfasts and sweet moments — right at your table.",
    callWaiter: "Call the waiter",
    callWaiterHint: "We'll be at your table within a minute",
  },
  toolbar: {
    searchPlaceholder: "Search the menu…",
    searchAria: "Search the menu",
    clearSearch: "Clear search",
    filterAll: "All",
    filterGroupAria: "Dish filters",
  },
  grid: {
    searchResults: "Search results",
    filterPrefix: "Filter",
    fresh: "Freshly made",
    positionCount: (count: number) => `${count} ${count === 1 ? "item" : "items"}`,
    emptyTitle: "Nothing found",
    emptyText: "Try another search or reset the filters.",
    emptyAction: "Show the full menu",
    customizeAria: (name: string) => `Customize ${name}`,
    soldOutAria: (name: string) => `${name} is sold out right now`,
    soldOut: "Sold out",
    customize: "Customize",
    addToCartAria: (name: string) => `Add ${name} to cart`,
    menuFallback: "Menu",
  },
  footer: {
    qrMenu: "QR menu",
    address: "12 Saryan St, Yerevan",
    hours: "Every day · 09:00–23:00",
    copyright: "© 2026 Aroma Coffee & Bistro · Demo version",
    adminLink: "Admin panel (Demo)",
  },
  customizer: {
    kicker: "Customize your item",
    basePrice: (price: string) => `Base price: ${price}`,
    quantity: "Quantity",
    quantityHint: "Choose how many you'd like",
    decreaseQty: "Decrease quantity",
    increaseQty: "Increase quantity",
    unitPriceWithExtras: "Unit price with extras",
    addToCart: "Add to cart",
  },
  modifiers: {
    groups: {
      size: { title: "Size", hint: "Choose your cup size" },
      milk: { title: "Milk", hint: "Choose one option" },
      sugar: { title: "Sugar", hint: "Choose sweetness level" },
      extras: { title: "Extras", hint: "Optional" },
    },
    options: {
      size: {
        small: { label: "Small", detail: "250 ml", titleLabel: "Small" },
        medium: { label: "Medium", detail: "350 ml", titleLabel: "Medium" },
        large: { label: "Large", detail: "450 ml", titleLabel: "Large" },
      },
      milk: {
        regular: { label: "Regular milk", titleLabel: "Regular milk" },
        almond: { label: "Almond milk", titleLabel: "Almond milk" },
        coconut: { label: "Coconut milk", titleLabel: "Coconut milk" },
      },
      sugar: {
        none: { label: "Sugar-free", titleLabel: "Sugar-free" },
        one: { label: "1 spoon", titleLabel: "1 spoon of sugar" },
        two: { label: "2 spoons", titleLabel: "2 spoons of sugar" },
      },
      extras: {
        cheese: { label: "Extra cheese", titleLabel: "Extra cheese" },
        sauce: { label: "Extra sauce", titleLabel: "Extra sauce" },
        "ice-cream": {
          label: "Scoop of ice cream",
          titleLabel: "Scoop of ice cream",
        },
        berries: { label: "Fresh berries", titleLabel: "Fresh berries" },
      },
    },
  },
  cart: {
    title: "Your order",
    subtitle: (items: string) => `${items} · served to your table`,
    closeAria: "Close cart",
    emptyTitle: "Your cart is empty",
    emptyText: "Add your favourite dishes from the menu.",
    emptyAction: "Back to menu",
    perUnit: "each",
    removeAria: (title: string) => `Remove ${title} from cart`,
    decreaseAria: (title: string) => `Decrease quantity of ${title}`,
    increaseAria: (title: string) => `Increase quantity of ${title}`,
    quickNotes: {
      "sugar-free": "Sugar-free",
      "cinnamon-free": "No cinnamon",
      "plant-milk": "Plant-based milk",
    },
    kitchenNote: "Kitchen note",
    optional: "(optional)",
    notePlaceholder: "E.g. no cinnamon, oat milk…",
    paymentMethod: "Payment method",
    required: "Required",
    subtotal: "Subtotal",
    service: "Service",
    toTable: "To your table",
    payment: "Payment",
    total: "Total",
    demoTag: "Demo",
    submitIdle: "Confirm order",
    submitSending: "Sending…",
    submitPaying: "Confirming payment…",
    estimatePrefix: "Estimated prep time: 10–15 min · ",
    payAtTable: "Pay at the table",
    payByCard: "Card payment at the table",
    payOnline: "Online payment: Idram / ArCa",
    submitError:
      "We couldn't send your order. Check your connection and try again.",
    onlineNote: "Secure demo payment — no real money is charged.",
    onlineSuffix: "(Idram / ArCa Demo)",
    payingTitle: "Confirming payment...",
    payingSubtitle: "Idram / ArCa demo · Secure connection",
    paymentMethods: {
      cash: {
        label: "Cash",
        description: "Pay at the table when served",
      },
      card: {
        label: "Card at the table",
        description: "We'll bring the POS terminal to your table",
      },
      online: {
        label: "Online payment",
        description: "Secure demo payment",
      },
    },
  },
  cartBar: {
    openAria: (items: string, total: string) =>
      `Open cart, ${items}, total ${total}`,
    kicker: "Your order",
    view: "View",
    itemCount: (count: number) => `${count} ${count === 1 ? "item" : "items"}`,
  },
  upsell: {
    aria: "Frequently ordered together",
    title: "Frequently ordered together ✨",
    badge: "Smart picks",
    addAria: (name: string) => `Add ${name} to cart`,
    add: "Add",
    added: "Added",
  },
  tracker: {
    aria: "Active order status",
    activeOrder: "Active order",
    closeAria: "Close active order tracker",
    close: "Close",
    steps: {
      new: { label: "Order received", hint: "New" },
      preparing: { label: "Preparing", hint: "Kitchen" },
      served: { label: "Served", hint: "Enjoy!" },
    },
    thanks: "Thank you for your feedback ❤️",
    feedbackPrompt: "How was everything? Rate your order",
    feedbackGroupAria: "Rate your order from 1 to 5 stars",
    starAria: (value: number) =>
      `Rate ${value} ${value === 1 ? "star" : "stars"}`,
    commentAria: "Short review or suggestion",
    commentPlaceholder: "Leave a short review or suggestion...",
    feedbackSubmit: "Submit rating",
    feedbackSending: "Sending...",
    feedbackError: "We couldn't send your rating. Please try again.",
  },
  orderStatus: {
    new: "New",
    preparing: "Preparing",
    served: "Served",
  },
  confirmation: {
    closeAria: "Close order screen",
    kicker: "Thank you",
    title: "Order received",
    subtitle:
      "We've already started preparing your order. The status updates automatically.",
    statusLabel: "Status",
    estimateLabel: "Estimated time",
    estimateValue: "10–15 min",
    progressTitle: "Order progress",
    currentStatus: "Current status",
    yourOrder: "Your order",
    itemCount: (count: number, time: string) =>
      `${count} ${count === 1 ? "item" : "items"} · ${time}`,
    kitchenNote: "Kitchen note",
    total: "Total",
    paymentPrefix: "Payment:",
    backToMenu: "Back to menu",
    footer: (code: string, table: string) =>
      `Order ${code} · Table #${table}`,
    steps: {
      new: {
        title: "Order received",
        description: "The kitchen has received your order",
      },
      preparing: {
        title: "Preparing",
        description: "The barista and kitchen are working on it",
      },
      served: {
        title: "Served",
        description: "Enjoy your meal",
      },
    },
  },
  bill: {
    title: "Request the bill",
    description:
      "Choose how you'd like to pay. The waiter will come straight to your table.",
    paymentGroupAria: "Payment method",
    submit: "Confirm & call the waiter",
    submitting: "Sending…",
    hint: (table: string) => `The request will be sent to your waiter · Table #${table}`,
    error: "We couldn't send the bill request. Please try again.",
    options: {
      cash: {
        label: "Cash",
        description: "The waiter will bring the bill for cash payment",
      },
      card: {
        label: "Card via POS terminal",
        description: "The POS terminal will be brought to your table",
      },
    },
    successCash: "Bill request sent. The waiter will be with you shortly.",
    successCard:
      "Bill request sent. The waiter will be with you shortly. The POS terminal will be brought to your table.",
  },
  tableDialog: {
    title: "Which table are you at?",
    description:
      "Enter your table number so your order comes straight to you. You'll find it on your table's QR code.",
    label: "Table",
    placeholder: "E.g. 4 or VIP-1",
    quickSelect: "Quick select",
    save: "Save table",
    hint: "You can change your table at any time.",
    changedToast: (table: string) => `Table changed: #${table}`,
  },
  waiterDialog: {
    kicker: "Service request",
    title: "The waiter is on the way",
    description: "A waiter is heading to your table. Please wait a moment.",
    requestSent: "Request sent",
    thanks: "Thank you for waiting.",
  },
  toasts: {
    added: (title: string, total: string) => `Added: ${title} — ${total}`,
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { hy, ru, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export function localizeCategory(category: CategoryId, locale: Locale) {
  return getDictionary(locale).categories[category];
}

export function localizeTag(tag: DishTag, locale: Locale) {
  return getDictionary(locale).tags[tag];
}

export function localizeOrderStatus(status: OrderStatus, locale: Locale) {
  return getDictionary(locale).orderStatus[status];
}

export function localizePaymentMethodLabel(
  id: PaymentMethodId,
  locale: Locale,
) {
  return getDictionary(locale).cart.paymentMethods[id]?.label ?? id;
}

/* -------------------------------------------------------------------------- */
/*  Default seed menu translations (keyed by the canonical Armenian title)    */
/* -------------------------------------------------------------------------- */

interface SeedTranslation {
  name: string;
  description: string;
  highlight?: string;
}

const SEED_TRANSLATIONS: Record<
  string,
  { ru: SeedTranslation; en: SeedTranslation }
> = {
  "Արոմա էսպրեսո": {
    ru: {
      name: "Эспрессо Aroma",
      description:
        "Двойной эспрессо из отборных зёрен арабики. Бархатистый аромат, насыщенный вкус.",
    },
    en: {
      name: "Aroma Espresso",
      description:
        "Double espresso brewed from selected Arabica beans. Velvety aroma, rich taste.",
    },
  },
  "Տաք լատտե «Արոմա»": {
    ru: {
      name: "Горячий латте «Aroma»",
      description:
        "Нежный эспрессо со свежей молочной пенкой и лёгким оттенком ванили.",
      highlight: "Выбор бариста",
    },
    en: {
      name: "Aroma Hot Latte",
      description:
        "Smooth espresso with fresh milk foam and a light hint of vanilla.",
      highlight: "Barista's choice",
    },
  },
  "Վանիլային կապուչինո": {
    ru: {
      name: "Ванильный капучино",
      description:
        "Мягкая молочная пенка, ваниль и сбалансированный вкус кофе.",
    },
    en: {
      name: "Vanilla Cappuccino",
      description: "Soft milk foam, vanilla and a balanced coffee flavour.",
    },
  },
  "Սառը սուրճ «Երևան»": {
    ru: {
      name: "Холодный кофе «Ереван»",
      description:
        "Холодный кофе, настоянный 18 часов, со свежей ноткой апельсина и льдом.",
      highlight: "Хит продаж",
    },
    en: {
      name: "Yerevan Cold Brew",
      description: "18-hour cold brew with a fresh orange note and ice.",
      highlight: "Best seller",
    },
  },
  "Կարագով բրիոշ և մեղր": {
    ru: {
      name: "Бриошь со сливочным маслом и мёдом",
      description:
        "Свежеиспечённая бриошь с фермерским маслом и цветочным мёдом.",
    },
    en: {
      name: "Butter Brioche & Honey",
      description: "Freshly baked brioche with farm butter and floral honey.",
    },
  },
  "Ավոկադո տոստ": {
    ru: {
      name: "Тост с авокадо",
      description: "Хрустящий хлеб, спелое авокадо, бальзамик и томаты черри.",
    },
    en: {
      name: "Avocado Toast",
      description: "Crisp toast, ripe avocado, balsamic and cherry tomatoes.",
    },
  },
  "Շաքշուկա": {
    ru: {
      name: "Шакшука",
      description:
        "Яйца в слегка остром томатном соусе с чили и свежим базиликом.",
    },
    en: {
      name: "Shakshuka",
      description:
        "Eggs in a lightly spicy tomato sauce with chilli and fresh basil.",
    },
  },
  "Բլինչիկներ՝ հատապտուղներով": {
    ru: {
      name: "Блинчики с ягодами",
      description: "Мягкие блинчики, взбитые сливки и сезонные ягоды.",
    },
    en: {
      name: "Berry Pancakes",
      description: "Soft pancakes, whipped cream and seasonal berries.",
    },
  },
  "Նյու Յորք չիզքեյք": {
    ru: {
      name: "Чизкейк «Нью-Йорк»",
      description:
        "Кремовый чизкейк на ванильной бисквитной основе со свежей голубикой.",
      highlight: "Выбор шефа",
    },
    en: {
      name: "New York Cheesecake",
      description:
        "Creamy cheesecake on a vanilla biscuit base with fresh blueberries.",
      highlight: "Chef's choice",
    },
  },
  "Շոկոլադե բրաունի": {
    ru: {
      name: "Шоколадный брауни",
      description: "Влажный шоколадный брауни с какао 70% и морской солью.",
    },
    en: {
      name: "Chocolate Brownie",
      description: "Fudgy chocolate brownie with 70% cocoa and sea salt.",
    },
  },
  "Տիրամիսու": {
    ru: {
      name: "Тирамису",
      description:
        "Савоярди, пропитанное кофе, и крем из маскарпоне с какао.",
    },
    en: {
      name: "Tiramisu",
      description: "Coffee-soaked savoiardi and mascarpone cream dusted with cocoa.",
    },
  },
  "Վեգան շոկոլադե տորթ": {
    ru: {
      name: "Веганский шоколадный торт",
      description:
        "Миндальная мука, какао и финики — без продуктов животного происхождения.",
    },
    en: {
      name: "Vegan Chocolate Cake",
      description:
        "Almond flour, cocoa and dates — made without animal products.",
    },
  },
  "Ցիտրուսային լիմոնադ": {
    ru: {
      name: "Цитрусовый лимонад",
      description: "Свежий лимон, апельсин, мята и слегка газированная вода.",
    },
    en: {
      name: "Citrus Lemonade",
      description: "Fresh lemon, orange, mint and lightly sparkling water.",
    },
  },
  "Սառը թեյ՝ դեղձով": {
    ru: {
      name: "Холодный чай с персиком",
      description: "Чёрный чай, спелый персик и мята со льдом.",
    },
    en: {
      name: "Peach Iced Tea",
      description: "Black tea, ripe peach and mint served over ice.",
    },
  },
  "Հատապտղային սմուզի": {
    ru: {
      name: "Ягодный смузи",
      description: "Малина, голубика и банан на основе густого йогурта.",
    },
    en: {
      name: "Berry Smoothie",
      description: "Raspberry, blueberry and banana with a thick yoghurt base.",
    },
  },
  "Սառը կաթնային լատտե": {
    ru: {
      name: "Холодный латте",
      description: "Эспрессо, холодное молоко и ваниль — летняя свежесть.",
    },
    en: {
      name: "Iced Latte",
      description: "Espresso, cold milk and vanilla for a refreshing summer taste.",
    },
  },
};

/**
 * Returns a copy of the menu item with its name/description/highlight/alt
 * localized. Lookup order: explicit title_ru/title_en columns (optional),
 * then the built-in dictionary for the seed menu, then the original text.
 */
export function localizeMenuItem(item: MenuItem, locale: Locale): MenuItem {
  if (locale === "hy") return item;

  const seed = SEED_TRANSLATIONS[item.name.trim()]?.[locale];
  const explicitName = locale === "ru" ? item.title_ru : item.title_en;
  const explicitDescription =
    locale === "ru" ? item.description_ru : item.description_en;

  const name = explicitName?.trim() || seed?.name || item.name;
  const description =
    explicitDescription?.trim() || seed?.description || item.description;
  const highlight = seed?.highlight || item.highlight;

  return {
    ...item,
    name,
    description,
    highlight,
    imageAlt: item.imageAlt ? name : item.imageAlt,
  };
}

/* -------------------------------------------------------------------------- */
/*  Modifier localization                                                     */
/* -------------------------------------------------------------------------- */

type OptionText = { label: string; detail?: string; titleLabel: string };

function modifierOptionText(
  locale: Locale,
  groupId: ModifierGroup["id"],
  optionId: string,
): OptionText | undefined {
  const options = getDictionary(locale).modifiers.options[
    groupId
  ] as Record<string, OptionText>;
  return options?.[optionId];
}

export function localizeModifierGroup(
  group: ModifierGroup,
  locale: Locale,
): ModifierGroup {
  if (locale === "hy") return group;
  const dict = getDictionary(locale);
  const groupText = dict.modifiers.groups[group.id];

  return {
    ...group,
    title: groupText.title,
    hint: groupText.hint,
    options: group.options.map((option) => {
      const text = modifierOptionText(locale, group.id, option.id);
      if (!text) return option;
      return {
        ...option,
        label: text.label,
        detail: text.detail ?? option.detail,
        titleLabel: text.titleLabel,
      };
    }),
  };
}

export function localizeModifierGroups(
  groups: ModifierGroup[],
  locale: Locale,
): ModifierGroup[] {
  if (locale === "hy") return groups;
  return groups.map((group) => localizeModifierGroup(group, locale));
}

type SelectionLike = Pick<
  ModifierSelection,
  "groupId" | "optionId" | "titleLabel" | "isDefault"
>;

export function localizedModifierTitle(
  selection: Pick<ModifierSelection, "groupId" | "optionId" | "titleLabel">,
  locale: Locale,
) {
  if (locale === "hy") return selection.titleLabel;
  return (
    modifierOptionText(locale, selection.groupId, selection.optionId)
      ?.titleLabel ?? selection.titleLabel
  );
}

/** Display-only localized cart line title. Stored order titles stay Armenian. */
export function localizedCartLineTitle(
  item: MenuItem,
  selections: readonly SelectionLike[],
  locale: Locale,
) {
  const name = localizeMenuItem(item, locale).name;
  const parts = selections
    .filter((selection) => !selection.isDefault)
    .map((selection) => localizedModifierTitle(selection, locale));
  return parts.length ? `${name} (${parts.join(", ")})` : name;
}

/**
 * Re-localizes a stored order line title (always saved in Armenian) for
 * display in the customer's chosen language. Unknown modifiers fall back to
 * the stored Armenian text.
 */
export function localizeOrderLineName(
  storedName: string,
  item: MenuItem | undefined,
  locale: Locale,
) {
  if (locale === "hy" || !item) return storedName;

  const localizedName = localizeMenuItem(item, locale).name;
  if (storedName === item.name) return localizedName;

  const prefix = `${item.name} (`;
  if (!storedName.startsWith(prefix) || !storedName.endsWith(")")) {
    return localizedName;
  }

  const hyOptions = hy.modifiers.options as unknown as Record<
    string,
    Record<string, { titleLabel: string }>
  >;
  const localeOptions = getDictionary(locale).modifiers.options as unknown as Record<
    string,
    Record<string, { titleLabel: string }>
  >;

  const inner = storedName.slice(prefix.length, -1);
  const parts = inner.split(", ").map((part) => {
    for (const [groupId, options] of Object.entries(hyOptions)) {
      for (const [optionId, canonical] of Object.entries(options)) {
        if (canonical.titleLabel === part) {
          const translated = localeOptions[groupId]?.[optionId];
          if (translated) return translated.titleLabel;
        }
      }
    }
    return part;
  });

  return `${localizedName} (${parts.join(", ")})`;
}

/* -------------------------------------------------------------------------- */
/*  Plural helpers                                                            */
/* -------------------------------------------------------------------------- */

export function ruPlural(
  count: number,
  one: string,
  few: string,
  many: string,
) {
  const mod10 = Math.abs(count) % 10;
  const mod100 = Math.abs(count) % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

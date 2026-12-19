import type { CategoryId, MenuItem } from "@/lib/types";

export const CATEGORIES: {
  id: CategoryId;
  label: string;
  shortLabel: string;
}[] = [
  { id: "coffee", label: "Սուրճ", shortLabel: "Սուրճ" },
  { id: "breakfast", label: "Նախաճաշ", shortLabel: "Նախաճաշ" },
  { id: "desserts", label: "Աղանդեր", shortLabel: "Աղանդեր" },
  { id: "cold", label: "Սառը ըմպելիքներ", shortLabel: "Սառը" },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    category: "coffee",
    name: "Արոմա էսպրեսո",
    description:
      "Կրկնակի էսպրեսո՝ ընտրված արաբիկա հատիկներից։ Թավշյա բույր, թանձր համ։",
    price: 1400,
    image:
      "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Թարմ էսպրեսո՝ բարակ կրեմով",
    tags: ["sugar-free", "popular"],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    category: "coffee",
    name: "Տաք լատտե «Արոմա»",
    description:
      "Նուրբ էսպրեսո՝ թարմ կաթի փրփուրով և վանիլի թեթև երանգով։",
    price: 1900,
    image:
      "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Լատտե՝ սրտաձև լատտե-արտով",
    tags: ["popular"],
    available: true,
    highlight: "Բարիստայի ընտրություն",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    category: "coffee",
    name: "Վանիլային կապուչինո",
    description:
      "Փափուկ կաթի փրփուր, վանիլ և հավասարակշռված սուրճի համ։",
    price: 1800,
    image:
      "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Կապուչինո՝ շոկոլադե փոշիով",
    tags: [],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    category: "coffee",
    name: "Սառը սուրճ «Երևան»",
    description:
      "18 ժամ թրմված սառը սուրճ՝ նարնջի թարմ երանգով և սառույցով։",
    price: 2000,
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Սառը սուրճ՝ սառույցով բաժակում",
    tags: ["sugar-free", "vegan", "popular"],
    available: true,
    highlight: "Ամենավաճառվող",
  },
  {
    id: "11111111-1111-4111-8111-111111111201",
    category: "breakfast",
    name: "Կարագով բրիոշ և մեղր",
    description:
      "Թարմ թխված բրիոշ՝ ֆերմերային կարագով և ծաղկի մեղրով։",
    price: 1900,
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Թարմ կրուասան և բրիոշ",
    tags: ["popular"],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111202",
    category: "breakfast",
    name: "Ավոկադո տոստ",
    description:
      "Խրթխրթան հաց, հասած ավոկադո, բալզամիկ և չերի լոլիկ։",
    price: 2400,
    image:
      "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Ավոկադո տոստ՝ լոլիկով",
    tags: ["sugar-free", "vegan", "popular"],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111203",
    category: "breakfast",
    name: "Շաքշուկա",
    description:
      "Թեթև կծվող լոլիկի սոուսում՝ ձու, չիլի և թարմ ռեհան։",
    price: 2600,
    image:
      "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Շաքշուկա՝ տաք թավայի մեջ",
    tags: ["sugar-free"],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111204",
    category: "breakfast",
    name: "Բլինչիկներ՝ հատապտուղներով",
    description:
      "Փափուկ բլինչիկներ, հարած սերուցք և սեզոնային հատապտուղներ։",
    price: 2200,
    image:
      "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Բլինչիկներ՝ թարմ հատապտուղներով",
    tags: [],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111301",
    category: "desserts",
    name: "Նյու Յորք չիզքեյք",
    description:
      "Կրեմային չիզքեյք՝ վանիլային բիսկվիթի հիմքով և թարմ հապալասով։",
    price: 2300,
    image:
      "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Նյու Յորք չիզքեյք՝ հապալասով",
    tags: ["popular"],
    available: true,
    highlight: "Խոհարարի ընտրություն",
  },
  {
    id: "11111111-1111-4111-8111-111111111302",
    category: "desserts",
    name: "Շոկոլադե բրաունի",
    description: "Խոնավ շոկոլադե բրաունի՝ 70% կակաոյով և ծովի աղով։",
    price: 1800,
    image:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Շոկոլադե բրաունի",
    tags: ["popular"],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111303",
    category: "desserts",
    name: "Տիրամիսու",
    description:
      "Սուրճով թրջված սավոյարդի և մասկարպոնե սերուցք՝ կակաոյի շերտով։",
    price: 2200,
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Տիրամիսու՝ կակաոյով պատված",
    tags: [],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111304",
    category: "desserts",
    name: "Վեգան շոկոլադե տորթ",
    description:
      "Նուշի ալյուր, կակաո և խուրմա՝ առանց կենդանական բաղադրիչների։",
    price: 2100,
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Շոկոլադե տորթ՝ շոկոլադե գանաշով",
    tags: ["sugar-free", "vegan"],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111401",
    category: "cold",
    name: "Ցիտրուսային լիմոնադ",
    description:
      "Թարմ կիտրոն, նարինջ, անանուխ և թեթև գազավորված ջուր։",
    price: 1600,
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Լիմոնադ՝ կիտրոնով և անանուխով",
    tags: ["vegan"],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111402",
    category: "cold",
    name: "Սառը թեյ՝ դեղձով",
    description:
      "Սև թեյ, հասած դեղձ և անանուխ՝ մատուցված սառույցով։",
    price: 1700,
    image:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Սառը թեյ՝ սառույցով",
    tags: ["sugar-free", "vegan"],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111403",
    category: "cold",
    name: "Հատապտղային սմուզի",
    description:
      "Ազնվամորի, հապալաս և բանան՝ թանձր յոգուրտի հիմքով։",
    price: 2000,
    image:
      "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Հատապտղային սմուզի՝ բաժակում",
    tags: ["popular"],
    available: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111404",
    category: "cold",
    name: "Սառը կաթնային լատտե",
    description:
      "Էսպրեսո, սառը կաթ և վանիլ՝ ամառային թարմությամբ։",
    price: 2000,
    image:
      "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Սառը լատտե՝ սառույցով",
    tags: ["popular"],
    available: true,
  },
];

export function getMenuItem(itemId: string) {
  return MENU_ITEMS.find((item) => item.id === itemId);
}

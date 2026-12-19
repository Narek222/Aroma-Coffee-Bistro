"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BellRing,
  CalendarDays,
  ChefHat,
  ClipboardList,
  Coffee,
  Flame,
  LockKeyhole,
  PackageX,
  QrCode,
  Sparkles,
  TrendingUp,
  TriangleAlert,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { MenuManager } from "@/components/admin/menu-manager";
import { OrdersPanel } from "@/components/admin/orders-panel";
import { QrGenerator } from "@/components/admin/qr-generator";
import { WaiterCalls } from "@/components/admin/waiter-calls";
import { formatAmd, isToday } from "@/lib/format";
import {
  playNotificationSound,
  primeNotificationSound,
} from "@/lib/notification-sound";
import { cn } from "@/lib/utils";

type AdminTab = "orders" | "menu" | "qr";

type StatTone = "amber" | "dark" | "green" | "rose";

const TONE_STYLES: Record<StatTone, string> = {
  amber: "bg-amber-50 text-amber-700 ring-amber-200/60",
  dark: "bg-espresso/[0.05] text-espresso/65 ring-espresso/10",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200/60",
  rose: "bg-rose-50 text-rose-600 ring-rose-200/60",
};

interface StatCardProps {
  label: string;
  value: string;
  caption: string;
  tone: StatTone;
  icon: typeof BellRing;
}

function StatCard({ label, value, caption, tone, icon: Icon }: StatCardProps) {
  return (
    <div className="rounded-2xl bg-white p-3.5 shadow-[0_4px_16px_rgba(44,30,22,0.035)] ring-1 ring-espresso/[0.06] lg:p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[8.5px] font-semibold uppercase leading-snug tracking-[0.11em] text-espresso/35">
          {label}
        </p>
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
            TONE_STYLES[tone],
          )}
        >
          <Icon size={15} strokeWidth={1.9} />
        </span>
      </div>
      <p className="mt-2.5 truncate font-display text-[23px] font-semibold leading-none text-espresso lg:text-[26px]">
        {value}
      </p>
      <p className="mt-1.5 text-[8px] text-espresso/30">{caption}</p>
    </div>
  );
}

interface AdminDashboardProps {
  onLock?: () => void;
}

export function AdminDashboard({ onLock }: AdminDashboardProps) {
  const { orders, menu, incomingOrder, syncError, clearSyncError } = useCafe();
  const [tab, setTab] = useState<AdminTab>("orders");
  const [unseenOrders, setUnseenOrders] = useState(0);

  useEffect(() => {
    if (!incomingOrder) return;
    setUnseenOrders((count) => count + 1);
    playNotificationSound();
  }, [incomingOrder]);

  useEffect(() => {
    const unlock = () => primeNotificationSound();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  function showOrders() {
    setTab("orders");
    setUnseenOrders(0);
  }

  const stats = useMemo(() => {
    const newOrders = orders.filter((order) => order.status === "new").length;
    const activeOrders = orders.filter(
      (order) => order.status !== "served",
    ).length;
    const todayOrders = orders.filter((order) => isToday(order.createdAt));
    const todayOrderCount = todayOrders.length;
    const todayRevenue = todayOrders.reduce(
      (sum, order) => sum + order.total,
      0,
    );
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

    // Most popular item = highest total quantity ordered across all orders.
    const itemQuantities = new Map<string, { name: string; qty: number }>();
    for (const order of orders) {
      for (const item of order.items) {
        const name = item.name.trim();
        if (!name) continue;
        const key = item.itemId || name;
        const entry = itemQuantities.get(key);
        if (entry) {
          entry.qty += item.qty;
        } else {
          itemQuantities.set(key, { name, qty: item.qty });
        }
      }
    }

    const mostPopular =
      [...itemQuantities.values()].sort((a, b) => b.qty - a.qty)[0] ?? null;

    const outOfStock = menu.filter((item) => !item.available).length;
    return {
      newOrders,
      activeOrders,
      todayOrderCount,
      todayRevenue,
      totalRevenue,
      totalOrders: orders.length,
      mostPopular,
      outOfStock,
    };
  }, [orders, menu]);

  return (
    <div className="paper-texture min-h-dvh overflow-x-clip bg-[#f3eee6]">
      <header className="relative overflow-hidden bg-espresso text-cream shadow-[0_12px_30px_-20px_rgba(20,12,8,0.9)]">
        <div
          aria-hidden
          className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.28),transparent_68%)]"
        />
        <div
          aria-hidden
          className="absolute -bottom-32 left-1/3 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(240,180,94,0.1),transparent_70%)]"
        />
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-gold-soft ring-1 ring-inset ring-white/10">
              <Coffee size={18} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="font-display text-[18px] font-semibold leading-none">
                Aroma
              </p>
              <p className="mt-1 truncate text-[7.5px] font-semibold uppercase tracking-[0.18em] text-cream/35">
                Coffee &amp; Bistro · Երևան
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {unseenOrders > 0 ? (
              <button
                type="button"
                onClick={showOrders}
                className="inline-flex animate-soft-pulse items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[8px] font-bold text-espresso shadow-sm"
              >
                <BellRing size={11} />
                {unseenOrders} նոր
              </button>
            ) : null}
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[8px] font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/20 md:inline-flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              Կենդանի տվյալներ
            </span>
            <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-gold-soft ring-1 ring-inset ring-gold/20">
              Դեմո
            </span>
            {onLock ? (
              <button
                type="button"
                onClick={onLock}
                title="Կողպել ադմին վահանակը"
                aria-label="Կողպել ադմին վահանակը"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.07] text-cream/60 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.12] hover:text-gold-soft active:scale-95"
              >
                <LockKeyhole size={12} />
              </button>
            ) : null}
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-2 text-[9.5px] font-medium text-cream/70 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.12] hover:text-cream"
            >
              <ArrowLeft size={12} />
              <span>Ճաշացանկ</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-10 pt-5 sm:px-6 lg:px-8 lg:pt-7">
        {syncError ? (
          <div
            role="alert"
            className="mb-4 flex items-start justify-between gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 px-3.5 py-3 text-[10px] leading-relaxed text-amber-900 shadow-sm"
          >
            <div className="flex items-start gap-2">
              <TriangleAlert
                size={14}
                className="mt-0.5 shrink-0 text-amber-700"
              />
              <span>{syncError}</span>
            </div>
            <button
              type="button"
              onClick={clearSyncError}
              aria-label="Փակել ծանուցումը"
              className="shrink-0 rounded-full p-1 text-amber-900/50 transition hover:bg-amber-100 hover:text-amber-900"
            >
              <X size={13} />
            </button>
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-gold">
              Ադմին վահանակ
            </p>
            <h1 className="mt-1 font-display text-[29px] font-semibold leading-tight text-espresso lg:text-[34px]">
              Արոմայի հոսքը
            </h1>
            <p className="mt-1.5 text-[10.5px] text-espresso/40">
              Պատվերներ, վաճառք, ճաշացանկ և QR կոդեր՝ մեկ տեղում։
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-espresso/10 bg-white px-2.5 py-1.5 text-[9px] font-medium text-espresso/45 shadow-sm">
              <CalendarDays size={11.5} className="text-gold" />
              Այսօր
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-espresso/10 bg-white px-2.5 py-1.5 text-[9px] font-medium text-espresso/45 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Ավտոմատ համաժամեցում
            </span>
          </div>
        </div>

        {/* Daily sales analytics — computed dynamically from Supabase orders */}
        <section
          aria-label="Այսօրվա վաճառքի վերլուծություն"
          className="relative mt-5 overflow-hidden rounded-[26px] bg-espresso text-cream shadow-[0_24px_50px_-30px_rgba(20,12,8,0.9)]"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.32),transparent_68%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-28 left-1/4 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(240,180,94,0.1),transparent_70%)]"
          />

          <div className="relative flex flex-wrap items-center justify-between gap-2 px-4 pb-3.5 pt-4 lg:px-5">
            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.24em] text-gold-soft/85">
                Օրվա վաճառք
              </p>
              <h2 className="mt-1 font-display text-[18px] font-semibold leading-none text-cream">
                Այսօրվա ցուցանիշները
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-1 text-[8.5px] font-medium text-cream/50 ring-1 ring-inset ring-white/10">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-soft opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold-soft" />
              </span>
              Թարմացվում է ավտոմատ
            </span>
          </div>

          <div className="relative grid gap-px border-t border-white/10 bg-white/10 sm:grid-cols-3">
            <div className="bg-espresso px-4 py-4 lg:px-5 lg:py-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase leading-snug tracking-[0.1em] text-cream/45">
                  Այսօրվա պատվերները
                </p>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold-soft ring-1 ring-inset ring-gold/20">
                  <ClipboardList size={15} strokeWidth={1.9} />
                </span>
              </div>
              <p className="mt-3 font-display text-[32px] font-semibold leading-none tabular-nums text-cream">
                {stats.todayOrderCount}
              </p>
              <p className="mt-2 text-[9px] text-cream/35">
                Ընդամենը՝ {stats.totalOrders} պատվեր
              </p>
            </div>

            <div className="bg-espresso px-4 py-4 lg:px-5 lg:py-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase leading-snug tracking-[0.1em] text-cream/45">
                  Այսօրվա հասույթը
                </p>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/20">
                  <TrendingUp size={15} strokeWidth={1.9} />
                </span>
              </div>
              <p className="mt-3 font-display text-[28px] font-semibold leading-none tabular-nums text-gold-soft">
                {formatAmd(stats.todayRevenue)}
              </p>
              <p className="mt-2 text-[9px] text-cream/35">
                Այսօրվա պատվերների ընդհանուր գումարը
              </p>
            </div>

            <div className="bg-espresso px-4 py-4 lg:px-5 lg:py-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase leading-snug tracking-[0.1em] text-cream/45">
                  Ամենապահանջվածը
                </p>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-400/10 text-rose-300 ring-1 ring-inset ring-rose-400/20">
                  <Flame size={15} strokeWidth={1.9} />
                </span>
              </div>
              <p
                className={cn(
                  "mt-3 truncate font-display text-[22px] font-semibold leading-tight",
                  stats.mostPopular ? "text-cream" : "text-cream/40",
                )}
                title={stats.mostPopular?.name}
              >
                {stats.mostPopular
                  ? stats.mostPopular.name
                  : "Դեռ տվյալներ չկան"}
              </p>
              <p className="mt-2 text-[9px] text-cream/35">
                {stats.mostPopular
                  ? `Պատվիրվել է ${stats.mostPopular.qty} անգամ`
                  : "Կհայտնվի առաջին պատվերից հետո"}
              </p>
            </div>
          </div>
        </section>

        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
          <StatCard
            label="Նոր պատվերներ"
            value={String(stats.newOrders)}
            caption="Սպասում են ընդունման"
            tone="amber"
            icon={BellRing}
          />
          <StatCard
            label="Ակտիվ պատվերներ"
            value={String(stats.activeOrders)}
            caption="Խոհանոցում և սրահում"
            tone="dark"
            icon={ChefHat}
          />
          <StatCard
            label="Ընդհանուր հասույթ"
            value={formatAmd(stats.totalRevenue)}
            caption="Բոլոր պատվերների գումարը"
            tone="green"
            icon={TrendingUp}
          />
          <StatCard
            label="Վերջացած դիրքեր"
            value={String(stats.outOfStock)}
            caption="Ճաշացանկում այս պահին"
            tone="rose"
            icon={PackageX}
          />
        </div>

        <div className="no-scrollbar mt-5 flex w-full gap-1 overflow-x-auto rounded-2xl border border-espresso/[0.07] bg-white p-1 shadow-sm sm:w-fit">
          <button
            type="button"
            onClick={showOrders}
            aria-pressed={tab === "orders"}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[10.5px] font-semibold transition sm:flex-none",
              tab === "orders"
                ? "bg-espresso text-cream shadow-sm"
                : "text-espresso/45 hover:bg-cream/70 hover:text-espresso/70",
            )}
          >
            <ClipboardList size={14} />
            Պատվերներ
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[8px] font-bold",
                tab === "orders"
                  ? "bg-white/15 text-cream"
                  : "bg-espresso/[0.06] text-espresso/40",
              )}
            >
              {orders.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab("menu")}
            aria-pressed={tab === "menu"}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[10.5px] font-semibold transition sm:flex-none",
              tab === "menu"
                ? "bg-espresso text-cream shadow-sm"
                : "text-espresso/45 hover:bg-cream/70 hover:text-espresso/70",
            )}
          >
            <UtensilsCrossed size={14} />
            Ճաշացանկ
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[8px] font-bold",
                tab === "menu"
                  ? "bg-white/15 text-cream"
                  : "bg-espresso/[0.06] text-espresso/40",
              )}
            >
              {menu.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab("qr")}
            aria-pressed={tab === "qr"}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[10.5px] font-semibold transition sm:flex-none",
              tab === "qr"
                ? "bg-espresso text-cream shadow-sm"
                : "text-espresso/45 hover:bg-cream/70 hover:text-espresso/70",
            )}
          >
            <QrCode size={14} />
            QR Կոդեր
          </button>
        </div>

        <div className="mt-5">
          {tab === "orders" ? (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_310px] lg:items-start">
              <OrdersPanel />
              <aside className="space-y-3 lg:sticky lg:top-6">
                <WaiterCalls />
                <section className="rounded-2xl border border-dashed border-espresso/15 bg-[#faf6ee] p-4">
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={13} className="text-gold" />
                    <h2 className="text-[10.5px] font-semibold text-espresso">
                      Դեմո ռեժիմ
                    </h2>
                  </div>
                  <p className="mt-1.5 text-[9.5px] leading-relaxed text-espresso/45">
                    Փոփոխությունները պահվում են Supabase-ում և միանգամից
                    երևում հաճախորդի ճաշացանկում։ Բացեք ճաշացանկը նոր
                    ներդիրում՝ կենդանի համաժամեցումը տեսնելու համար։
                  </p>
                  <Link
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1 text-[9px] font-semibold text-gold transition hover:text-amber-800"
                  >
                    Բացել հաճախորդի ճաշացանկը
                    <ArrowUpRight size={11} />
                  </Link>
                </section>
              </aside>
            </div>
          ) : tab === "menu" ? (
            <MenuManager />
          ) : (
            <QrGenerator />
          )}
        </div>

        <div className="mx-auto mt-10 flex max-w-xl items-start justify-center gap-2 rounded-2xl border border-espresso/[0.07] bg-white/70 px-4 py-3 shadow-[0_4px_16px_rgba(44,30,22,0.03)]">
          <p className="text-center text-[9.5px] leading-relaxed text-espresso/50">
            {"💡 Հուշում՝ կարող եք այս էջը ավելացնել հեռախոսի էկրանին (Add to Home Screen)՝ որպես առանձին հավելված օգտագործելու համար"}
          </p>
        </div>

        <p className="mt-4 text-center text-[8px] text-espresso/25">
          Aroma Coffee &amp; Bistro · Խելացի QR պատվերների համակարգ · Դեմո
        </p>
      </main>
    </div>
  );
}

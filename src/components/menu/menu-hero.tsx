"use client";

import { ArrowUpRight, BellRing, Coffee, MapPin } from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { getDictionary } from "@/lib/translations";

interface MenuHeroProps {
  table: string;
  onCallWaiter: () => void;
  waiterCooldown?: number;
}

export function MenuHero({
  table,
  onCallWaiter,
  waiterCooldown = 0,
}: MenuHeroProps) {
  const { locale } = useCafe();
  const t = getDictionary(locale);

  return (
    <section className="px-4 pt-4">
      <div className="relative overflow-hidden rounded-[26px] bg-espresso px-5 pb-5 pt-4 text-cream shadow-[0_24px_48px_-26px_rgba(44,30,22,0.9)]">
        <div
          aria-hidden
          className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.32),transparent_68%)]"
        />
        <div
          aria-hidden
          className="absolute -bottom-28 -left-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(240,180,94,0.13),transparent_68%)]"
        />
        <div
          aria-hidden
          className="absolute right-8 top-8 h-24 w-24 rounded-full border border-white/[0.05]"
        />
        <div
          aria-hidden
          className="absolute right-14 top-14 h-12 w-12 rounded-full border border-gold/15"
        />
        <Coffee
          aria-hidden
          className="pointer-events-none absolute -right-7 -top-5 h-36 w-36 rotate-12 text-white/[0.04]"
          strokeWidth={1}
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-2.5 py-1 text-[9.5px] font-medium text-cream/70 ring-1 ring-inset ring-white/10">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              {t.hero.openHours}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-gold/12 px-2.5 py-1 text-[9.5px] font-semibold text-gold-soft ring-1 ring-inset ring-gold/20">
              <MapPin size={10} />
              {t.header.tableLabel} #{table}
            </span>
          </div>

          <h1 className="mt-4 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.01em]">
            {t.hero.titleLine1}
            <br />
            <span className="gold-text">{t.hero.titleLine2}</span>
          </h1>
          <p className="mt-2 max-w-[270px] text-[11.5px] leading-relaxed text-cream/50">
            {t.hero.subtitle}
          </p>

          <button
            type="button"
            onClick={onCallWaiter}
            disabled={waiterCooldown > 0}
            className="group mt-4 flex w-full items-center justify-between rounded-2xl bg-gradient-to-br from-gold-soft via-gold to-[#C96C05] px-3.5 py-2.5 text-espresso shadow-[0_12px_26px_-14px_rgba(217,119,6,0.95)] transition-transform duration-200 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
          >
            <span className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso/10">
                <BellRing size={15} strokeWidth={2.2} />
              </span>
              <span className="text-left">
                <span className="block text-[12.5px] font-bold leading-none">
                  {waiterCooldown > 0
                    ? t.header.sentCooldown(waiterCooldown)
                    : t.hero.callWaiter}
                </span>
                <span className="mt-1 block text-[9px] font-medium text-espresso/55">
                  {t.hero.callWaiterHint}
                </span>
              </span>
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso/10 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRight size={14} strokeWidth={2.2} />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

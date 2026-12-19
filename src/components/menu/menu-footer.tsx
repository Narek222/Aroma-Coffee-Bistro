"use client";

import Link from "next/link";
import {
  Clock3,
  Coffee,
  MapPin,
  Phone,
  Settings2,
} from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { getDictionary } from "@/lib/translations";

export function MenuFooter() {
  const { locale } = useCafe();
  const t = getDictionary(locale);

  return (
    <footer className="mt-4 px-4 pb-32 pt-4">
      <div className="relative overflow-hidden rounded-[26px] bg-espresso px-5 py-5 text-cream">
        <div
          aria-hidden
          className="absolute -right-14 -top-16 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.18),transparent_70%)]"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.07] text-gold-soft ring-1 ring-inset ring-white/10">
              <Coffee size={17} strokeWidth={1.8} />
            </div>
            <div>
              <p className="font-display text-[18px] font-semibold leading-none">
                Aroma
              </p>
              <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.2em] text-cream/35">
                {t.header.tagline}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-white/[0.05] px-2 py-1 text-[7.5px] font-semibold uppercase tracking-[0.14em] text-cream/35 ring-1 ring-inset ring-white/10">
            {t.footer.qrMenu}
          </span>
        </div>

        <div className="relative mt-4 space-y-2 border-t border-white/10 pt-4">
          <p className="flex items-center gap-2 text-[10px] text-cream/50">
            <MapPin size={12} className="shrink-0 text-gold-soft/80" />
            {t.footer.address}
          </p>
          <p className="flex items-center gap-2 text-[10px] text-cream/50">
            <Clock3 size={12} className="shrink-0 text-gold-soft/80" />
            {t.footer.hours}
          </p>
          <a
            href="tel:+37410557700"
            className="flex w-fit items-center gap-2 text-[10px] text-cream/50 transition hover:text-cream"
          >
            <Phone size={12} className="shrink-0 text-gold-soft/80" />
            +374 10 55 77 00
          </a>
        </div>

        <div className="relative mt-4 flex flex-col gap-2.5 border-t border-white/10 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[8px] text-cream/25">{t.footer.copyright}</p>
          <Link
            href="/admin"
            className="group inline-flex w-fit items-center gap-1.5 text-[8.5px] font-medium text-cream/30 transition hover:text-gold-soft"
          >
            <Settings2
              size={10.5}
              className="transition-transform duration-300 group-hover:rotate-45"
            />
            {t.footer.adminLink}
          </Link>
        </div>
      </div>
    </footer>
  );
}

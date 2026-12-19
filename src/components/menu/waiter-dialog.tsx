"use client";

import { useEffect, useRef } from "react";
import { BellRing, CheckCircle2, MapPin, X } from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { Sheet } from "@/components/ui/sheet";
import { getDictionary } from "@/lib/translations";

interface WaiterDialogProps {
  open: boolean;
  table: string;
  onClose: () => void;
}

export function WaiterDialog({ open, table, onClose }: WaiterDialogProps) {
  const { locale } = useCafe();
  const t = getDictionary(locale);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => onCloseRef.current(), 5000);
    return () => window.clearTimeout(timer);
  }, [open]);

  return (
    <Sheet open={open} onClose={onClose} labelledBy="waiter-dialog-title">
      <div className="relative px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 text-center">
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-espresso/15 lg:hidden" />
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="absolute right-4 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-espresso/[0.06] text-espresso/45 transition hover:bg-espresso/10 hover:text-espresso"
        >
          <X size={16} />
        </button>

        <div className="relative mx-auto mt-3 flex h-[104px] w-[104px] items-center justify-center">
          <span className="absolute inset-0 rounded-full border border-gold/20" />
          <span className="absolute inset-[9px] rounded-full border border-dashed border-gold/25" />
          <span className="absolute inset-[20px] rounded-full bg-gold/10" />
          <span className="relative flex h-14 w-14 animate-soft-pulse items-center justify-center rounded-full bg-gold text-espresso shadow-[0_12px_26px_-12px_rgba(217,119,6,0.9)]">
            <BellRing size={25} strokeWidth={2} />
          </span>
        </div>

        <p className="mt-5 text-[8.5px] font-bold uppercase tracking-[0.26em] text-gold">
          {t.waiterDialog.kicker}
        </p>
        <h2
          id="waiter-dialog-title"
          className="mt-1.5 font-display text-[25px] font-semibold leading-tight text-espresso"
        >
          {t.waiterDialog.title}
        </h2>
        <p className="mx-auto mt-2 max-w-[290px] text-[12px] leading-relaxed text-espresso/55">
          {t.waiterDialog.description}
        </p>

        <div className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full border border-espresso/[0.08] bg-white px-3 py-1.5 text-[10px] font-medium text-espresso/55 shadow-sm">
          <span className="flex items-center gap-1">
            <MapPin size={11} className="text-gold" />
            {t.header.tableLabel} #{table}
          </span>
          <span className="h-3 w-px bg-espresso/10" />
          <span className="flex items-center gap-1 text-emerald-700">
            <CheckCircle2 size={11} />
            {t.waiterDialog.requestSent}
          </span>
        </div>

        <p className="mt-4 text-[9px] text-espresso/30">
          {t.waiterDialog.thanks}
        </p>

        <div className="mx-auto mt-4 h-1 w-40 overflow-hidden rounded-full bg-espresso/[0.07]">
          <div className="h-full animate-progress rounded-full bg-gold" />
        </div>
      </div>
    </Sheet>
  );
}

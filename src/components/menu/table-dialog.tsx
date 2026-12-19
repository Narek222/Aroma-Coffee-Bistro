"use client";

import { useEffect, useState } from "react";
import { MapPin, X } from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { Sheet } from "@/components/ui/sheet";
import {
  MAX_TABLE_LABEL_LENGTH,
  sanitizeTableLabel,
} from "@/lib/table";
import { getDictionary } from "@/lib/translations";
import { cn } from "@/lib/utils";

const QUICK_TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

interface TableDialogProps {
  open: boolean;
  currentTable: string;
  onClose: () => void;
  onSave: (table: string) => void;
}

export function TableDialog({
  open,
  currentTable,
  onClose,
  onSave,
}: TableDialogProps) {
  const { locale } = useCafe();
  const t = getDictionary(locale);
  const [draft, setDraft] = useState(currentTable);

  useEffect(() => {
    if (open) setDraft(currentTable);
  }, [open, currentTable]);

  const sanitizedDraft = sanitizeTableLabel(draft, "");
  const canSave = sanitizedDraft.length > 0;

  function handleSave() {
    if (!canSave) return;
    onSave(sanitizedDraft);
    onClose();
  }

  return (
    <Sheet open={open} onClose={onClose} labelledBy="table-dialog-title">
      <div className="no-scrollbar overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2.5">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-espresso/15 lg:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold/12 text-gold ring-1 ring-inset ring-gold/20">
            <MapPin size={20} strokeWidth={1.9} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso/[0.06] text-espresso/45 transition hover:bg-espresso/10 hover:text-espresso"
          >
            <X size={16} />
          </button>
        </div>

        <h2
          id="table-dialog-title"
          className="mt-4 font-display text-[24px] font-semibold leading-tight text-espresso"
        >
          {t.tableDialog.title}
        </h2>
        <p className="mt-1.5 max-w-[330px] text-[11px] leading-relaxed text-espresso/45">
          {t.tableDialog.description}
        </p>

        <label
          htmlFor="table-number-input"
          className="mt-5 block rounded-2xl border border-espresso/[0.08] bg-white p-3 shadow-[0_4px_16px_rgba(44,30,22,0.035)] focus-within:border-gold/50 focus-within:ring-4 focus-within:ring-gold/10"
        >
          <span className="text-[8px] font-bold uppercase tracking-[0.24em] text-espresso/35">
            {t.tableDialog.label}
          </span>
          <span className="mt-1 flex items-center gap-2">
            <span className="font-display text-[36px] font-semibold leading-none text-espresso/30">
              #
            </span>
            <input
              id="table-number-input"
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSave();
              }}
              maxLength={MAX_TABLE_LABEL_LENGTH + 2}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder={t.tableDialog.placeholder}
              className="w-full min-w-0 bg-transparent font-display text-[32px] font-semibold leading-none text-espresso outline-none placeholder:text-[18px] placeholder:font-sans placeholder:font-normal placeholder:text-espresso/25"
            />
          </span>
        </label>

        <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-espresso/30">
          {t.tableDialog.quickSelect}
        </p>
        <div className="mt-2 grid grid-cols-6 gap-1.5">
          {QUICK_TABLES.map((table) => {
            const active = sanitizedDraft === String(table);
            return (
              <button
                key={table}
                type="button"
                onClick={() => setDraft(String(table))}
                aria-pressed={active}
                className={cn(
                  "h-9 rounded-xl text-[11px] font-semibold transition",
                  active
                    ? "bg-espresso text-cream shadow-[0_4px_10px_-5px_rgba(44,30,22,0.55)]"
                    : "bg-white text-espresso/50 ring-1 ring-inset ring-espresso/[0.07] hover:text-espresso",
                )}
              >
                {table}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={!canSave}
          className="mt-5 w-full rounded-2xl bg-espresso px-4 py-3.5 text-[12px] font-semibold text-cream shadow-[0_14px_26px_-14px_rgba(44,30,22,0.85)] transition hover:bg-espresso-soft active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t.tableDialog.save}
        </button>
        <p className="mt-2.5 text-center text-[9px] text-espresso/30">
          {t.tableDialog.hint}
        </p>
      </div>
    </Sheet>
  );
}

"use client";

import { Fragment } from "react";
import { useCafe } from "@/components/cafe-provider";
import {
  LOCALES,
  LOCALE_LABELS,
  getDictionary,
} from "@/lib/translations";
import { cn } from "@/lib/utils";

/**
 * Sleek segmented pill (ՀԱՅ | РУС | ENG) shown in the customer menu header.
 */
export function LanguageSwitcher() {
  const { locale, setLocale } = useCafe();
  const t = getDictionary(locale);

  return (
    <div
      role="group"
      aria-label={t.header.languageAria}
      data-cursor="hover"
      className="inline-flex shrink-0 items-center rounded-full border border-espresso/10 bg-white/85 p-0.5 shadow-[0_2px_8px_rgba(44,30,22,0.05)]"
    >
      {LOCALES.map((code, index) => {
        const active = code === locale;
        return (
          <Fragment key={code}>
            {index > 0 ? (
              <span
                aria-hidden
                className={cn(
                  "h-3 w-px transition-colors",
                  active || LOCALES[index - 1] === locale
                    ? "bg-transparent"
                    : "bg-espresso/10",
                )}
              />
            ) : null}
            <button
              type="button"
              lang={code}
              onClick={() => setLocale(code)}
              aria-pressed={active}
              aria-label={LOCALE_LABELS[code]}
              className={cn(
                "rounded-full px-2.5 py-1.5 text-[9px] font-bold leading-none tracking-[0.06em] transition-all duration-200 active:scale-95",
                active
                  ? "bg-espresso text-cream shadow-[0_4px_10px_-6px_rgba(44,30,22,0.85)]"
                  : "text-espresso/45 hover:bg-espresso/[0.04] hover:text-espresso",
              )}
            >
              {LOCALE_LABELS[code]}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}

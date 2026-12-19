"use client";

import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useBodyScrollLock } from "@/components/ui/use-body-scroll-lock";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  labelledBy?: string;
  ariaLabel?: string;
  panelClassName?: string;
}

export function Sheet({
  open,
  onClose,
  children,
  labelledBy,
  ariaLabel,
  panelClassName,
}: SheetProps) {
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center lg:items-center lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
    >
      <button
        type="button"
        aria-label="Փակել"
        className="absolute inset-0 cursor-default bg-espresso/55 backdrop-blur-[3px] animate-fade-in"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative flex w-full max-w-[460px] max-h-[92dvh] flex-col overflow-hidden rounded-t-[30px] bg-cream shadow-[0_30px_80px_rgba(20,12,8,0.45)] animate-sheet-up lg:mb-2 lg:max-h-[86dvh] lg:animate-pop-in lg:rounded-[30px]",
          panelClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

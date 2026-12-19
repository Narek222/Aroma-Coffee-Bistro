"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "[role='button']",
  "[role='link']",
  "label",
  "summary",
  "select",
  "input",
  "textarea",
  "[data-cursor='hover']",
].join(",");

/** How quickly each layer catches up with the pointer. */
const DOT_EASE = 0.55;
const RING_EASE = 0.14;

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const finePointer = window.matchMedia("(pointer: fine)");
    const hoverPointer = window.matchMedia("(hover: hover)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const canUse = () =>
      finePointer.matches && hoverPointer.matches && !reducedMotion.matches;

    let frame = 0;
    let active = false;
    let shown = false;
    let revealed = false;
    let targetX = 0;
    let targetY = 0;
    let dotX = 0;
    let dotY = 0;
    let ringX = 0;
    let ringY = 0;

    function paint() {
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
    }

    function tick() {
      frame = window.requestAnimationFrame(tick);
      if (!active) return;

      dotX += (targetX - dotX) * DOT_EASE;
      dotY += (targetY - dotY) * DOT_EASE;
      ringX += (targetX - ringX) * RING_EASE;
      ringY += (targetY - ringY) * RING_EASE;
      paint();

      // Reveal only once the layers sit on the pointer, so the first frame
      // never flashes at the top-left corner.
      if (shown && !revealed) {
        revealed = true;
        setVisible(true);
      }
    }

    function activate() {
      if (active) return;
      active = true;
      root.dataset.customCursor = "true";
      setEnabled(true);
      paint();
    }

    function deactivate() {
      active = false;
      shown = false;
      revealed = false;
      root.removeAttribute("data-custom-cursor");
      setEnabled(false);
      setVisible(false);
      setHovered(false);
      setPressed(false);
    }

    function updateHover(target: EventTarget | null) {
      if (!(target instanceof Element)) return;
      setHovered(Boolean(target.closest(INTERACTIVE_SELECTOR)));
    }

    function handlePointerMove(event: PointerEvent) {
      if (!canUse() || event.pointerType === "touch") {
        if (active && !canUse()) deactivate();
        return;
      }

      if (!active) {
        activate();
        updateHover(event.target);
      }

      targetX = event.clientX;
      targetY = event.clientY;

      if (!shown) {
        shown = true;
        dotX = targetX;
        dotY = targetY;
        ringX = targetX;
        ringY = targetY;
        paint();
      }
    }

    function handlePointerOver(event: PointerEvent) {
      if (active) updateHover(event.target);
    }

    function handlePointerDown() {
      if (active) setPressed(true);
    }

    function handlePointerUp() {
      setPressed(false);
    }

    function handleMouseOut(event: MouseEvent) {
      if (event.relatedTarget) return;
      shown = false;
      revealed = false;
      setVisible(false);
      setPressed(false);
    }

    function handleWindowBlur() {
      shown = false;
      revealed = false;
      setVisible(false);
      setPressed(false);
    }

    function handleMediaChange() {
      if (!canUse()) deactivate();
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerover", handlePointerOver, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerUp, { passive: true });
    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("mouseout", handleMouseOut);
    finePointer.addEventListener("change", handleMediaChange);
    hoverPointer.addEventListener("change", handleMediaChange);
    reducedMotion.addEventListener("change", handleMediaChange);

    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      root.removeAttribute("data-custom-cursor");
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerover", handlePointerOver);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("mouseout", handleMouseOut);
      finePointer.removeEventListener("change", handleMediaChange);
      hoverPointer.removeEventListener("change", handleMediaChange);
      reducedMotion.removeEventListener("change", handleMediaChange);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden
        className={cn(
          "pointer-events-none fixed left-0 top-0 z-[9999] transition-opacity duration-200 will-change-transform",
          visible ? "opacity-100" : "opacity-0",
        )}
      >
        <div
          className={cn(
            "h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[scale,background-color,border-color] duration-200 ease-out",
            pressed
              ? "scale-[0.85] border-[#D97706]/70 bg-[#D97706]/15"
              : hovered
                ? "scale-125 border-[#D97706]/70 bg-[#D97706]/10"
                : "scale-100 border-[#D97706]/50 bg-transparent",
          )}
        />
      </div>

      <div
        ref={dotRef}
        aria-hidden
        className={cn(
          "pointer-events-none fixed left-0 top-0 z-[9999] transition-opacity duration-200 will-change-transform",
          visible ? "opacity-100" : "opacity-0",
        )}
      >
        <div
          className={cn(
            "h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_0_1px_rgba(217,119,6,0.35)] transition-[scale,background-color] duration-150 ease-out",
            pressed
              ? "scale-75 bg-espresso"
              : hovered
                ? "scale-100 bg-espresso"
                : "scale-100 bg-[#D97706]",
          )}
        />
      </div>
    </>
  );
}

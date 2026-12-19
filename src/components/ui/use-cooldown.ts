"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Small countdown helper for action buttons. `start()` begins a cooldown and
 * `remaining` exposes the whole seconds left (0 when inactive).
 */
export function useCooldown(durationSeconds: number) {
  const [remaining, setRemaining] = useState(0);
  const timerRef = useRef<number | null>(null);
  const endRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    clearTimer();
    endRef.current = Date.now() + durationSeconds * 1000;
    setRemaining(durationSeconds);

    timerRef.current = window.setInterval(() => {
      const next = Math.max(
        0,
        Math.ceil((endRef.current - Date.now()) / 1000),
      );
      setRemaining(next);
      if (next <= 0) clearTimer();
    }, 250);
  }, [clearTimer, durationSeconds]);

  useEffect(() => clearTimer, [clearTimer]);

  return { remaining, start, active: remaining > 0 };
}

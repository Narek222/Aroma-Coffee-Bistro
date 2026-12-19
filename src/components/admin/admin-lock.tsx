"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Coffee,
  LockKeyhole,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { cn } from "@/lib/utils";

export const ADMIN_PIN = "1234";
const ADMIN_SESSION_KEY = "aroma:admin-unlocked";

type LockStatus = "checking" | "locked" | "unlocked";

/**
 * Branded PIN gate for the demo admin dashboard. The unlock flag lives in
 * sessionStorage so refreshing the tab keeps the admin signed in, while a new
 * tab/session starts locked again.
 */
export function AdminLock() {
  const [status, setStatus] = useState<LockStatus>("checking");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const unlocked = window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
      setStatus(unlocked ? "unlocked" : "locked");
    } catch {
      setStatus("locked");
    }
  }, []);

  useEffect(() => {
    if (status === "locked") inputRef.current?.focus();
  }, [status, shakeKey]);

  const unlock = useCallback(() => {
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    } catch {
      // sessionStorage can be unavailable in strict privacy modes; the
      // dashboard still unlocks for the current page view.
    }
    setError(null);
    setPin("");
    setStatus("unlocked");
  }, []);

  const lock = useCallback(() => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore unavailable storage.
    }
    setPin("");
    setError(null);
    setStatus("locked");
  }, []);

  const handlePinChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 8);
    setPin(digits);
    if (error) setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pin === ADMIN_PIN) {
      unlock();
      return;
    }
    setError("Սխալ PIN կոդ։ Խնդրում ենք փորձել կրկին։");
    setPin("");
    setShakeKey((value) => value + 1);
  };

  if (status === "unlocked") {
    return <AdminDashboard onLock={lock} />;
  }

  if (status === "checking") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-espresso">
        <div className="flex items-center gap-2 text-cream/50">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold [animation-delay:150ms]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold [animation-delay:300ms]" />
        </div>
      </div>
    );
  }

  return (
    <div className="paper-texture relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#f3eee6] px-4 py-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-[-10%] h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.18),transparent_68%)] blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-[-10%] h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(44,30,22,0.14),transparent_70%)] blur-2xl"
      />

      <div className="relative w-full max-w-[400px]">
        <div className="overflow-hidden rounded-[30px] bg-espresso text-cream shadow-[0_36px_80px_-28px_rgba(24,15,10,0.75)] ring-1 ring-white/10">
          <div className="relative px-6 pb-6 pt-6">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.3),transparent_68%)]"
            />

            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-10 w-10 items-center justify-center rounded-[14px] bg-white/[0.07] text-gold-soft ring-1 ring-inset ring-white/10">
                  <Coffee size={19} strokeWidth={1.8} />
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-espresso bg-gold" />
                </span>
                <div>
                  <p className="font-display text-[19px] font-semibold leading-none">
                    Aroma
                  </p>
                  <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.2em] text-cream/35">
                    Coffee &amp; Bistro · Admin
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.14em] text-gold-soft ring-1 ring-inset ring-gold/20">
                Դեմո
              </span>
            </div>

            <div className="relative mt-7 flex flex-col items-center text-center">
              <div className="relative flex h-[86px] w-[86px] items-center justify-center">
                <span className="absolute inset-0 rounded-full border border-gold/20" />
                <span className="absolute inset-[9px] rounded-full border border-dashed border-gold/30" />
                <span className="absolute inset-[19px] rounded-full bg-gold/12" />
                <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-gold-soft to-gold text-espresso shadow-[0_12px_24px_-12px_rgba(217,119,6,0.95)]">
                  <LockKeyhole size={20} strokeWidth={2.1} />
                </span>
              </div>
              <p className="mt-4 text-[8.5px] font-bold uppercase tracking-[0.26em] text-gold-soft">
                Ադմին վահանակ
              </p>
              <h1 className="mt-1.5 font-display text-[25px] font-semibold leading-tight">
                Ադմինի մուտք
              </h1>
              <p className="mt-2 max-w-[280px] text-[11px] leading-relaxed text-cream/50">
                Մուտքագրեք PIN կոդը՝ պատվերները, ճաշացանկը և QR կոդերը
                կառավարելու համար։
              </p>
            </div>

            <form onSubmit={handleSubmit} className="relative mt-6" noValidate>
              <label
                htmlFor="admin-pin"
                className="mb-2 block text-center text-[10.5px] font-semibold tracking-[0.02em] text-cream/70"
              >
                Մուտքագրեք Ադմինի PIN կոդը
              </label>
              <div
                key={shakeKey}
                className={cn(
                  "rounded-2xl bg-white p-1.5 shadow-[0_16px_36px_-22px_rgba(0,0,0,0.9)] ring-1 ring-inset transition",
                  error
                    ? "ring-rose-400/70"
                    : "ring-white/10 focus-within:ring-gold/60",
                  error && "animate-toast-in",
                )}
              >
                <input
                  ref={inputRef}
                  id="admin-pin"
                  name="admin-pin"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  pattern="[0-9]*"
                  maxLength={8}
                  value={pin}
                  onChange={(event) => handlePinChange(event.target.value)}
                  placeholder="••••"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "admin-pin-error" : undefined}
                  className="h-12 w-full bg-transparent text-center font-display text-[24px] font-semibold tracking-[0.55em] text-espresso outline-none placeholder:tracking-[0.5em] placeholder:text-espresso/25"
                />
              </div>

              {error ? (
                <p
                  id="admin-pin-error"
                  role="alert"
                  className="mt-2.5 flex items-center justify-center gap-1.5 text-[10px] font-medium text-rose-600"
                >
                  <TriangleAlert size={12} className="shrink-0" />
                  {error}
                </p>
              ) : (
                <p className="mt-2 text-center text-[9px] text-cream/30">
                  PIN կոդը բաղկացած է 4 թվանշանից
                </p>
              )}

              <button
                type="submit"
                disabled={pin.length === 0}
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold-soft to-gold text-[12px] font-bold text-espresso shadow-[0_14px_28px_-14px_rgba(217,119,6,0.95)] transition hover:brightness-[1.04] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShieldCheck size={16} strokeWidth={2.2} />
                Բացել Ադմին վահանակը
              </button>
            </form>

            <div className="relative mt-3 flex items-center gap-2">
              <span className="h-px flex-1 bg-white/10" />
              <span className="text-[8px] font-semibold uppercase tracking-[0.18em] text-cream/25">
                Դեմո մուտք
              </span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <button
              type="button"
              onClick={unlock}
              className="relative mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-gold/35 bg-white/[0.06] px-3 py-3 text-center text-[10.5px] font-bold leading-snug text-gold-soft ring-1 ring-inset ring-white/5 transition hover:border-gold/60 hover:bg-white/[0.1] hover:text-cream active:scale-[0.99]"
            >
              🚀 Մուտք գործել որպես հյուր (Demo — PIN: 1234)
            </button>
          </div>

          <div className="relative flex items-center justify-between gap-3 border-t border-white/10 bg-black/15 px-6 py-3.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[9.5px] font-medium text-cream/45 transition hover:text-gold-soft"
            >
              <ArrowLeft size={12} />
              Վերադառնալ ճաշացանկ
            </Link>
            <span className="inline-flex items-center gap-1 text-[8.5px] text-cream/25">
              <ShieldCheck size={11} className="text-gold-soft/60" />
              Պաշտպանված դեմո մուտք
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

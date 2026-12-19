import Link from "next/link";
import { ArrowLeft, Coffee } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-cream px-5 py-12 text-espresso">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-14%] h-[440px] w-[440px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.16),transparent_66%)] blur-2xl" />
        <div className="absolute bottom-[-16%] right-[-12%] h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(240,180,94,0.15),transparent_68%)] blur-2xl" />
        <div className="absolute bottom-[-10%] left-[-14%] h-[280px] w-[280px] rounded-full bg-[radial-gradient(circle,rgba(44,30,22,0.07),transparent_70%)] blur-2xl" />
        <div className="paper-texture absolute inset-0 opacity-70" />
      </div>

      <div className="relative z-10 flex w-full max-w-[430px] flex-col items-center">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-full border border-espresso/[0.07] bg-white/60 py-1.5 pl-1.5 pr-4 shadow-[0_10px_26px_-22px_rgba(44,30,22,0.7)] backdrop-blur-sm transition hover:border-gold/30 hover:bg-white/80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-gold-soft">
            <Coffee size={16} strokeWidth={1.8} />
          </span>
          <span className="text-left leading-none">
            <span className="block font-display text-[14px] font-semibold tracking-[0.01em] text-espresso">
              Aroma
            </span>
            <span className="mt-1 block text-[7.5px] font-semibold uppercase tracking-[0.18em] text-espresso/40">
              Coffee &amp; Bistro
            </span>
          </span>
        </Link>

        <div className="relative mt-7 w-full overflow-hidden rounded-[34px] border border-espresso/[0.06] bg-white/70 px-6 pb-8 pt-9 text-center shadow-[0_36px_80px_-40px_rgba(44,30,22,0.55)] ring-1 ring-white/60 backdrop-blur-sm">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-14 -top-16 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.16),transparent_68%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(240,180,94,0.12),transparent_70%)]"
          />

          <svg
            aria-hidden
            viewBox="0 0 140 140"
            className="relative mx-auto h-[104px] w-[104px]"
            fill="none"
          >
            <circle cx="70" cy="70" r="66" className="fill-cream-deep" />
            <circle
              cx="70"
              cy="70"
              r="66"
              className="stroke-[#D97706]/25"
              strokeWidth="1.5"
            />
            <circle
              cx="70"
              cy="70"
              r="57"
              className="stroke-[#D97706]/15"
              strokeWidth="1"
              strokeDasharray="2 5"
            />

            <path
              d="M55 46c-4-5 4-8 0-14M71 46c-4-5 4-8 0-14"
              className="stroke-[#D97706]"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.55"
            />

            <path
              d="M42 62h50v15a25 25 0 0 1-50 0V62Z"
              className="fill-espresso"
            />
            <path
              d="M52 68h30"
              className="stroke-[#D97706]/35"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M94 67h5a11 11 0 0 1 0 22h-9"
              className="stroke-[#D97706]"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M36 112h68"
              className="stroke-[#D97706]/45"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <circle cx="104" cy="42" r="3" className="fill-[#D97706]/60" />
          </svg>

          <p className="relative mt-1 text-[9px] font-bold uppercase tracking-[0.34em] text-gold">
            Սխալ հասցե
          </p>

          <p
            aria-hidden
            className="gold-text relative mt-1 font-display text-[84px] font-bold leading-[0.95] tracking-[-0.05em] sm:text-[92px]"
          >
            404
          </p>

          <h1 className="relative mt-3 font-display text-[24px] font-semibold leading-tight text-espresso">
            Այս էջը չի գտնվել
          </h1>
          <p className="relative mx-auto mt-3 max-w-[300px] text-[12.5px] leading-[1.75] text-espresso/55">
            Կարծես թե այս սեղանը դատարկ է կամ հղումը սխալ է։ Վերադարձեք մեր
            ճաշացանկ՝ թարմ սուրճ պատվիրելու համար։
          </p>

          <Link
            href="/"
            className="group relative mt-7 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-br from-gold-soft via-gold to-[#C96C05] px-6 py-3.5 text-[13px] font-bold text-espresso shadow-[0_18px_34px_-18px_rgba(217,119,6,0.95)] transition duration-200 hover:brightness-[1.04] active:scale-[0.985]"
          >
            <ArrowLeft
              size={16}
              strokeWidth={2.4}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            Վերադառնալ ճաշացանկ
          </Link>

          <p className="relative mt-5 text-[9px] font-medium uppercase tracking-[0.2em] text-espresso/30">
            Aroma Coffee &amp; Bistro · Երևան
          </p>
        </div>
      </div>
    </main>
  );
}

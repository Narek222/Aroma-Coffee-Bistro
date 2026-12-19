"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import {
  Check,
  Coffee,
  Copy,
  Download,
  Link2,
  Printer,
  QrCode,
  Sparkles,
} from "lucide-react";
import {
  MAX_TABLE_LABEL_LENGTH,
  buildTableUrl,
  sanitizeTableLabel,
} from "@/lib/table";
import { cn } from "@/lib/utils";

const QUICK_TABLES = ["1", "2", "3", "4", "5", "6", "VIP-1"];

const QR_FG = "#2c1e16";
const QR_BG = "#ffffff";

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, width, height, radius);
    return;
  }
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

interface BrandedQrCardProps {
  table: string;
  url: string;
  className?: string;
  qrSize?: number;
}

function BrandedQrCard({
  table,
  url,
  className,
  qrSize = 192,
}: BrandedQrCardProps) {
  return (
    <div
      className={cn(
        "qr-card relative w-full max-w-[330px] overflow-hidden rounded-[30px] bg-cream px-6 pb-6 pt-7 text-center text-espresso shadow-[0_30px_60px_-28px_rgba(20,12,8,0.65)] ring-1 ring-espresso/10",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-14 -top-16 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.18),transparent_68%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 -left-14 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(240,180,94,0.16),transparent_68%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-3 rounded-[24px] border border-espresso/[0.08]"
      />

      <div className="relative">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-espresso text-gold-soft shadow-[0_10px_20px_-12px_rgba(20,12,8,0.8)]">
          <Coffee size={20} strokeWidth={1.8} />
        </span>
        <p className="mt-3 font-display text-[21px] font-semibold leading-none tracking-[0.01em] text-espresso">
          Aroma Coffee &amp; Bistro
        </p>
        <p className="mt-1.5 text-[7.5px] font-bold uppercase tracking-[0.24em] text-gold">
          Երևան · Coffee &amp; Bistro
        </p>

        <div className="mx-auto mt-3.5 h-px w-24 bg-espresso/10" />

        <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.26em] text-espresso/35">
          Սեղան
        </p>
        <p className="mt-1 max-w-full truncate font-display text-[32px] font-semibold leading-none text-espresso">
          #{table}
        </p>

        <div
          className="mx-auto mt-4 flex h-48 w-48 max-h-48 max-w-48 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-[0_10px_26px_-18px_rgba(44,30,22,0.55)] ring-1 ring-espresso/[0.06]"
          style={{ width: qrSize, height: qrSize }}
        >
          <QRCodeSVG
            value={url}
            size={qrSize}
            level="H"
            marginSize={2}
            fgColor={QR_FG}
            bgColor={QR_BG}
            title={`Aroma Coffee & Bistro — Սեղան #${table}`}
            className="block h-48 w-48 max-h-48 max-w-48 shrink-0"
            style={{ width: qrSize, height: qrSize }}
          />
        </div>

        <p className="mt-4 text-[10.5px] font-semibold leading-snug text-espresso/70">
          Սկանավորեք՝ մենյուն բացելու համար
        </p>
        <p className="mt-1.5 truncate text-[8px] text-espresso/35" title={url}>
          {url}
        </p>
      </div>
    </div>
  );
}

export function QrGenerator() {
  const [tableInput, setTableInput] = useState("1");
  const [origin, setOrigin] = useState("");
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    setMounted(true);
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const table = sanitizeTableLabel(tableInput, "");
  const url = origin && table ? buildTableUrl(origin, table) : "";

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }

  async function handleCopy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Հղումը պատճենվեց");
    } catch {
      showToast("Հղումը չհաջողվեց պատճենել");
    }
  }

  async function handleDownload() {
    if (!qrCanvasRef.current || !url || !table || downloading) return;
    setDownloading(true);

    try {
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => undefined);
      }

      const WIDTH = 1080;
      const HEIGHT = 1400;
      const canvas = document.createElement("canvas");
      canvas.width = WIDTH;
      canvas.height = HEIGHT;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Warm cream background + soft gold accents.
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const glow = ctx.createRadialGradient(1000, 40, 20, 1000, 40, 520);
      glow.addColorStop(0, "rgba(217, 119, 6, 0.18)");
      glow.addColorStop(1, "rgba(217, 119, 6, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, WIDTH, 620);

      const glowBottom = ctx.createRadialGradient(60, 1360, 20, 60, 1360, 480);
      glowBottom.addColorStop(0, "rgba(240, 180, 94, 0.2)");
      glowBottom.addColorStop(1, "rgba(240, 180, 94, 0)");
      ctx.fillStyle = glowBottom;
      ctx.fillRect(0, 800, 620, 600);

      // Outer frame.
      ctx.strokeStyle = "#2c1e16";
      ctx.lineWidth = 6;
      roundRectPath(ctx, 38, 38, WIDTH - 76, HEIGHT - 76, 52);
      ctx.stroke();

      ctx.strokeStyle = "rgba(44, 30, 22, 0.12)";
      ctx.lineWidth = 2;
      roundRectPath(ctx, 58, 58, WIDTH - 116, HEIGHT - 116, 40);
      ctx.stroke();

      // Brand mark.
      ctx.fillStyle = "#2c1e16";
      ctx.beginPath();
      ctx.arc(WIDTH / 2, 148, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f0b45e";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.font = '600 56px "Noto Serif Armenian", Georgia, serif';
      ctx.fillText("A", WIDTH / 2, 168);

      // Brand name.
      ctx.fillStyle = "#2c1e16";
      ctx.font = '600 58px "Noto Serif Armenian", Georgia, serif';
      ctx.fillText("Aroma Coffee & Bistro", WIDTH / 2, 262);

      ctx.fillStyle = "#d97706";
      ctx.font = '700 21px "Noto Sans Armenian", "Segoe UI", sans-serif';
      ctx.fillText("ԵՐԵՎԱՆ  ·  COFFEE & BISTRO", WIDTH / 2, 302);

      // Divider.
      ctx.strokeStyle = "rgba(44, 30, 22, 0.14)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(WIDTH / 2 - 160, 332);
      ctx.lineTo(WIDTH / 2 + 160, 332);
      ctx.stroke();

      // Table label (auto-shrinks for longer names like VIP-1).
      let tableFontSize = 86;
      const tableText = `Սեղան #${table}`;
      do {
        ctx.font = `700 ${tableFontSize}px "Noto Serif Armenian", Georgia, serif`;
        if (ctx.measureText(tableText).width <= WIDTH - 200) break;
        tableFontSize -= 4;
      } while (tableFontSize > 44);
      ctx.fillStyle = "#2c1e16";
      ctx.fillText(tableText, WIDTH / 2, 428);

      // White QR panel.
      ctx.save();
      ctx.shadowColor = "rgba(44, 30, 22, 0.16)";
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 16;
      ctx.fillStyle = "#ffffff";
      roundRectPath(ctx, 160, 472, 760, 760, 44);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = "rgba(44, 30, 22, 0.08)";
      ctx.lineWidth = 2;
      roundRectPath(ctx, 160, 472, 760, 760, 44);
      ctx.stroke();

      // High-resolution QR code rendered off-screen by qrcode.react.
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qrCanvasRef.current, 190, 502, 700, 700);
      ctx.imageSmoothingEnabled = true;

      // Caption + destination.
      ctx.fillStyle = "#2c1e16";
      ctx.font = '600 38px "Noto Sans Armenian", "Segoe UI", sans-serif';
      ctx.fillText("Սկանավորեք՝ մենյուն բացելու համար", WIDTH / 2, 1302);

      ctx.fillStyle = "rgba(44, 30, 22, 0.42)";
      ctx.font = '400 22px "Noto Sans Armenian", "Segoe UI", sans-serif';
      const maxUrlWidth = WIDTH - 220;
      let displayUrl = url;
      if (ctx.measureText(displayUrl).width > maxUrlWidth) {
        while (
          displayUrl.length > 12 &&
          ctx.measureText(`${displayUrl}…`).width > maxUrlWidth
        ) {
          displayUrl = displayUrl.slice(0, -1);
        }
        displayUrl = `${displayUrl}…`;
      }
      ctx.fillText(displayUrl, WIDTH / 2, 1342);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((result) => resolve(result), "image/png"),
      );
      if (!blob) throw new Error("PNG export failed");

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const asciiName = table.replace(/[^0-9A-Za-z_-]/g, "") || "table";
      link.href = objectUrl;
      link.download = `aroma-table-${asciiName}-qr.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      showToast("QR կոդը ներբեռնվեց PNG ձևաչափով");
    } catch (error) {
      console.error("QR download failed:", error);
      showToast("QR կոդը չհաջողվեց ներբեռնել։ Փորձեք կրկին։");
    } finally {
      setDownloading(false);
    }
  }

  function handlePrint() {
    if (!url) return;
    window.print();
  }

  return (
    <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      {/* Left: controls */}
      <div className="rounded-2xl bg-white p-4 shadow-[0_5px_20px_rgba(44,30,22,0.045)] ring-1 ring-espresso/[0.06] lg:p-5">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/12 text-gold ring-1 ring-inset ring-gold/20">
            <QrCode size={17} strokeWidth={1.9} />
          </span>
          <div>
            <h2 className="font-display text-[20px] font-semibold leading-none text-espresso">
              Սեղանների QR կոդեր
            </h2>
            <p className="mt-1.5 text-[10px] text-espresso/40">
              Ստեղծեք բրենդավորված QR քարտեր և տեղադրեք սեղանների վրա։
            </p>
          </div>
        </div>

        <label
          htmlFor="qr-table-input"
          className="mt-5 block text-[9px] font-semibold uppercase tracking-[0.16em] text-espresso/40"
        >
          Սեղանի համարը
        </label>
        <div className="mt-2 flex items-center gap-2 rounded-2xl border border-espresso/[0.1] bg-cream/50 px-3.5 py-2.5 transition focus-within:border-gold/50 focus-within:bg-white focus-within:ring-4 focus-within:ring-gold/10">
          <span className="font-display text-[20px] font-semibold text-espresso/30">
            #
          </span>
          <input
            id="qr-table-input"
            type="text"
            value={tableInput}
            onChange={(event) =>
              setTableInput(event.target.value.slice(0, MAX_TABLE_LABEL_LENGTH + 2))
            }
            maxLength={MAX_TABLE_LABEL_LENGTH + 2}
            autoComplete="off"
            spellCheck={false}
            placeholder="Օր.՝ 1, 4, VIP-1"
            className="w-full min-w-0 bg-transparent text-[14px] font-semibold text-espresso outline-none placeholder:font-normal placeholder:text-espresso/30"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-espresso/30">
            Արագ ընտրություն
          </span>
          {QUICK_TABLES.map((quick) => {
            const active = table === quick;
            return (
              <button
                key={quick}
                type="button"
                onClick={() => setTableInput(quick)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[9.5px] font-semibold transition",
                  active
                    ? "border-espresso bg-espresso text-cream shadow-sm"
                    : "border-espresso/10 bg-cream/40 text-espresso/50 hover:border-espresso/25 hover:text-espresso",
                )}
              >
                {quick}
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-espresso/[0.07] bg-[#faf6ee] p-3.5">
          <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-espresso/40">
            <Link2 size={12} className="text-gold" />
            Ստեղծված հղումը
          </div>
          {url ? (
            <div className="mt-2 flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-white px-2.5 py-2 text-[10.5px] font-medium text-espresso/70 ring-1 ring-inset ring-espresso/[0.06]">
                {url}
              </code>
              <button
                type="button"
                onClick={() => void handleCopy()}
                aria-label="Պատճենել հղումը"
                title="Պատճենել հղումը"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-espresso/50 ring-1 ring-inset ring-espresso/[0.08] transition hover:text-espresso active:scale-95"
              >
                <Copy size={13} />
              </button>
            </div>
          ) : (
            <p className="mt-2 rounded-lg bg-white px-2.5 py-2 text-[10px] text-espresso/35 ring-1 ring-inset ring-espresso/[0.06]">
              Մուտքագրեք սեղանի համարը՝ հղումը ստեղծելու համար։
            </p>
          )}
          <p className="mt-2 text-[9px] leading-relaxed text-espresso/40">
            Հաճախորդը QR-ը սկանավորելուց հետո անմիջապես կբացի ճաշացանկը՝
            նշված սեղանով։
          </p>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={!url || downloading}
            className="flex items-center justify-center gap-2 rounded-2xl bg-espresso px-4 py-3 text-[11px] font-semibold text-cream shadow-[0_12px_24px_-14px_rgba(44,30,22,0.85)] transition hover:bg-espresso-soft active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download size={14} className="text-gold-soft" />
            {downloading ? "Ներբեռնվում է…" : "Ներբեռնել QR-ը (PNG)"}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            disabled={!url}
            className="flex items-center justify-center gap-2 rounded-2xl border border-espresso/12 bg-white px-4 py-3 text-[11px] font-semibold text-espresso transition hover:border-gold/40 hover:bg-cream/60 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Printer size={14} className="text-gold" />
            Տպել (Print)
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream/60 px-3 py-2.5 text-[9px] leading-relaxed text-espresso/40">
          <Sparkles size={12} className="mt-0.5 shrink-0 text-gold" />
          <span>
            Ներբեռնված PNG-ն բարձր թույլատրությամբ բրենդավորված քարտ է՝
            տպագրության և սոցիալական ցանցերում տարածելու համար։
          </span>
        </div>
      </div>

      {/* Right: live branded preview */}
      <aside className="flex flex-col items-center rounded-2xl border border-dashed border-espresso/15 bg-[#faf6ee] p-5 lg:sticky lg:top-6">
        <div className="flex w-full items-center justify-between gap-2">
          <p className="text-[8.5px] font-bold uppercase tracking-[0.2em] text-espresso/35">
            Նախադիտում
          </p>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[8px] font-semibold text-espresso/45 ring-1 ring-inset ring-espresso/[0.07]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Տպման պատրաստ
          </span>
        </div>

        <div className="mt-4 flex w-full justify-center">
          {url ? (
            <BrandedQrCard table={table} url={url} />
          ) : (
            <div className="flex aspect-[330/500] w-full max-w-[330px] flex-col items-center justify-center rounded-[30px] border border-dashed border-espresso/15 bg-cream/60 px-6 text-center">
              <QrCode size={34} className="text-espresso/20" strokeWidth={1.5} />
              <p className="mt-3 text-[11px] font-semibold text-espresso/50">
                QR կոդը կհայտնվի այստեղ
              </p>
              <p className="mt-1 text-[9.5px] leading-relaxed text-espresso/35">
                Մուտքագրեք սեղանի համարը՝ նախադիտումը տեսնելու համար։
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Off-screen high-resolution QR source for PNG export */}
      <div aria-hidden className="pointer-events-none fixed -left-[9999px] top-0 opacity-0">
        {url ? (
          <QRCodeCanvas
            ref={qrCanvasRef}
            value={url}
            size={1024}
            level="H"
            marginSize={4}
            fgColor={QR_FG}
            bgColor={QR_BG}
          />
        ) : null}
      </div>

      {/* Screen-reader / status toast */}
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4 transition-all duration-300",
          toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
        )}
      >
        {toast ? (
          <div className="flex animate-toast-in items-center gap-2 rounded-full bg-espresso px-4 py-2.5 text-[10px] font-medium text-cream shadow-[0_16px_36px_-16px_rgba(20,12,8,0.9)] ring-1 ring-white/10">
            <Check size={13} className="shrink-0 text-gold-soft" />
            {toast}
          </div>
        ) : null}
      </div>

      {/* Print-only portal: only the branded card is sent to the printer */}
      {mounted && url
        ? createPortal(
            <div className="qr-print-portal">
              <BrandedQrCard table={table} url={url} />
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}

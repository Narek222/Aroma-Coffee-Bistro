"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentType,
  type FormEvent,
} from "react";
import {
  CakeSlice,
  Check,
  CheckCircle2,
  Coffee,
  Croissant,
  CupSoda,
  ImagePlus,
  Loader2,
  Plus,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react";
import { useCafe } from "@/components/cafe-provider";
import { Sheet } from "@/components/ui/sheet";
import { formatAmd } from "@/lib/format";
import { compressImageFile } from "@/lib/image-upload";
import { TAG_LABELS } from "@/lib/labels";
import { CATEGORIES } from "@/lib/menu-data";
import {
  DISH_TAGS,
  type CategoryId,
  type DishTag,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface ImagePreset {
  label: string;
  url: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
}

const IMAGE_PRESETS: ImagePreset[] = [
  {
    label: "Սուրճ",
    icon: Coffee,
    url: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Աղանդեր",
    icon: CakeSlice,
    url: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Նախաճաշ",
    icon: Croissant,
    url: "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Սառը ըմպելիք",
    icon: CupSoda,
    url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80",
  },
];

const DEFAULT_IMAGE = IMAGE_PRESETS[0].url;

interface MenuItemFormProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function MenuItemForm({ open, onClose, onCreated }: MenuItemFormProps) {
  const { addMenuItem } = useCafe();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<CategoryId>("coffee");
  const [tags, setTags] = useState<DishTag[]>([]);
  const [image, setImage] = useState(DEFAULT_IMAGE);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setName("");
    setDescription("");
    setPrice("");
    setCategory("coffee");
    setTags([]);
    setImage(DEFAULT_IMAGE);
    setPreviewFailed(false);
    setUploading(false);
    setUploadError(null);
    setError(null);
    setSaving(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [open]);

  useEffect(() => {
    setPreviewFailed(false);
  }, [image]);

  const isUploadedImage = image.startsWith("data:");

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) {
      input.value = "";
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const dataUrl = await compressImageFile(file);
      setImage(dataUrl);
      setPreviewFailed(false);
    } catch (uploadFailure) {
      setUploadError(
        uploadFailure instanceof Error
          ? uploadFailure.message
          : "Նկարը չհաջողվեց վերբեռնել։ Փորձեք կրկին։",
      );
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  function toggleTag(tag: DishTag) {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (uploading) {
      setError("Սպասեք, մինչև նկարը սեղմվի, և նորից պահպանեք։");
      return;
    }

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Խնդրում ենք լրացնել ուտեստի անվանումը։");
      return;
    }

    const numericPrice = Number.parseInt(price, 10);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Խնդրում ենք նշել վավեր գին դրամով։");
      return;
    }

    setSaving(true);
    setError(null);

    const result = await addMenuItem({
      name: trimmedName,
      description: description.trim(),
      price: numericPrice,
      category,
      tags,
      image: image.trim() || DEFAULT_IMAGE,
    });

    if (!result.ok) {
      setError(result.error ?? "Ուտեստը չհաջողվեց ավելացնել։ Փորձեք կրկին։");
      setSaving(false);
      return;
    }

    setSaving(false);
    onCreated();
    onClose();
  }

  const numericPreview = Number.parseInt(price, 10);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      ariaLabel="Ավելացնել նոր ուտեստ"
      panelClassName="max-w-[580px]!"
    >
      <div className="flex items-start justify-between gap-3 border-b border-espresso/[0.07] px-4 py-4 sm:px-5">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-espresso text-gold-soft ring-1 ring-inset ring-espresso/10">
            <Plus size={17} strokeWidth={2.1} />
          </span>
          <div>
            <h2 className="font-display text-[19px] font-semibold leading-tight text-espresso">
              Ավելացնել նոր ուտեստ
            </h2>
            <p className="mt-1 text-[9.5px] leading-relaxed text-espresso/45">
              Նոր դիրքը միանգամից կհայտնվի հաճախորդի ճաշացանկում։
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Փակել ձևը"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-espresso/40 transition hover:bg-espresso/[0.06] hover:text-espresso"
        >
          <X size={16} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col"
        noValidate
      >
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_150px]">
            <div>
              <label
                htmlFor="menu-item-name"
                className="mb-1.5 block text-[10px] font-semibold text-espresso/70"
              >
                Անվանում <span className="text-gold">*</span>
              </label>
              <input
                id="menu-item-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Կարամելային Լատտե"
                autoFocus
                required
                className="h-10 w-full rounded-xl border border-espresso/[0.11] bg-white px-3 text-[11px] text-espresso outline-none transition placeholder:text-espresso/25 focus:border-gold/50 focus:ring-4 focus:ring-gold/10"
              />
            </div>

            <div>
              <label
                htmlFor="menu-item-price"
                className="mb-1.5 block text-[10px] font-semibold text-espresso/70"
              >
                Գին՝ դրամով <span className="text-gold">*</span>
              </label>
              <input
                id="menu-item-price"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="1600"
                required
                className="h-10 w-full rounded-xl border border-espresso/[0.11] bg-white px-3 text-[11px] text-espresso outline-none transition placeholder:text-espresso/25 focus:border-gold/50 focus:ring-4 focus:ring-gold/10"
              />
              {Number.isFinite(numericPreview) && numericPreview > 0 ? (
                <p className="mt-1 text-[8.5px] text-espresso/35">
                  {formatAmd(numericPreview)}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="menu-item-description"
              className="mb-1.5 block text-[10px] font-semibold text-espresso/70"
            >
              Նկարագրություն
            </label>
            <textarea
              id="menu-item-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Թարմ էսպրեսսո, տաք կաթ և կարամելի սոուս"
              rows={3}
              className="w-full resize-none rounded-xl border border-espresso/[0.11] bg-white px-3 py-2.5 text-[11px] leading-relaxed text-espresso outline-none transition placeholder:text-espresso/25 focus:border-gold/50 focus:ring-4 focus:ring-gold/10"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="menu-item-category"
                className="mb-1.5 block text-[10px] font-semibold text-espresso/70"
              >
                Կատեգորիա
              </label>
              <select
                id="menu-item-category"
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as CategoryId)
                }
                className="h-10 w-full rounded-xl border border-espresso/[0.11] bg-white px-3 text-[11px] text-espresso outline-none transition focus:border-gold/50 focus:ring-4 focus:ring-gold/10"
              >
                {CATEGORIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="mb-1.5 text-[10px] font-semibold text-espresso/70">
                Պիտակներ / Ֆիլտրեր
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DISH_TAGS.map((tag) => {
                  const selected = tags.includes(tag);
                  return (
                    <label
                      key={tag}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[9px] font-medium transition",
                        selected
                          ? "border-gold/60 bg-gold/10 text-espresso"
                          : "border-espresso/10 bg-white text-espresso/45 hover:border-espresso/20 hover:text-espresso/70",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleTag(tag)}
                        className="sr-only"
                      />
                      <span
                        className={cn(
                          "flex h-3.5 w-3.5 items-center justify-center rounded-full border transition",
                          selected
                            ? "border-gold bg-gold text-espresso"
                            : "border-espresso/20 bg-white",
                        )}
                      >
                        {selected ? <Check size={9} strokeWidth={3} /> : null}
                      </span>
                      {TAG_LABELS[tag]}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-espresso/[0.08] bg-cream/70 p-3">
            <div className="flex items-center gap-1.5">
              <ImagePlus size={13} className="text-gold" />
              <label
                htmlFor="menu-item-image"
                className="text-[10px] font-semibold text-espresso/70"
              >
                Նկարի հղում
              </label>
            </div>
            <input
              id="menu-item-image"
              type="url"
              value={isUploadedImage ? "" : image}
              onChange={(event) => setImage(event.target.value)}
              placeholder={
                isUploadedImage
                  ? "Օգտագործվում է վերբեռնված նկարը"
                  : "https://images.unsplash.com/..."
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-espresso/[0.11] bg-white px-3 text-[10.5px] text-espresso outline-none transition placeholder:text-espresso/25 focus:border-gold/50 focus:ring-4 focus:ring-gold/10"
            />

            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {IMAGE_PRESETS.map((preset) => {
                const Icon = preset.icon;
                const active = image === preset.url;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setImage(preset.url)}
                    className={cn(
                      "inline-flex items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-[8.5px] font-medium transition",
                      active
                        ? "border-gold bg-gold/15 text-espresso"
                        : "border-espresso/10 bg-white text-espresso/45 hover:border-gold/40 hover:text-espresso/70",
                    )}
                  >
                    <Icon size={12} strokeWidth={1.9} />
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5">
              <input
                ref={fileInputRef}
                id="menu-item-upload"
                type="file"
                accept="image/*"
                onChange={(event) => void handleFileChange(event)}
                disabled={uploading}
                className="peer sr-only"
              />
              <label
                htmlFor="menu-item-upload"
                data-cursor="hover"
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-2.5 text-center text-[10px] font-semibold transition peer-focus-visible:ring-4 peer-focus-visible:ring-gold/15",
                  uploading
                    ? "cursor-wait border-gold/40 bg-gold/[0.08] text-espresso/60"
                    : isUploadedImage
                      ? "cursor-pointer border-emerald-400/60 bg-emerald-50/70 text-emerald-800 hover:border-emerald-500/70"
                      : "cursor-pointer border-espresso/20 bg-white text-espresso/60 hover:border-gold/60 hover:bg-gold/[0.06] hover:text-espresso",
                )}
              >
                {uploading ? (
                  <>
                    <Loader2 size={13} className="animate-spin text-gold" />
                    Նկարը սեղմվում է…
                  </>
                ) : (
                  <>
                    {isUploadedImage ? (
                      <CheckCircle2 size={13} className="text-emerald-600" />
                    ) : (
                      <Upload size={13} className="text-gold" />
                    )}
                    Վերբեռնել նկար սարքից (Upload Photo)
                  </>
                )}
              </label>
              {isUploadedImage && !uploading ? (
                <p className="mt-1.5 flex items-center gap-1 text-[8.5px] leading-relaxed text-emerald-700">
                  <CheckCircle2 size={10} className="shrink-0" />
                  Նկարը վերբեռնված է և սեղմված՝ առավելագույնը 800px լայնությամբ
                  (JPEG 80%)։ Կարող եք ընտրել մեկ ուրիշը։
                </p>
              ) : null}
              {uploadError ? (
                <p
                  role="alert"
                  className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[9px] leading-relaxed text-rose-700 ring-1 ring-inset ring-rose-200/70"
                >
                  <TriangleAlert size={12} className="mt-0.5 shrink-0" />
                  <span>{uploadError}</span>
                </p>
              ) : null}
            </div>

            <div className="relative mt-2 aspect-[16/7] overflow-hidden rounded-xl bg-cream-deep ring-1 ring-espresso/[0.08]">
              {image.trim() && !previewFailed ? (
                // Arbitrary admin-provided URLs are supported, so use a plain img here.
                <img
                  key={image}
                  src={image}
                  alt="Նկարի նախադիտում"
                  className="h-full w-full object-cover"
                  onError={() => setPreviewFailed(true)}
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-1 px-4 text-center">
                  <ImagePlus size={20} className="text-espresso/25" />
                  <p className="text-[9px] leading-relaxed text-espresso/35">
                    {previewFailed
                      ? "Չհաջողվեց բեռնել նկարը։ Ստուգեք հղումը։"
                      : "Ընտրեք նախապատրաստված նկարներից մեկը կամ տեղադրեք հղում։"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-300/70 bg-rose-50 px-3 py-2.5 text-[9.5px] leading-relaxed text-rose-800"
            >
              <TriangleAlert size={13} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-espresso/[0.07] bg-cream/80 px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl px-3.5 py-2.5 text-[10px] font-semibold text-espresso/50 transition hover:bg-espresso/[0.05] hover:text-espresso disabled:opacity-50"
          >
            Չեղարկել
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-espresso px-4 py-2.5 text-[10px] font-semibold text-cream shadow-sm transition hover:bg-espresso-soft active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus size={13} />
            {saving
              ? "Պահպանվում է…"
              : uploading
                ? "Նկարը սեղմվում է…"
                : "Ավելացնել ուտեստը"}
          </button>
        </div>
      </form>
    </Sheet>
  );
}

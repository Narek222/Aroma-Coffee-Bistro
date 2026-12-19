export const MAX_UPLOAD_IMAGE_WIDTH = 800;
export const UPLOAD_JPEG_QUALITY = 0.8;
export const MAX_UPLOAD_SOURCE_BYTES = 20 * 1024 * 1024;

function loadImageFromObjectUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image-decode-failed"));
    img.src = url;
  });
}

/**
 * Reads an image file chosen from the device, resizes it to at most 800px wide
 * on an HTML5 canvas and encodes it as a JPEG Data URL (quality 0.8) that can
 * be stored directly in Supabase `menu_items.image_url`.
 */
export async function compressImageFile(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Ընտրեք նկարի ֆայլ (JPG, PNG, WEBP և այլն)։");
  }
  if (file.size > MAX_UPLOAD_SOURCE_BYTES) {
    throw new Error("Նկարը չափազանց մեծ է։ Ընտրեք մինչև 20 ՄԲ ֆայլ։");
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageFromObjectUrl(objectUrl);
    const sourceWidth = img.naturalWidth || img.width;
    const sourceHeight = img.naturalHeight || img.height;

    if (!sourceWidth || !sourceHeight) {
      throw new Error("Նկարի չափերը չհաջողվեց որոշել։");
    }

    const scale = Math.min(1, MAX_UPLOAD_IMAGE_WIDTH / sourceWidth);
    const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
    const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Բրաուզերը չի աջակցում նկարի սեղմումը։");
    }

    // JPEG has no alpha channel — flatten transparent PNG/WebP onto white.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, targetWidth, targetHeight);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(img, 0, 0, targetWidth, targetHeight);

    const dataUrl = canvas.toDataURL("image/jpeg", UPLOAD_JPEG_QUALITY);
    if (!dataUrl.startsWith("data:image/jpeg")) {
      throw new Error("Նկարը չհաջողվեց ձևափոխել JPEG ֆորմատի։");
    }

    return dataUrl;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message &&
      error.message !== "image-decode-failed"
    ) {
      throw error;
    }
    throw new Error(
      "Նկարը չհաջողվեց կարդալ։ Փորձեք JPG, PNG կամ WEBP ֆորմատով նկար։",
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

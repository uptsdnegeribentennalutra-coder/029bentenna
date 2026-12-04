export const MAX_LOGO_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_LOGO_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
];

export function validateLogoFileMeta(file: { type: string; size: number; name: string }): string | null {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = /\.(png|jpe?g|webp|svg)$/.test(lowerName);
  const hasAllowedType = ALLOWED_LOGO_MIME_TYPES.includes(file.type.toLowerCase());

  if (!hasAllowedType && !hasAllowedExt) {
    return 'Format berkas tidak didukung. Gunakan PNG, JPG, WebP, atau SVG.';
  }
  if (file.size <= 0) {
    return 'Berkas gambar kosong atau rusak.';
  }
  if (file.size > MAX_LOGO_FILE_BYTES) {
    return 'Ukuran gambar melebihi batas maksimal 5 MB.';
  }
  return null;
}

export function computeScaledDimensions(
  srcWidth: number,
  srcHeight: number,
  maxSize = 240
): { width: number; height: number } {
  if (srcWidth <= 0 || srcHeight <= 0) {
    return { width: maxSize, height: maxSize };
  }
  if (srcWidth <= maxSize && srcHeight <= maxSize) {
    return { width: Math.round(srcWidth), height: Math.round(srcHeight) };
  }
  const ratio = Math.min(maxSize / srcWidth, maxSize / srcHeight);
  return {
    width: Math.max(1, Math.round(srcWidth * ratio)),
    height: Math.max(1, Math.round(srcHeight * ratio)),
  };
}

export async function processLogoFileToDataUrl(file: File): Promise<string> {
  const validationError = validateLogoFileMeta(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal memuat gambar logo. Pastikan berkas gambar valid.'));
      el.src = objectUrl;
    });

    const { width, height } = computeScaledDimensions(
      img.naturalWidth || img.width || 200,
      img.naturalHeight || img.height || 200,
      240
    );

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung pemrosesan gambar kanvas.');
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

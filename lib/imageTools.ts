// Client-side thumbnail preparation for the admin upload form.
// Runs in the browser (canvas), so the server needs no image libraries.

/** Longest edge we keep. Sharp on large screens, light enough for phones. */
export const MAX_EDGE = 1920;
/** Files above this are re-encoded even when already small enough in pixels. */
const MAX_BYTES = 1.2 * 1024 * 1024;
const JPEG_QUALITY = 0.88;

export interface PreparedImage {
  file: File;
  width: number;
  height: number;
  originalBytes: number;
  finalBytes: number;
  resized: boolean;
}

export interface ImageAdvice {
  orientation: 'landscape' | 'portrait' | 'square';
  /** Problems that will visibly hurt quality. */
  warnings: string[];
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read this image.')); };
    img.src = url;
  });
}

/**
 * Downscales very large images to MAX_EDGE and re-encodes heavy files as
 * high-quality JPEG. Small, light images and GIFs are uploaded untouched.
 */
export async function prepareThumbnail(file: File): Promise<PreparedImage> {
  const img = await loadImage(file);
  const w = img.naturalWidth, h = img.naturalHeight;
  const base = { width: w, height: h, originalBytes: file.size, finalBytes: file.size, resized: false, file };

  const tooBig   = Math.max(w, h) > MAX_EDGE;
  const tooHeavy = file.size > MAX_BYTES;
  if (file.type === 'image/gif' || (!tooBig && !tooHeavy)) return base;

  const scale = Math.min(1, MAX_EDGE / Math.max(w, h));
  const tw = Math.round(w * scale), th = Math.round(h * scale);

  const canvas = document.createElement('canvas');
  canvas.width = tw; canvas.height = th;
  const ctx = canvas.getContext('2d');
  if (!ctx) return base;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#000';               // JPEG has no transparency
  ctx.fillRect(0, 0, tw, th);
  ctx.drawImage(img, 0, 0, tw, th);

  const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', JPEG_QUALITY));
  // Keep the original if re-encoding didn't actually help.
  if (!blob || (blob.size >= file.size && !tooBig)) return base;

  const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
  const out = new File([blob], name, { type: 'image/jpeg' });
  return { file: out, width: tw, height: th, originalBytes: file.size, finalBytes: out.size, resized: true };
}

export function adviseImage(width: number, height: number): ImageAdvice {
  const ratio = width / height;
  const orientation = ratio > 1.15 ? 'landscape' : ratio < 0.87 ? 'portrait' : 'square';
  const warnings: string[] = [];

  if (orientation === 'landscape' && width < 1280)
    warnings.push(`Only ${width}px wide — it may look soft in the large homepage banner. 1920×1080 is ideal.`);
  if (orientation !== 'landscape' && height < 900)
    warnings.push(`Only ${height}px tall — posters look best at least 1000px tall (e.g. 1000×1500).`);
  if (width < 640 && height < 640)
    warnings.push('This image is very small and will look blurry on most screens.');

  return { orientation, warnings };
}

export const formatBytes = (n: number) =>
  n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

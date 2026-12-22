export interface OptimizedImageResult {
  file: File;
  originalBytes: number;
  optimizedBytes: number;
  width: number;
  height: number;
}

const ALLOWED_INPUT_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function sanitizeFileStem(name: string): string {
  const withoutExt = name.replace(/\.[^/.]+$/, '');
  const cleaned = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || 'image';
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode the selected image file.'));
    };
    img.src = url;
  });
}

/**
 * Resizes and compresses an uploaded image client-side into WebP (falling back to JPEG)
 * for faster public website loading and lower Storage bandwidth.
 */
export async function optimizeImageForUpload(
  file: File,
  maxDimension = 1600,
  quality = 0.84
): Promise<OptimizedImageResult> {
  if (!ALLOWED_INPUT_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Please choose a JPEG, PNG, WebP, or AVIF image.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image exceeds the 10 MB maximum upload limit.');
  }

  const img = await loadImageElement(file);
  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image optimization.');
  }
  ctx.drawImage(img, 0, 0, width, height);

  const outputType = 'image/webp';
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, outputType, quality)
  );

  if (!blob || blob.size === 0) {
    // Fallback to JPEG if WebP encoding isn't supported in the current browser.
    const jpegBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality)
    );
    if (!jpegBlob) {
      throw new Error('Failed to optimize the selected image.');
    }
    const jpegFile = new File([jpegBlob], `${sanitizeFileStem(file.name)}.jpg`, {
      type: 'image/jpeg',
    });
    return {
      file: jpegFile,
      originalBytes: file.size,
      optimizedBytes: jpegFile.size,
      width,
      height,
    };
  }

  // Keep original if the optimized output is somehow larger and already within limits.
  if (scale === 1 && blob.size > file.size) {
    const normalizedType = file.type.toLowerCase() === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase();
    const ext = normalizedType.split('/')[1] || 'jpg';
    return {
      file: new File([file], `${sanitizeFileStem(file.name)}.${ext}`, {
        type: normalizedType,
      }),
      originalBytes: file.size,
      optimizedBytes: file.size,
      width,
      height,
    };
  }

  const optimizedFile = new File([blob], `${sanitizeFileStem(file.name)}.webp`, {
    type: outputType,
  });

  return {
    file: optimizedFile,
    originalBytes: file.size,
    optimizedBytes: optimizedFile.size,
    width,
    height,
  };
}

import {
  requireSupabaseClient,
  SUPABASE_STORAGE_BUCKET,
} from '../lib/supabase';
import { optimizeImageForUpload } from '../utils/imageOptimizer';

export type StorageFolder =
  | { kind: 'project'; projectId: string }
  | { kind: 'founder' }
  | { kind: 'certificate'; certId: string }
  | { kind: 'asset'; slot: string };

export interface UploadedImageResult {
  url: string;
  path: string;
  originalBytes: number;
  optimizedBytes: number;
  width: number;
  height: number;
}

function safeSegment(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64) || 'item';
}

function buildStoragePath(folder: StorageFolder, filename: string): string {
  const stamp = Date.now();
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 80) || 'image.webp';
  switch (folder.kind) {
    case 'project':
      return `projects/${safeSegment(folder.projectId)}/${stamp}_${safeName}`;
    case 'founder':
      return `founder/portrait/${stamp}_${safeName}`;
    case 'certificate':
      return `certificates/${safeSegment(folder.certId)}/${stamp}_${safeName}`;
    case 'asset':
      return `assets/${safeSegment(folder.slot)}/${stamp}_${safeName}`;
  }
}

export function formatStorageError(error: unknown): string {
  const rawMessage =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message?: unknown }).message ?? '')
      : '';
  const statusCode =
    typeof error === 'object' && error !== null && 'statusCode' in error
      ? String((error as { statusCode?: unknown }).statusCode ?? '')
      : '';

  const lower = rawMessage.toLowerCase();
  if (lower.includes('bucket not found') || statusCode === '404') {
    return `Supabase Storage bucket "${SUPABASE_STORAGE_BUCKET}" was not found. Execute supabase/schema.sql in Supabase SQL Editor to create the bucket and its policies.`;
  }
  if (
    lower.includes('row-level security') ||
    lower.includes('not authorized') ||
    lower.includes('unauthorized') ||
    statusCode === '403'
  ) {
    return `Supabase Storage denied this upload. Verify the Storage RLS policies from supabase/schema.sql are applied and your signed-in account is a verified administrator.`;
  }
  if (lower.includes('payload too large') || lower.includes('file size')) {
    return 'Image exceeds the 10 MB Storage bucket limit. Please choose a smaller image.';
  }
  if (rawMessage) {
    return rawMessage;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Image upload failed. Check Supabase Storage configuration and try again.';
}

/**
 * Optimizes an image client-side and uploads it to Supabase Storage (`tawarli-media`).
 * Returns the public HTTPS URL and Storage object path for later replacement/deletion.
 */
export async function uploadOptimizedImage(
  file: File,
  folder: StorageFolder,
  options?: {
    maxDimension?: number;
    quality?: number;
    onProgress?: (percent: number) => void;
  }
): Promise<UploadedImageResult> {
  const client = requireSupabaseClient();

  options?.onProgress?.(10);
  const optimized = await optimizeImageForUpload(
    file,
    options?.maxDimension ?? 1600,
    options?.quality ?? 0.84
  );

  options?.onProgress?.(35);
  const storagePath = buildStoragePath(folder, optimized.file.name);

  const { error: uploadError } = await client.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .upload(storagePath, optimized.file, {
      contentType: optimized.file.type,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(formatStorageError(uploadError));
  }

  options?.onProgress?.(90);
  const { data: publicUrlData } = client.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .getPublicUrl(storagePath);

  if (!publicUrlData?.publicUrl) {
    throw new Error('Image uploaded, but Supabase did not return a public URL.');
  }

  options?.onProgress?.(100);

  return {
    url: publicUrlData.publicUrl,
    path: storagePath,
    originalBytes: optimized.originalBytes,
    optimizedBytes: optimized.optimizedBytes,
    width: optimized.width,
    height: optimized.height,
  };
}

/**
 * Safely deletes an uploaded image from Supabase Storage by its object path.
 * Ignores missing-object errors so deleting database references never stalls.
 */
export async function deleteStoredImage(storagePath?: string | null): Promise<void> {
  if (!storagePath || !storagePath.trim()) return;
  const client = requireSupabaseClient();

  const { error } = await client.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .remove([storagePath.trim()]);

  if (error) {
    const lower = (error.message || '').toLowerCase();
    if (lower.includes('not found')) return;
    throw new Error(formatStorageError(error));
  }
}

import { type ChangeEvent, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  deleteStoredImage,
  type StorageFolder,
  uploadOptimizedImage,
} from '../../services/storageService';
import type { CmsStatus, LocaleText } from '../../types/cms';
import { formatBytes } from '../../utils/imageOptimizer';

export const ADMIN_INPUT_CLASS =
  'w-full min-h-[42px] px-3.5 py-2 rounded-lg bg-[#030712]/85 border border-white/[0.14] text-sm text-white placeholder:text-[#A8B5C7]/45 transition-colors focus:outline-none focus:border-[#00D5FF]/70 focus:ring-2 focus:ring-[#00D5FF]/25';

export const ADMIN_TEXTAREA_CLASS = `${ADMIN_INPUT_CLASS} min-h-[90px] resize-y leading-relaxed`;

export interface AdminToast {
  id: number;
  kind: 'success' | 'error';
  message: string;
}

export function StatusBadge({ status }: { status: CmsStatus }) {
  const isPublished = status === 'published';
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.04em] px-2.5 py-1 rounded-full border ${
        isPublished
          ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-300'
          : 'bg-amber-500/12 border-amber-400/35 text-amber-300'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isPublished ? 'bg-emerald-400' : 'bg-amber-400'
        }`}
        aria-hidden="true"
      />
      {isPublished ? 'Published' : 'Draft'}
    </span>
  );
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: AdminToast[];
  onDismiss: (id: number) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div
      className="fixed bottom-5 end-5 z-[70] flex flex-col gap-2.5 w-[min(92vw,380px)]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-xl shadow-2xl text-sm ${
            toast.kind === 'success'
              ? 'bg-[#06182c]/95 border-emerald-400/45 text-emerald-100'
              : 'bg-[#220a10]/95 border-red-400/45 text-red-100'
          }`}
        >
          {toast.kind === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          )}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm Delete',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-[#030712]/80 backdrop-blur-sm"
        onClick={busy ? undefined : onCancel}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-xl bg-[#061225] border border-red-400/35 p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-500/15 border border-red-400/35 flex items-center justify-center text-red-300 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-white">{title}</h3>
            <p className="mt-1.5 text-sm text-[#A8B5C7] leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="tawarli-btn-secondary min-h-[40px] px-4 py-2 text-xs font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function LocaleInputGroup({
  label,
  value,
  onChange,
  multiline = false,
  placeholder,
}: {
  label: string;
  value: LocaleText;
  onChange: (next: LocaleText) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  const FieldTag = multiline ? 'textarea' : 'input';
  const fieldClass = multiline ? ADMIN_TEXTAREA_CLASS : ADMIN_INPUT_CLASS;
  return (
    <div className="space-y-2.5">
      <p className="text-xs font-semibold tracking-[0.04em] text-[#00D5FF] uppercase">
        {label}
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-[#A8B5C7] mb-1">
            English (EN)
          </label>
          <FieldTag
            value={value.en}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            placeholder={placeholder}
            className={fieldClass}
            dir="ltr"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-[#A8B5C7] mb-1">
            Français (FR)
          </label>
          <FieldTag
            value={value.fr}
            onChange={(e) => onChange({ ...value, fr: e.target.value })}
            placeholder={placeholder}
            className={fieldClass}
            dir="ltr"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-[#A8B5C7] mb-1">
            العربية (AR)
          </label>
          <FieldTag
            value={value.ar}
            onChange={(e) => onChange({ ...value, ar: e.target.value })}
            placeholder={placeholder}
            className={`${fieldClass} font-arabic`}
            dir="rtl"
          />
        </div>
      </div>
    </div>
  );
}

export function TagListEditor({
  label,
  values,
  onChange,
  placeholder = 'Add item and press Enter',
  dir = 'ltr',
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  dir?: 'ltr' | 'rtl';
}) {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!values.includes(clean)) {
      onChange([...values, clean]);
    }
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#A8B5C7]">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          dir={dir}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className={ADMIN_INPUT_CLASS}
        />
        <button
          type="button"
          onClick={addItem}
          className="tawarli-btn-secondary min-h-[42px] px-3.5 shrink-0"
          aria-label={`Add to ${label}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#087BFF]/14 border border-[#00D5FF]/25 text-xs text-white"
            >
              <span dir={dir}>{item}</span>
              <button
                type="button"
                onClick={() => onChange(values.filter((_, i) => i !== idx))}
                aria-label={`Remove ${item}`}
                className="text-[#A8B5C7] hover:text-red-300 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function ImageUploadField({
  label,
  hint,
  imageUrl,
  storagePath,
  folder,
  maxDimension = 1600,
  onUploaded,
  onRemoved,
  onError,
}: {
  label: string;
  hint?: string;
  imageUrl: string;
  storagePath?: string;
  folder: StorageFolder;
  maxDimension?: number;
  onUploaded: (result: { url: string; path: string; summary: string }) => void;
  onRemoved: () => void;
  onError: (message: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  const handleSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setLastSummary(null);
    try {
      const previousPath = storagePath;
      const result = await uploadOptimizedImage(file, folder, {
        maxDimension,
        onProgress: setProgress,
      });
      if (previousPath) {
        void deleteStoredImage(previousPath).catch(() => {});
      }
      const summary = `${result.width}×${result.height}px · ${formatBytes(
        result.originalBytes
      )} → ${formatBytes(result.optimizedBytes)}`;
      setLastSummary(summary);
      onUploaded({ url: result.url, path: result.path, summary });
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDelete = async () => {
    setRemoving(true);
    try {
      if (storagePath) {
        await deleteStoredImage(storagePath);
      }
      setLastSummary(null);
      onRemoved();
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not delete image.');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold tracking-[0.04em] text-[#00D5FF] uppercase">
          {label}
        </label>
        {lastSummary && (
          <span className="text-[11px] text-emerald-300">{lastSummary}</span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleSelect}
        className="sr-only"
      />

      <div className="rounded-xl border border-white/[0.12] bg-[#030712]/65 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-full sm:w-40 aspect-[16/10] rounded-lg overflow-hidden bg-[#061225] border border-white/[0.1] shrink-0 flex items-center justify-center">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-xs text-[#A8B5C7]/60">No image</span>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2.5">
          {hint && <p className="text-xs text-[#A8B5C7] leading-relaxed">{hint}</p>}

          {uploading && (
            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-white/[0.1] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#087BFF] to-[#00D5FF] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-[11px] text-[#00D5FF]">
                Optimizing & uploading to Supabase Storage ({progress}%)...
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading || removing}
              onClick={() => inputRef.current?.click()}
              className="tawarli-btn-primary min-h-[38px] px-4 py-1.5 text-xs"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{imageUrl ? 'Replace Image' : 'Upload Image'}</span>
            </button>

            {imageUrl && (
              <button
                type="button"
                disabled={uploading || removing}
                onClick={() => void handleDelete()}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-red-500/12 border border-red-400/30 hover:border-red-400/70 text-xs font-medium text-red-200 transition-colors cursor-pointer disabled:opacity-60"
              >
                {removing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Delete</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

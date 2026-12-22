import { useState } from 'react';
import { Check, Edit3, Eye, EyeOff, Loader2, Trash2, X } from 'lucide-react';
import {
  deleteServiceRecord,
  saveServiceRecord,
  setServiceStatus,
} from '../../services/cmsService';
import type { CmsServiceRecord, CmsStatus } from '../../types/cms';
import {
  ADMIN_INPUT_CLASS,
  ConfirmDialog,
  LocaleInputGroup,
  StatusBadge,
  TagListEditor,
} from './AdminShared';

interface ServicesManagerProps {
  services: CmsServiceRecord[];
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error', message: string) => void;
}

export function ServicesManager({ services, onRefresh, onToast }: ServicesManagerProps) {
  const [editing, setEditing] = useState<CmsServiceRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CmsServiceRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (status: CmsStatus) => {
    if (!editing) return;
    setSaving(true);
    try {
      await saveServiceRecord({ ...editing, status });
      await onRefresh();
      onToast(
        'success',
        status === 'published'
          ? `Service "${editing.locales.en.title}" published.`
          : `Service "${editing.locales.en.title}" saved as draft.`
      );
      setEditing(null);
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (service: CmsServiceRecord) => {
    const nextStatus: CmsStatus = service.status === 'published' ? 'draft' : 'published';
    try {
      await setServiceStatus(service.id, nextStatus);
      await onRefresh();
      onToast(
        'success',
        nextStatus === 'published'
          ? `"${service.locales.en.title}" is now published.`
          : `"${service.locales.en.title}" was unpublished (draft).`
      );
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Status update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteServiceRecord(deleteTarget.id);
      await onRefresh();
      onToast('success', 'Service removed.');
      setDeleteTarget(null);
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Failed to remove service.');
    } finally {
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Edit Service · {editing.index}
            </h2>
            <p className="text-xs text-[#A8B5C7] mt-1">ID: {editing.id}</p>
          </div>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="tawarli-btn-secondary min-h-[40px] px-4 py-2 text-xs font-medium"
          >
            <X className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>

        <div className="tawarli-glass rounded-xl p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Index</label>
              <input
                type="text"
                value={editing.index}
                onChange={(e) => setEditing({ ...editing, index: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Sort Order</label>
              <input
                type="number"
                value={editing.order}
                onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) || 0 })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <LocaleInputGroup
            label="Service Title"
            value={{
              en: editing.locales.en.title,
              fr: editing.locales.fr.title,
              ar: editing.locales.ar.title,
            }}
            onChange={(next) =>
              setEditing({
                ...editing,
                locales: {
                  en: { ...editing.locales.en, title: next.en },
                  fr: { ...editing.locales.fr, title: next.fr },
                  ar: { ...editing.locales.ar, title: next.ar },
                },
              })
            }
          />

          <LocaleInputGroup
            label="Card Description"
            multiline
            value={{
              en: editing.locales.en.description,
              fr: editing.locales.fr.description,
              ar: editing.locales.ar.description,
            }}
            onChange={(next) =>
              setEditing({
                ...editing,
                locales: {
                  en: { ...editing.locales.en, description: next.en },
                  fr: { ...editing.locales.fr, description: next.fr },
                  ar: { ...editing.locales.ar, description: next.ar },
                },
              })
            }
          />

          <LocaleInputGroup
            label="Detailed Overview (Service Modal)"
            multiline
            value={{
              en: editing.locales.en.detailsOverview,
              fr: editing.locales.fr.detailsOverview,
              ar: editing.locales.ar.detailsOverview,
            }}
            onChange={(next) =>
              setEditing({
                ...editing,
                locales: {
                  en: { ...editing.locales.en, detailsOverview: next.en },
                  fr: { ...editing.locales.fr, detailsOverview: next.fr },
                  ar: { ...editing.locales.ar, detailsOverview: next.ar },
                },
              })
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-4 border-t border-white/[0.08]">
            <TagListEditor
              label="Deliverables (EN)"
              values={editing.locales.en.deliverables}
              onChange={(deliverables) =>
                setEditing({
                  ...editing,
                  locales: { ...editing.locales, en: { ...editing.locales.en, deliverables } },
                })
              }
            />
            <TagListEditor
              label="Deliverables (FR)"
              values={editing.locales.fr.deliverables}
              onChange={(deliverables) =>
                setEditing({
                  ...editing,
                  locales: { ...editing.locales, fr: { ...editing.locales.fr, deliverables } },
                })
              }
            />
            <TagListEditor
              label="Deliverables (AR)"
              dir="rtl"
              values={editing.locales.ar.deliverables}
              onChange={(deliverables) =>
                setEditing({
                  ...editing,
                  locales: { ...editing.locales, ar: { ...editing.locales.ar, deliverables } },
                })
              }
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <TagListEditor
              label="Technologies / Focus Areas (EN)"
              values={editing.locales.en.technologies}
              onChange={(technologies) =>
                setEditing({
                  ...editing,
                  locales: { ...editing.locales, en: { ...editing.locales.en, technologies } },
                })
              }
            />
            <TagListEditor
              label="Technologies (FR)"
              values={editing.locales.fr.technologies}
              onChange={(technologies) =>
                setEditing({
                  ...editing,
                  locales: { ...editing.locales, fr: { ...editing.locales.fr, technologies } },
                })
              }
            />
            <TagListEditor
              label="Technologies (AR)"
              dir="rtl"
              values={editing.locales.ar.technologies}
              onChange={(technologies) =>
                setEditing({
                  ...editing,
                  locales: { ...editing.locales, ar: { ...editing.locales.ar, technologies } },
                })
              }
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <TagListEditor
              label="Ideal For (EN)"
              values={editing.locales.en.idealFor}
              onChange={(idealFor) =>
                setEditing({
                  ...editing,
                  locales: { ...editing.locales, en: { ...editing.locales.en, idealFor } },
                })
              }
            />
            <TagListEditor
              label="Ideal For (FR)"
              values={editing.locales.fr.idealFor}
              onChange={(idealFor) =>
                setEditing({
                  ...editing,
                  locales: { ...editing.locales, fr: { ...editing.locales.fr, idealFor } },
                })
              }
            />
            <TagListEditor
              label="Ideal For (AR)"
              dir="rtl"
              values={editing.locales.ar.idealFor}
              onChange={(idealFor) =>
                setEditing({
                  ...editing,
                  locales: { ...editing.locales, ar: { ...editing.locales.ar, idealFor } },
                })
              }
            />
          </div>

          <div className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <StatusBadge status={editing.status} />
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('draft')}
                className="tawarli-btn-secondary min-h-[42px] px-5 py-2 text-xs font-semibold"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('published')}
                className="tawarli-btn-primary min-h-[42px] px-5 py-2 text-xs font-semibold"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>Publish Changes</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">Agency Services (7)</h2>
        <p className="text-sm text-[#A8B5C7] mt-1">
          Edit titles, descriptions, deliverables, focus areas, and modal copy in English, French, and Arabic.
        </p>
      </div>

      {services.length === 0 ? (
        <div className="tawarli-glass rounded-xl p-10 text-center text-sm text-[#A8B5C7]">
          No services stored in Supabase yet. Use <strong>Import Website Defaults</strong> on the Overview tab to load all 7 TAWARLI services.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((service) => (
            <article
              key={service.id}
              className="tawarli-glass rounded-xl p-5 flex flex-col justify-between gap-4 border border-white/[0.1] hover:border-[#00D5FF]/35 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="font-mono text-xs text-[#00D5FF]">{service.index}</span>
                  <StatusBadge status={service.status} />
                </div>
                <h3 className="font-display text-lg font-bold text-white">
                  {service.locales.en.title}
                </h3>
                <p dir="rtl" className="font-arabic text-sm text-[#00D5FF]/85 mt-0.5 text-start">
                  {service.locales.ar.title}
                </p>
                <p className="text-xs text-[#A8B5C7] mt-2 line-clamp-2 leading-relaxed">
                  {service.locales.en.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setEditing(service)}
                  className="tawarli-btn-secondary min-h-[34px] px-3.5 py-1 text-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleTogglePublish(service)}
                  className="tawarli-btn-secondary min-h-[34px] px-3 py-1 text-xs"
                >
                  {service.status === 'published' ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Unpublish</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Publish</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(service)}
                  className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-lg bg-red-500/10 border border-red-400/25 hover:border-red-400/65 text-xs text-red-200 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Service?"
        message={`Remove "${deleteTarget?.locales.en.title}" from Supabase?`}
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

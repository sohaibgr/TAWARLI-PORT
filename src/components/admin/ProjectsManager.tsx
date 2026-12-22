import { type ChangeEvent, useRef, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  deleteProjectRecord,
  makeSafeSlug,
  saveProjectRecord,
  setProjectStatus,
} from '../../services/cmsService';
import {
  deleteStoredImage,
  uploadOptimizedImage,
} from '../../services/storageService';
import type { CmsProjectRecord, CmsStatus, ProjectGalleryItem } from '../../types/cms';
import type { ProjectCategory, ServiceId } from '../../types/site';
import {
  ADMIN_INPUT_CLASS,
  ConfirmDialog,
  ImageUploadField,
  LocaleInputGroup,
  StatusBadge,
  TagListEditor,
} from './AdminShared';

interface ProjectsManagerProps {
  projects: CmsProjectRecord[];
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error', message: string) => void;
}

const CATEGORY_OPTIONS: { value: Exclude<ProjectCategory, 'all'>; label: string; fr: string; ar: string }[] = [
  { value: 'websites', label: 'Websites', fr: 'Sites Web', ar: 'المواقع الإلكترونية' },
  { value: 'marketing', label: 'Marketing', fr: 'Marketing', ar: 'التسويق' },
  { value: 'design', label: 'Design', fr: 'Design', ar: 'التصميم' },
  { value: 'ecommerce', label: 'E-Commerce', fr: 'E-Commerce', ar: 'التجارة الإلكترونية' },
  { value: 'applications', label: 'Applications', fr: 'Applications', ar: 'التطبيقات' },
];

const SERVICE_OPTIONS: { value: ServiceId; label: string }[] = [
  { value: 'web', label: 'Web Development' },
  { value: 'marketing', label: 'Digital Marketing' },
  { value: 'design', label: 'Graphic Design' },
  { value: 'media-buying', label: 'Media Buying & Meta Ads' },
  { value: 'ecommerce', label: 'E-Commerce & Online Stores' },
  { value: 'mobile', label: 'Mobile Applications' },
  { value: 'digital-products', label: 'Digital Products' },
];

function createEmptyProject(nextOrder: number): CmsProjectRecord {
  const tempId = `project-${Date.now().toString(36)}`;
  return {
    id: tempId,
    status: 'draft',
    isDemo: false,
    category: 'websites',
    relatedService: 'web',
    order: nextOrder,
    image: '',
    imagePath: '',
    gallery: [],
    technologies: [],
    liveUrl: '',
    categoryLabel: { en: 'Websites', fr: 'Sites Web', ar: 'المواقع الإلكترونية' },
    title: { en: '', fr: '', ar: '' },
    shortDescription: { en: '', fr: '', ar: '' },
    overview: { en: '', fr: '', ar: '' },
    deliverables: { en: [], fr: [], ar: [] },
    imageAlt: { en: '', fr: '', ar: '' },
  };
}

export function ProjectsManager({ projects, onRefresh, onToast }: ProjectsManagerProps) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<ProjectCategory>('all');
  const [editing, setEditing] = useState<CmsProjectRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CmsProjectRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const filtered = projects.filter((p) => {
    const matchCat = filterCat === 'all' || p.category === filterCat;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.title.en.toLowerCase().includes(q) ||
      p.title.fr.toLowerCase().includes(q) ||
      p.title.ar.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const handleSave = async (status: CmsStatus) => {
    if (!editing) return;
    if (!editing.title.en.trim() && !editing.title.ar.trim()) {
      onToast('error', 'Please enter a project title (English or Arabic) before saving.');
      return;
    }
    setSaving(true);
    try {
      const catMeta = CATEGORY_OPTIONS.find((c) => c.value === editing.category);
      const id = makeSafeSlug(editing.id || editing.title.en || editing.title.ar, 'project');
      await saveProjectRecord({
        ...editing,
        id,
        status,
        categoryLabel: {
          en: editing.categoryLabel.en || catMeta?.label || editing.category,
          fr: editing.categoryLabel.fr || catMeta?.fr || editing.category,
          ar: editing.categoryLabel.ar || catMeta?.ar || editing.category,
        },
      });
      await onRefresh();
      onToast(
        'success',
        status === 'published'
          ? 'Project published to the live website.'
          : 'Project saved as a private draft.'
      );
      setEditing(null);
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (project: CmsProjectRecord) => {
    const nextStatus: CmsStatus = project.status === 'published' ? 'draft' : 'published';
    try {
      await setProjectStatus(project.id, nextStatus);
      await onRefresh();
      onToast(
        'success',
        nextStatus === 'published'
          ? `"${project.title.en || project.id}" is now published.`
          : `"${project.title.en || project.id}" was unpublished (draft).`
      );
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Status update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const pathsToRemove = [
        deleteTarget.imagePath,
        ...(deleteTarget.gallery || []).map((item) => item.path),
      ].filter((p): p is string => Boolean(p && p.trim()));

      await deleteProjectRecord(deleteTarget.id);
      for (const path of pathsToRemove) {
        void deleteStoredImage(path).catch(() => {});
      }
      await onRefresh();
      onToast('success', 'Project deleted.');
      setDeleteTarget(null);
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Failed to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  const handleGalleryUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    if (!editing) return;
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) return;

    const current = editing.gallery || [];
    const available = Math.max(0, 12 - current.length);
    if (available === 0) {
      onToast('error', 'A project gallery can hold up to 12 images.');
      return;
    }

    setGalleryUploading(true);
    try {
      const uploaded: ProjectGalleryItem[] = [];
      for (const file of files.slice(0, available)) {
        const res = await uploadOptimizedImage(
          file,
          { kind: 'project', projectId: editing.id || 'draft' },
          { maxDimension: 1600 }
        );
        uploaded.push({
          url: res.url,
          path: res.path,
          alt: editing.title.en || file.name,
        });
      }
      setEditing((prev) =>
        prev ? { ...prev, gallery: [...(prev.gallery || []), ...uploaded] } : null
      );
      onToast('success', `${uploaded.length} gallery image(s) uploaded. Save or publish to apply.`);
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Gallery upload failed.');
    } finally {
      setGalleryUploading(false);
    }
  };

  const handleRemoveGalleryItem = async (idx: number) => {
    if (!editing) return;
    const current = editing.gallery || [];
    const target = current[idx];
    if (target?.path) {
      try {
        await deleteStoredImage(target.path);
      } catch (error) {
        onToast('error', error instanceof Error ? error.message : 'Could not remove file from Supabase Storage.');
        return;
      }
    }
    setEditing({ ...editing, gallery: current.filter((_, i) => i !== idx) });
  };

  if (editing) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              {projects.some((p) => p.id === editing.id) ? 'Edit Project' : 'New Portfolio Project'}
            </h2>
            <p className="text-xs text-[#A8B5C7] mt-1">
              Changes appear on the public website only after you click Publish.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="tawarli-btn-secondary min-h-[40px] px-4 py-2 text-xs font-medium"
          >
            <X className="w-4 h-4" />
            <span>Back to List</span>
          </button>
        </div>

        <div className="tawarli-glass rounded-xl p-6 space-y-7">
          {/* Core Meta */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">
                Project Slug / ID
              </label>
              <input
                type="text"
                value={editing.id}
                onChange={(e) => setEditing({ ...editing, id: e.target.value })}
                className={ADMIN_INPUT_CLASS}
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) => {
                  const category = e.target.value as Exclude<ProjectCategory, 'all'>;
                  const meta = CATEGORY_OPTIONS.find((c) => c.value === category);
                  setEditing({
                    ...editing,
                    category,
                    categoryLabel: meta
                      ? { en: meta.label, fr: meta.fr, ar: meta.ar }
                      : editing.categoryLabel,
                  });
                }}
                className={ADMIN_INPUT_CLASS}
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#061225]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">
                Related Service
              </label>
              <select
                value={editing.relatedService}
                onChange={(e) =>
                  setEditing({ ...editing, relatedService: e.target.value as ServiceId })
                }
                className={ADMIN_INPUT_CLASS}
              >
                {SERVICE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#061225]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                max={500}
                value={editing.order}
                onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) || 0 })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">
                Optional Live Project URL (https://...)
              </label>
              <input
                type="url"
                value={editing.liveUrl || ''}
                onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })}
                placeholder="https://example.com"
                className={ADMIN_INPUT_CLASS}
                dir="ltr"
              />
            </div>

            <label className="inline-flex items-center gap-2.5 min-h-[42px] px-3.5 rounded-lg bg-[#030712]/60 border border-white/[0.1] cursor-pointer text-sm text-white/90">
              <input
                type="checkbox"
                checked={editing.isDemo}
                onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })}
                className="w-4 h-4 accent-[#087BFF]"
              />
              <span>Label as Demo Placeholder</span>
            </label>
          </div>

          {/* Cover image upload */}
          <ImageUploadField
            label="Cover Image"
            hint="Automatically resized & compressed to WebP before uploading to Supabase Storage."
            imageUrl={editing.image}
            storagePath={editing.imagePath}
            folder={{ kind: 'project', projectId: editing.id || 'draft' }}
            onUploaded={({ url, path, summary }) => {
              setEditing((prev) => (prev ? { ...prev, image: url, imagePath: path } : null));
              onToast('success', `Cover image uploaded (${summary}).`);
            }}
            onRemoved={() => {
              setEditing((prev) => (prev ? { ...prev, image: '', imagePath: '' } : null));
              onToast('success', 'Cover image deleted.');
            }}
            onError={(msg) => onToast('error', msg)}
          />

          {/* Multi-image gallery */}
          <div className="space-y-3 pt-4 border-t border-white/[0.08]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-[0.04em] text-[#00D5FF] uppercase">
                  Project Gallery ({(editing.gallery || []).length}/12)
                </p>
                <p className="text-xs text-[#A8B5C7] mt-0.5">
                  Upload multiple screenshots or visuals per project directly from your device.
                </p>
              </div>
              <input
                ref={galleryInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleGalleryUpload}
                className="sr-only"
              />
              <button
                type="button"
                disabled={galleryUploading || (editing.gallery || []).length >= 12}
                onClick={() => galleryInputRef.current?.click()}
                className="tawarli-btn-secondary min-h-[38px] px-4 py-1.5 text-xs font-medium"
              >
                {galleryUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>Add Gallery Images</span>
              </button>
            </div>

            {(editing.gallery || []).length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {(editing.gallery || []).map((item, idx) => (
                  <div
                    key={`${item.path || item.url}-${idx}`}
                    className="group relative rounded-lg overflow-hidden bg-[#030712] border border-white/[0.12] aspect-[16/10]"
                  >
                    <img src={item.url} alt={item.alt} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => void handleRemoveGalleryItem(idx)}
                      aria-label="Remove gallery image"
                      className="absolute top-2 end-2 w-7 h-7 rounded-md bg-black/75 border border-white/20 text-white hover:bg-red-600 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Multilingual copy */}
          <div className="space-y-6 pt-4 border-t border-white/[0.08]">
            <LocaleInputGroup
              label="Project Title"
              value={editing.title}
              onChange={(title) => setEditing({ ...editing, title })}
            />
            <LocaleInputGroup
              label="Short Description"
              value={editing.shortDescription}
              onChange={(shortDescription) => setEditing({ ...editing, shortDescription })}
              multiline
            />
            <LocaleInputGroup
              label="Full Overview (Modal)"
              value={editing.overview}
              onChange={(overview) => setEditing({ ...editing, overview })}
              multiline
            />
            <LocaleInputGroup
              label="Image Alt Text (Accessibility)"
              value={editing.imageAlt}
              onChange={(imageAlt) => setEditing({ ...editing, imageAlt })}
            />
          </div>

          {/* Technologies & Deliverables */}
          <div className="space-y-5 pt-4 border-t border-white/[0.08]">
            <TagListEditor
              label="Technologies & Services Used"
              values={editing.technologies}
              onChange={(technologies) => setEditing({ ...editing, technologies })}
              placeholder="e.g. React, TypeScript, Meta Ads"
            />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <TagListEditor
                label="Deliverables (EN)"
                values={editing.deliverables.en}
                onChange={(en) =>
                  setEditing({ ...editing, deliverables: { ...editing.deliverables, en } })
                }
              />
              <TagListEditor
                label="Deliverables (FR)"
                values={editing.deliverables.fr}
                onChange={(fr) =>
                  setEditing({ ...editing, deliverables: { ...editing.deliverables, fr } })
                }
              />
              <TagListEditor
                label="Deliverables (AR)"
                dir="rtl"
                values={editing.deliverables.ar}
                onChange={(ar) =>
                  setEditing({ ...editing, deliverables: { ...editing.deliverables, ar } })
                }
              />
            </div>
          </div>

          {/* Action bar */}
          <div className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <StatusBadge status={editing.status} />
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('draft')}
                className="tawarli-btn-secondary min-h-[42px] px-5 py-2 text-xs font-semibold"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Draft</span>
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Portfolio Projects</h2>
          <p className="text-sm text-[#A8B5C7] mt-1">
            Create, upload galleries, edit, publish, unpublish, or remove portfolio items.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(createEmptyProject(projects.length))}
          className="tawarli-btn-primary min-h-[42px] px-5 py-2 text-xs font-semibold self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#A8B5C7] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className={`${ADMIN_INPUT_CLASS} ps-10`}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', ...CATEGORY_OPTIONS.map((c) => c.value)] as ProjectCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              aria-pressed={filterCat === cat}
              className="tawarli-filter-btn min-h-[34px] px-3 py-1 text-xs capitalize"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Table / Cards */}
      {filtered.length === 0 ? (
        <div className="tawarli-glass rounded-xl p-10 text-center text-sm text-[#A8B5C7]">
          No projects match yet. Click <strong>Add New Project</strong> or import current website content from the Overview tab.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="tawarli-glass rounded-xl p-4 flex flex-col sm:flex-row gap-4 border border-white/[0.1] hover:border-[#00D5FF]/35 transition-colors"
            >
              <div className="w-full sm:w-36 aspect-[16/10] rounded-lg overflow-hidden bg-[#030712] shrink-0">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.title.en || project.id}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-[#A8B5C7]/60">
                    No cover
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <StatusBadge status={project.status} />
                    <span className="text-[11px] font-medium text-[#00D5FF] capitalize">
                      {project.category}
                    </span>
                    {project.isDemo && (
                      <span className="text-[11px] text-[#A8B5C7]">· Demo</span>
                    )}
                    {(project.gallery?.length || 0) > 0 && (
                      <span className="text-[11px] text-[#A8B5C7]">
                        · {project.gallery?.length} gallery imgs
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-white truncate">
                    {project.title.en || project.title.ar || project.id}
                  </h3>
                  <p className="text-xs text-[#A8B5C7] line-clamp-2 mt-1">
                    {project.shortDescription.en || project.shortDescription.ar}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(project)}
                    className="tawarli-btn-secondary min-h-[34px] px-3 py-1 text-xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTogglePublish(project)}
                    className="tawarli-btn-secondary min-h-[34px] px-3 py-1 text-xs"
                  >
                    {project.status === 'published' ? (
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
                    onClick={() => setDeleteTarget(project)}
                    className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-lg bg-red-500/10 border border-red-400/25 hover:border-red-400/65 text-xs text-red-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project?"
        message={`This will permanently remove "${deleteTarget?.title.en || deleteTarget?.id}" from Supabase and delete its uploaded Supabase Storage images.`}
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

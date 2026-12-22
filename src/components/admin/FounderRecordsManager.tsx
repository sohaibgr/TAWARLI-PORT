import { useState } from 'react';
import { Award, Briefcase, Check, Edit3, Eye, EyeOff, GraduationCap, Loader2, Plus, Trash2, X } from 'lucide-react';
import {
  deleteCertificationRecord,
  deleteQualificationRecord,
  deleteVentureRecord,
  makeSafeSlug,
  saveCertificationRecord,
  saveQualificationRecord,
  saveVentureRecord,
  setCertificationStatus,
  setQualificationStatus,
  setVentureStatus,
} from '../../services/cmsService';
import { deleteStoredImage } from '../../services/storageService';
import type {
  CmsCertificationRecord,
  CmsQualificationRecord,
  CmsStatus,
  CmsVentureRecord,
} from '../../types/cms';
import {
  ADMIN_INPUT_CLASS,
  ConfirmDialog,
  ImageUploadField,
  LocaleInputGroup,
  StatusBadge,
} from './AdminShared';

export type FounderSubTab = 'qualifications' | 'certifications' | 'ventures';

interface FounderRecordsManagerProps {
  mode: FounderSubTab;
  qualifications: CmsQualificationRecord[];
  certifications: CmsCertificationRecord[];
  ventures: CmsVentureRecord[];
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error', message: string) => void;
}

export function FounderRecordsManager({
  mode,
  qualifications,
  certifications,
  ventures,
  onRefresh,
  onToast,
}: FounderRecordsManagerProps) {
  const [editQual, setEditQual] = useState<CmsQualificationRecord | null>(null);
  const [editCert, setEditCert] = useState<CmsCertificationRecord | null>(null);
  const [editVenture, setEditVenture] = useState<CmsVentureRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: FounderSubTab;
    id: string;
    label: string;
    storagePath?: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleToggleStatus = async (
    kind: FounderSubTab,
    id: string,
    label: string,
    current: CmsStatus
  ) => {
    const nextStatus: CmsStatus = current === 'published' ? 'draft' : 'published';
    try {
      if (kind === 'qualifications') {
        await setQualificationStatus(id, nextStatus);
      } else if (kind === 'certifications') {
        await setCertificationStatus(id, nextStatus);
      } else {
        await setVentureStatus(id, nextStatus);
      }
      await onRefresh();
      onToast(
        'success',
        nextStatus === 'published'
          ? `"${label}" is now published.`
          : `"${label}" was unpublished (draft).`
      );
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Status update failed.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      if (confirmDelete.kind === 'qualifications') {
        await deleteQualificationRecord(confirmDelete.id);
      } else if (confirmDelete.kind === 'certifications') {
        await deleteCertificationRecord(confirmDelete.id);
      } else {
        await deleteVentureRecord(confirmDelete.id);
      }
      if (confirmDelete.storagePath) {
        void deleteStoredImage(confirmDelete.storagePath).catch(() => {});
      }
      await onRefresh();
      onToast('success', `"${confirmDelete.label}" deleted.`);
      setConfirmDelete(null);
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  // ---------- 1. ACADEMIC QUALIFICATIONS (Text-only cards — no images) ----------
  if (mode === 'qualifications') {
    const saveQual = async (status: CmsStatus) => {
      if (!editQual) return;
      if (!editQual.titleAr.trim() && !editQual.titleEn.trim()) {
        onToast('error', 'Please enter a degree title.');
        return;
      }
      setSaving(true);
      try {
        await saveQualificationRecord({
          ...editQual,
          id: makeSafeSlug(editQual.id || editQual.titleEn, 'degree'),
          status,
        });
        await onRefresh();
        onToast('success', status === 'published' ? 'Qualification published.' : 'Draft saved.');
        setEditQual(null);
      } catch (error) {
        onToast('error', error instanceof Error ? error.message : 'Save failed.');
      } finally {
        setSaving(false);
      }
    };

    if (editQual) {
      return (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-white">Edit Academic Qualification</h2>
            <button type="button" onClick={() => setEditQual(null)} className="tawarli-btn-secondary min-h-[38px] px-4 text-xs">
              <X className="w-4 h-4" /> Back
            </button>
          </div>
          <div className="tawarli-glass rounded-xl p-6 space-y-5">
            <p className="text-xs text-[#A8B5C7] rounded-lg bg-[#087BFF]/10 border border-[#00D5FF]/25 p-3">
              Academic qualifications are strictly text-only cards (no certificate images or View Certificate buttons).
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Slug / ID</label>
                <input value={editQual.id} onChange={(e) => setEditQual({ ...editQual, id: e.target.value })} className={ADMIN_INPUT_CLASS} dir="ltr" />
              </div>
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Icon Style</label>
                <select value={editQual.icon} onChange={(e) => setEditQual({ ...editQual, icon: e.target.value as CmsQualificationRecord['icon'] })} className={ADMIN_INPUT_CLASS}>
                  <option value="accounting" className="bg-[#061225]">Graduation Cap (Accounting)</option>
                  <option value="auditing" className="bg-[#061225]">Open Book (Auditing)</option>
                  <option value="startup" className="bg-[#061225]">Rocket (Startup / Entrepreneurship)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Index / Order</label>
                <div className="flex gap-2">
                  <input value={editQual.index} onChange={(e) => setEditQual({ ...editQual, index: e.target.value })} className={ADMIN_INPUT_CLASS} placeholder="01" />
                  <input type="number" value={editQual.order} onChange={(e) => setEditQual({ ...editQual, order: Number(e.target.value) || 0 })} className={ADMIN_INPUT_CLASS} />
                </div>
              </div>
            </div>
            <LocaleInputGroup label="Degree Level Label" value={editQual.levelLabel} onChange={(levelLabel) => setEditQual({ ...editQual, levelLabel })} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Title (English)</label>
                <input value={editQual.titleEn} onChange={(e) => setEditQual({ ...editQual, titleEn: e.target.value })} className={ADMIN_INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Title (French)</label>
                <input value={editQual.titleFr} onChange={(e) => setEditQual({ ...editQual, titleFr: e.target.value })} className={ADMIN_INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Title (Arabic)</label>
                <input value={editQual.titleAr} dir="rtl" onChange={(e) => setEditQual({ ...editQual, titleAr: e.target.value })} className={`${ADMIN_INPUT_CLASS} font-arabic`} />
              </div>
            </div>
            <div className="pt-4 border-t border-white/[0.08] flex flex-wrap justify-end gap-2.5">
              <button type="button" disabled={saving} onClick={() => void saveQual('draft')} className="tawarli-btn-secondary min-h-[40px] px-4 text-xs">Save Draft</button>
              <button type="button" disabled={saving} onClick={() => void saveQual('published')} className="tawarli-btn-primary min-h-[40px] px-5 text-xs">
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} Publish
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white inline-flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-[#00D5FF]" /> Academic Qualifications
            </h2>
            <p className="text-sm text-[#A8B5C7] mt-1">Manage text-only university degree cards.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditQual({
                id: `degree-${Date.now().toString(36)}`,
                index: String(qualifications.length + 1).padStart(2, '0'),
                icon: 'accounting',
                order: qualifications.length,
                status: 'draft',
                levelLabel: { en: "Master's Degree", fr: 'Master', ar: 'ماستر' },
                titleAr: '',
                titleEn: '',
                titleFr: '',
              })
            }
            className="tawarli-btn-primary min-h-[40px] px-4 text-xs"
          >
            <Plus className="w-4 h-4" /> Add Qualification
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {qualifications.map((q) => (
            <article key={q.id} className="tawarli-glass rounded-xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-[#00D5FF]">{q.index}</span>
                  <StatusBadge status={q.status} />
                </div>
                <h3 className="font-display font-bold text-white">{q.titleEn}</h3>
                <p dir="rtl" className="font-arabic text-sm text-[#A8B5C7] mt-1 text-start">{q.titleAr}</p>
              </div>
              <div className="flex flex-wrap gap-2 pt-3 border-t border-white/[0.08]">
                <button type="button" onClick={() => setEditQual(q)} className="tawarli-btn-secondary min-h-[34px] px-3 text-xs"><Edit3 className="w-3.5 h-3.5" /> Edit</button>
                <button
                  type="button"
                  onClick={() => void handleToggleStatus('qualifications', q.id, q.titleEn || q.titleAr, q.status)}
                  className="tawarli-btn-secondary min-h-[34px] px-3 text-xs"
                >
                  {q.status === 'published' ? (
                    <><EyeOff className="w-3.5 h-3.5" /> Unpublish</>
                  ) : (
                    <><Eye className="w-3.5 h-3.5 text-emerald-300" /> Publish</>
                  )}
                </button>
                <button type="button" onClick={() => setConfirmDelete({ kind: 'qualifications', id: q.id, label: q.titleEn })} className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-lg bg-red-500/10 border border-red-400/25 text-xs text-red-200 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
              </div>
            </article>
          ))}
        </div>

        <ConfirmDialog
          open={Boolean(confirmDelete)}
          title="Delete Qualification?"
          message={`Permanently delete "${confirmDelete?.label}"?`}
          busy={deleting}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setConfirmDelete(null)}
        />
      </div>
    );
  }

  // ---------- 2. PROFESSIONAL CERTIFICATIONS (with Supabase Storage original image) ----------
  if (mode === 'certifications') {
    const saveCert = async (status: CmsStatus) => {
      if (!editCert) return;
      if (!editCert.titleEn.trim() && !editCert.titleAr.trim()) {
        onToast('error', 'Please enter a certificate title.');
        return;
      }
      setSaving(true);
      try {
        await saveCertificationRecord({
          ...editCert,
          id: makeSafeSlug(editCert.id || editCert.titleEn, 'cert'),
          status,
        });
        await onRefresh();
        onToast('success', status === 'published' ? 'Certificate published.' : 'Draft saved.');
        setEditCert(null);
      } catch (error) {
        onToast('error', error instanceof Error ? error.message : 'Save failed.');
      } finally {
        setSaving(false);
      }
    };

    if (editCert) {
      return (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-white">Edit Professional Certificate</h2>
            <button type="button" onClick={() => setEditCert(null)} className="tawarli-btn-secondary min-h-[38px] px-4 text-xs"><X className="w-4 h-4" /> Back</button>
          </div>
          <div className="tawarli-glass rounded-xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Slug / ID</label>
                <input value={editCert.id} onChange={(e) => setEditCert({ ...editCert, id: e.target.value })} className={ADMIN_INPUT_CLASS} dir="ltr" />
              </div>
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Organization</label>
                <input value={editCert.organization} onChange={(e) => setEditCert({ ...editCert, organization: e.target.value })} className={ADMIN_INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Brand Mark</label>
                <input value={editCert.organizationMark} onChange={(e) => setEditCert({ ...editCert, organizationMark: e.target.value })} className={ADMIN_INPUT_CLASS} placeholder="HP LIFE" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#A8B5C7] mb-1">Certificate Holder</label>
              <input value={editCert.holder} onChange={(e) => setEditCert({ ...editCert, holder: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Course Title (EN)</label>
                <input value={editCert.titleEn} onChange={(e) => setEditCert({ ...editCert, titleEn: e.target.value })} className={ADMIN_INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Course Title (FR)</label>
                <input value={editCert.titleFr} onChange={(e) => setEditCert({ ...editCert, titleFr: e.target.value })} className={ADMIN_INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-xs text-[#A8B5C7] mb-1">Course Title (AR)</label>
                <input value={editCert.titleAr} dir="rtl" onChange={(e) => setEditCert({ ...editCert, titleAr: e.target.value })} className={`${ADMIN_INPUT_CLASS} font-arabic`} />
              </div>
            </div>
            <LocaleInputGroup label="Completion Date" value={editCert.completionDate} onChange={(completionDate) => setEditCert({ ...editCert, completionDate })} />
            <ImageUploadField
              label="Original Certificate Image"
              hint="Uploaded to Supabase Storage and displayed intact inside the public View Certificate modal."
              imageUrl={editCert.image || ''}
              storagePath={editCert.imagePath}
              folder={{ kind: 'certificate', certId: editCert.id || 'cert' }}
              maxDimension={1920}
              onUploaded={({ url, path, summary }) => {
                setEditCert((prev) => (prev ? { ...prev, image: url, imagePath: path } : null));
                onToast('success', `Certificate image uploaded (${summary}).`);
              }}
              onRemoved={() => {
                setEditCert((prev) => (prev ? { ...prev, image: '', imagePath: '' } : null));
                onToast('success', 'Certificate image removed.');
              }}
              onError={(msg) => onToast('error', msg)}
            />
            <div className="pt-4 border-t border-white/[0.08] flex flex-wrap justify-end gap-2.5">
              <button type="button" disabled={saving} onClick={() => void saveCert('draft')} className="tawarli-btn-secondary min-h-[40px] px-4 text-xs">Save Draft</button>
              <button type="button" disabled={saving} onClick={() => void saveCert('published')} className="tawarli-btn-primary min-h-[40px] px-5 text-xs">
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} Publish
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white inline-flex items-center gap-2">
              <Award className="w-6 h-6 text-[#00D5FF]" /> Professional Certificates
            </h2>
            <p className="text-sm text-[#A8B5C7] mt-1">Manage verified certificates and upload original certificate images to Supabase Storage.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditCert({
                id: `cert-${Date.now().toString(36)}`,
                order: certifications.length,
                status: 'draft',
                organization: 'HP LIFE – HP Foundation',
                organizationMark: 'HP LIFE',
                titleAr: '',
                titleEn: '',
                titleFr: '',
                completionDate: { en: '', fr: '', ar: '' },
                holder: 'Sohaib Gourayi – صهيب قورايي',
                image: '',
                imagePath: '',
              })
            }
            className="tawarli-btn-primary min-h-[40px] px-4 text-xs"
          >
            <Plus className="w-4 h-4" /> Add Certificate
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {certifications.map((c) => (
            <article key={c.id} className="tawarli-glass rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <StatusBadge status={c.status} />
                  <span className="text-xs text-[#00D5FF]">{c.organization}</span>
                  <span className="text-xs text-[#A8B5C7]">· {c.image ? 'Image attached' : 'No image yet'}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-white">{c.titleEn}</h3>
                <p dir="rtl" className="font-arabic text-sm text-[#A8B5C7] text-start">{c.titleAr}</p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button type="button" onClick={() => setEditCert(c)} className="tawarli-btn-secondary min-h-[34px] px-3 text-xs"><Edit3 className="w-3.5 h-3.5" /> Edit</button>
                <button
                  type="button"
                  onClick={() => void handleToggleStatus('certifications', c.id, c.titleEn || c.titleAr, c.status)}
                  className="tawarli-btn-secondary min-h-[34px] px-3 text-xs"
                >
                  {c.status === 'published' ? (
                    <><EyeOff className="w-3.5 h-3.5" /> Unpublish</>
                  ) : (
                    <><Eye className="w-3.5 h-3.5 text-emerald-300" /> Publish</>
                  )}
                </button>
                <button type="button" onClick={() => setConfirmDelete({ kind: 'certifications', id: c.id, label: c.titleEn, storagePath: c.imagePath })} className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-lg bg-red-500/10 border border-red-400/25 text-xs text-red-200 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
              </div>
            </article>
          ))}
        </div>

        <ConfirmDialog
          open={Boolean(confirmDelete)}
          title="Delete Certificate?"
          message={`Permanently delete "${confirmDelete?.label}"?`}
          busy={deleting}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setConfirmDelete(null)}
        />
      </div>
    );
  }

  // ---------- 3. ENTREPRENEURIAL EXPERIENCE & GR AUDITNA ----------
  const saveVenture = async (status: CmsStatus) => {
    if (!editVenture) return;
    setSaving(true);
    try {
      await saveVentureRecord({
        ...editVenture,
        id: makeSafeSlug(editVenture.id || editVenture.ventureName, 'venture'),
        status,
      });
      await onRefresh();
      onToast('success', status === 'published' ? 'Initiative published.' : 'Draft saved.');
      setEditVenture(null);
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (editVenture) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-white">Edit Initiative / Venture</h2>
          <button type="button" onClick={() => setEditVenture(null)} className="tawarli-btn-secondary min-h-[38px] px-4 text-xs"><X className="w-4 h-4" /> Back</button>
        </div>
        <div className="tawarli-glass rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-[#A8B5C7] mb-1">Slug / ID</label>
              <input value={editVenture.id} onChange={(e) => setEditVenture({ ...editVenture, id: e.target.value })} className={ADMIN_INPUT_CLASS} dir="ltr" />
            </div>
            <div>
              <label className="block text-xs text-[#A8B5C7] mb-1">Venture Name</label>
              <input value={editVenture.ventureName} onChange={(e) => setEditVenture({ ...editVenture, ventureName: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-xs text-[#A8B5C7] mb-1">Subtitle</label>
              <input value={editVenture.ventureSubtitle || ''} onChange={(e) => setEditVenture({ ...editVenture, ventureSubtitle: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-xs text-[#A8B5C7] mb-1">Icon</label>
              <select value={editVenture.icon} onChange={(e) => setEditVenture({ ...editVenture, icon: e.target.value as CmsVentureRecord['icon'] })} className={ADMIN_INPUT_CLASS}>
                <option value="tawarli" className="bg-[#061225]">TAWARLI Mark</option>
                <option value="audit" className="bg-[#061225]">Audit Shield (GR AUDITNA)</option>
              </select>
            </div>
          </div>
          <LocaleInputGroup label="Role Label" value={editVenture.roleLabel} onChange={(roleLabel) => setEditVenture({ ...editVenture, roleLabel })} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-[#A8B5C7] mb-1">Card Title (EN)</label>
              <input value={editVenture.titleEn} onChange={(e) => setEditVenture({ ...editVenture, titleEn: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-xs text-[#A8B5C7] mb-1">Card Title (FR)</label>
              <input value={editVenture.titleFr} onChange={(e) => setEditVenture({ ...editVenture, titleFr: e.target.value })} className={ADMIN_INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-xs text-[#A8B5C7] mb-1">Card Title (AR)</label>
              <input value={editVenture.titleAr} dir="rtl" onChange={(e) => setEditVenture({ ...editVenture, titleAr: e.target.value })} className={`${ADMIN_INPUT_CLASS} font-arabic`} />
            </div>
          </div>
          <LocaleInputGroup label="Description" multiline value={editVenture.description} onChange={(description) => setEditVenture({ ...editVenture, description })} />
          <div className="pt-4 border-t border-white/[0.08] flex flex-wrap justify-end gap-2.5">
            <button type="button" disabled={saving} onClick={() => void saveVenture('draft')} className="tawarli-btn-secondary min-h-[40px] px-4 text-xs">Save Draft</button>
            <button type="button" disabled={saving} onClick={() => void saveVenture('published')} className="tawarli-btn-primary min-h-[40px] px-5 text-xs">
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} Publish
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white inline-flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-[#00D5FF]" /> GR AUDITNA & Entrepreneurial Experience
          </h2>
          <p className="text-sm text-[#A8B5C7] mt-1">Manage TAWARLI, GR AUDITNA – Programme d&apos;Audit, and future initiatives.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditVenture({
              id: `venture-${Date.now().toString(36)}`,
              index: String(ventures.length + 1).padStart(2, '0'),
              icon: 'audit',
              order: ventures.length,
              status: 'draft',
              roleLabel: { en: 'Founder', fr: 'Fondateur', ar: 'مؤسس' },
              ventureName: '',
              ventureSubtitle: '',
              titleAr: '',
              titleEn: '',
              titleFr: '',
              description: { en: '', fr: '', ar: '' },
            })
          }
          className="tawarli-btn-primary min-h-[40px] px-4 text-xs"
        >
          <Plus className="w-4 h-4" /> Add Initiative
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ventures.map((v) => (
          <article key={v.id} className="tawarli-glass rounded-xl p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs text-[#00D5FF]">{v.index}</span>
                <StatusBadge status={v.status} />
              </div>
              <h3 className="font-display text-lg font-bold text-white">{v.titleEn}</h3>
              <p dir="rtl" className="font-arabic text-sm text-[#00D5FF]/85 mt-0.5 text-start">{v.titleAr}</p>
              <p className="text-xs text-[#A8B5C7] mt-2 leading-relaxed">{v.description.en}</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-3 border-t border-white/[0.08]">
              <button type="button" onClick={() => setEditVenture(v)} className="tawarli-btn-secondary min-h-[34px] px-3 text-xs"><Edit3 className="w-3.5 h-3.5" /> Edit</button>
              <button
                type="button"
                onClick={() => void handleToggleStatus('ventures', v.id, v.ventureName || v.titleEn, v.status)}
                className="tawarli-btn-secondary min-h-[34px] px-3 text-xs"
              >
                {v.status === 'published' ? (
                  <><EyeOff className="w-3.5 h-3.5" /> Unpublish</>
                ) : (
                  <><Eye className="w-3.5 h-3.5 text-emerald-300" /> Publish</>
                )}
              </button>
              <button type="button" onClick={() => setConfirmDelete({ kind: 'ventures', id: v.id, label: v.ventureName })} className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-lg bg-red-500/10 border border-red-400/25 text-xs text-red-200 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
            </div>
          </article>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Initiative?"
        message={`Permanently delete "${confirmDelete?.label}"?`}
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}

import { useEffect } from 'react';
import { Award, X } from 'lucide-react';
import type { CertificationItem } from '../data/certifications';
import type { TranslationContent } from '../data/translations';
import type { Language } from '../types/site';

interface CertificateModalProps {
  certificate: CertificationItem | null;
  language: Language;
  t: TranslationContent['founder']['certifications'];
  onClose: () => void;
}

/**
 * Read-only public certificate modal.
 * Certificate images are uploaded and managed exclusively by administrators
 * through the private Admin Dashboard and Firebase Storage.
 */
export function CertificateModal({
  certificate,
  language,
  t,
  onClose,
}: CertificateModalProps) {
  useEffect(() => {
    if (!certificate) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [certificate, onClose]);

  if (!certificate) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
    >
      <div
        className="absolute inset-0 bg-[#030712]/88 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl bg-[#061225] border border-[#00D5FF]/35 shadow-[0_32px_80px_-24px_rgba(8,123,255,0.52)]">
        <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-white/[0.08]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#00D5FF] mb-1">
              {certificate.organization}
            </p>
            <h3
              id="certificate-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-white leading-snug"
            >
              {language === 'ar'
                ? certificate.titleAr
                : language === 'fr'
                  ? certificate.titleFr
                  : certificate.titleEn}
            </h3>
            <p className="mt-1 text-xs text-[#A8B5C7]">
              <span>{certificate.holder}</span>
              <span className="mx-2 text-[#087BFF]" aria-hidden="true">
                ·
              </span>
              <span>{certificate.completionDate[language]}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="tawarli-icon-btn w-10 h-10 bg-[#030712]/80 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {certificate.image ? (
            <div className="rounded-lg overflow-hidden bg-[#030712] border border-white/[0.12]">
              <img
                src={certificate.image}
                alt={`${certificate.organization} — ${certificate.titleEn} (${certificate.holder})`}
                className="tawarli-modal-media-enter w-full h-auto max-h-[68vh] object-contain block mx-auto"
                referrerPolicy="no-referrer"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#00D5FF]/35 bg-[#030712]/70 p-8 sm:p-12 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-xl bg-[#087BFF]/14 border border-[#00D5FF]/40 flex items-center justify-center text-[#00D5FF] mb-5">
                <Award className="w-8 h-8" />
              </div>

              <h4 className="font-display text-lg font-semibold text-white">
                {language === 'ar'
                  ? 'صورة الشهادة الرسمية ستُعرض هنا بعد رفعها'
                  : language === 'fr'
                    ? 'Image officielle du certificat en attente de publication'
                    : 'Official certificate image pending publication'}
              </h4>

              <p className="mt-2.5 text-sm leading-relaxed text-[#A8B5C7] max-w-md">
                {language === 'ar'
                  ? 'يتولى مدير الموقع رفع صورة الشهادة الأصلية حصرياً عبر لوحة التحكم الخاصة.'
                  : language === 'fr'
                    ? 'Seul l’administrateur peut publier l’image originale depuis le tableau de bord privé.'
                    : 'Only the website administrator can upload and publish the original certificate image from the private Admin Dashboard.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

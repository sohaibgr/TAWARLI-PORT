import { useEffect, useState } from 'react';
import { ArrowUpRight, ExternalLink, Layers, X } from 'lucide-react';
import type { TranslationContent } from '../data/translations';
import type { Language, ProjectItem, ServiceId } from '../types/site';

interface ProjectModalProps {
  project: ProjectItem | null;
  language: Language;
  t: TranslationContent['portfolio']['modal'];
  demoTag: string;
  onClose: () => void;
  onRequestSimilar: (serviceId: ServiceId) => void;
}

export function ProjectModal({
  project,
  language,
  t,
  demoTag,
  onClose,
  onRequestSimilar,
}: ProjectModalProps) {
  const [activeImageUrl, setActiveImageUrl] = useState<string>('');

  useEffect(() => {
    if (project) {
      setActiveImageUrl(project.image);
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;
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
  }, [project, onClose]);

  if (!project) return null;

  const gallerySlides = [
    ...(project.image ? [{ url: project.image, alt: project.imageAlt[language] }] : []),
    ...((project.gallery || []).filter((g) => g.url && g.url !== project.image)),
  ];
  const displaySrc = activeImageUrl || project.image;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="absolute inset-0 bg-[#030712]/85 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-[#061225] border border-white/[0.16] shadow-[0_32px_80px_-24px_rgba(8,123,255,0.45)]">
        <div className="relative aspect-[16/9] bg-[#030712] overflow-hidden">
          <img
            src={displaySrc}
            alt={project.imageAlt[language]}
            className="tawarli-modal-media-enter w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061225] via-transparent to-black/30" />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="tawarli-icon-btn absolute top-4 end-4 w-10 h-10 bg-[#030712]/80 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {gallerySlides.length > 1 && (
          <div className="px-6 pt-4 flex items-center gap-2.5 overflow-x-auto">
            {gallerySlides.map((slide, idx) => {
              const active = slide.url === displaySrc;
              return (
                <button
                  key={`${slide.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageUrl(slide.url)}
                  className={`relative w-20 aspect-[16/10] rounded-lg overflow-hidden shrink-0 border transition-all cursor-pointer ${
                    active
                      ? 'border-[#00D5FF] ring-2 ring-[#00D5FF]/35'
                      : 'border-white/[0.12] opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={slide.url}
                    alt={slide.alt}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
              );
            })}
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#00D5FF] font-medium mb-3">
            <span>{project.categoryLabel[language]}</span>
            {project.isDemo && (
              <>
                <span className="text-white/30" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#A8B5C7]">{demoTag}</span>
              </>
            )}
          </div>

          <h3
            id="project-modal-title"
            className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight"
          >
            {project.title[language]}
          </h3>

          <div className="mt-6">
            <h4 className="text-sm font-semibold text-white mb-2">
              {t.overviewTitle}
            </h4>
            <p className="text-[0.95rem] leading-[1.7] text-[#A8B5C7]">
              {project.overview[language]}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <h4 className="text-sm font-semibold text-white mb-2">
              {t.technologiesTitle}
            </h4>
            <p className="text-sm text-[#00D5FF]/90 leading-relaxed">
              {project.technologies.join(' · ')}
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-white/[0.08]">
            <h4 className="text-sm font-semibold text-white mb-3 inline-flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#00D5FF]" />
              {t.deliverablesTitle}
            </h4>
            <div className="grid sm:grid-cols-2 gap-2.5 text-sm text-[#A8B5C7]">
              {project.deliverables[language].map((item) => (
                <div
                  key={item}
                  className="py-2 px-3 rounded-lg bg-[#030712]/60 border border-white/[0.08] text-white/90"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          {project.isDemo && (
            <p className="mt-6 text-xs text-[#A8B5C7] leading-relaxed">
              {t.disclaimer}
            </p>
          )}

          <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="tawarli-btn-secondary min-h-[44px] px-5 py-2 text-sm font-medium"
            >
              {t.close}
            </button>

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tawarli-btn-secondary min-h-[44px] px-5 py-2 text-sm font-medium text-[#00D5FF]"
              >
                <span>{t.livePreview}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestSimilar(project.relatedService);
              }}
              className="tawarli-btn-primary min-h-[44px] px-5 py-2 text-sm"
            >
              <span>{t.requestSimilar}</span>
              <ArrowUpRight className="w-4 h-4 tawarli-arrow rtl:-scale-x-100" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

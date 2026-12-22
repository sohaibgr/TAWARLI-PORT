import { useEffect } from 'react';
import { ArrowUpRight, CheckCircle2, Layers, X } from 'lucide-react';
import type { TranslationContent } from '../data/translations';
import type { ServiceId, ServiceItem } from '../types/site';

interface ServiceModalProps {
  service: ServiceItem | null;
  icon: React.ReactNode;
  t: TranslationContent['services']['modal'];
  onClose: () => void;
  onStartProject: (serviceId: ServiceId) => void;
}

export function ServiceModal({
  service,
  icon,
  t,
  onClose,
  onStartProject,
}: ServiceModalProps) {
  useEffect(() => {
    if (!service) return;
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
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
    >
      <div
        className="absolute inset-0 bg-[#030712]/85 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-[#061225] border border-[#00D5FF]/30 shadow-[0_32px_80px_-24px_rgba(8,123,255,0.5)]">
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#087BFF]/16 border border-[#00D5FF]/45 flex items-center justify-center text-[#00D5FF] shrink-0">
                {icon}
              </div>
              <div>
                <span className="font-mono text-xs text-[#00D5FF] tabular-nums">
                  {service.index}
                </span>
                <h3
                  id="service-modal-title"
                  className="font-display text-2xl sm:text-[1.7rem] font-bold text-white tracking-tight"
                >
                  {service.title}
                </h3>
              </div>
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

          <div className="mt-6">
            <h4 className="text-sm font-semibold text-white mb-2">
              {t.overviewTitle}
            </h4>
            <p className="text-[0.95rem] leading-[1.7] text-[#A8B5C7]">
              {service.detailsOverview}
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-white/[0.08]">
            <h4 className="text-sm font-semibold text-white mb-3 inline-flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#00D5FF]" />
              {t.deliverablesTitle}
            </h4>
            <div className="grid sm:grid-cols-3 gap-2.5 text-sm">
              {service.deliverables.map((item) => (
                <div
                  key={item}
                  className="py-2.5 px-3 rounded-lg bg-[#030712]/70 border border-white/[0.08] text-white/90 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#00D5FF] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-6 pt-6 border-t border-white/[0.08]">
            <div>
              <h4 className="text-sm font-semibold text-white mb-2.5">
                {t.technologiesTitle}
              </h4>
              <p className="text-sm leading-relaxed text-[#A8B5C7]">
                {service.technologies.join(' · ')}
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-2.5">
                {t.idealForTitle}
              </h4>
              <p className="text-sm leading-relaxed text-[#A8B5C7]">
                {service.idealFor.join(' · ')}
              </p>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="tawarli-btn-secondary min-h-[44px] px-5 py-2 text-sm font-medium"
            >
              {t.close}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartProject(service.id);
              }}
              className="tawarli-btn-primary min-h-[44px] px-5.5 py-2 text-sm"
            >
              <span>{t.startAction}</span>
              <ArrowUpRight className="w-4 h-4 tawarli-arrow rtl:-scale-x-100" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

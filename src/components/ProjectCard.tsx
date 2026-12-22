import { ArrowUpRight, ExternalLink, Monitor } from 'lucide-react';
import type { Language, ProjectItem } from '../types/site';

interface ProjectCardProps {
  project: ProjectItem;
  language: Language;
  demoTag: string;
  viewDetailsLabel: string;
  livePreviewLabel: string;
  hasFailedImage: boolean;
  onImageError: (projectId: string) => void;
  onOpenDetails: (project: ProjectItem) => void;
  revealDelayMs: number;
  isVisible: boolean;
}

/**
 * Reusable data-driven project card supporting image zoom, glowing border,
 * technologies list, optional live URL link, and details modal trigger.
 */
export function ProjectCard({
  project,
  language,
  demoTag,
  viewDetailsLabel,
  livePreviewLabel,
  hasFailedImage,
  onImageError,
  onOpenDetails,
  revealDelayMs,
  isVisible,
}: ProjectCardProps) {
  return (
    <article
      style={{ transitionDelay: isVisible ? `${revealDelayMs}ms` : '0ms' }}
      className={`group tawarli-glass-interactive tawarli-reveal rounded-xl overflow-hidden flex flex-col ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="tawarli-project-media aspect-[16/9]">
        {!hasFailedImage ? (
          <img
            src={project.image}
            alt={project.imageAlt[language]}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => onImageError(project.id)}
            className="tawarli-project-img w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#061225] via-[#0a1930] to-[#030712] flex flex-col items-center justify-center p-6 text-center">
            <Monitor className="w-8 h-8 text-[#00D5FF] mb-2" />
            <span className="font-display text-sm font-semibold text-white">
              {project.title[language]}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061225]/70 via-transparent to-transparent" />
      </div>

      <div className="p-6 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#A8B5C7] mb-2.5">
            <span className="text-[#00D5FF] font-medium">
              {project.categoryLabel[language]}
            </span>
            {project.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span>{demoTag}</span>
              </>
            )}
          </div>

          <h3 className="font-display text-xl font-semibold text-white tracking-tight">
            {project.title[language]}
          </h3>

          <p className="mt-2.5 text-[0.92rem] leading-[1.62] text-[#A8B5C7]">
            {project.shortDescription[language]}
          </p>

          {/* Clean unboxed technologies / services used */}
          <p className="mt-4 text-xs text-[#A8B5C7]/90 leading-relaxed">
            {project.technologies.join(' · ')}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenDetails(project)}
            className="tawarli-link-cta inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-[#00D5FF] transition-colors cursor-pointer active:scale-[0.97]"
          >
            <span>{viewDetailsLabel}</span>
            <ArrowUpRight className="w-4 h-4 text-[#00D5FF] tawarli-arrow rtl:-scale-x-100" />
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tawarli-social-link text-xs font-medium text-[#00D5FF] hover:text-white"
            >
              <span>{livePreviewLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

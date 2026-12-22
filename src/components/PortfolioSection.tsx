import { useMemo, useState } from 'react';
import { PROJECTS } from '../data/projects';
import type { TranslationContent } from '../data/translations';
import { useInViewReveal } from '../hooks/useInViewReveal';
import type { Language, ProjectCategory, ProjectItem, ServiceId } from '../types/site';
import { ProjectCard } from './ProjectCard';
import { ProjectModal } from './ProjectModal';

interface PortfolioSectionProps {
  language: Language;
  t: TranslationContent['portfolio'];
  projects?: ProjectItem[];
  onRequestSimilar: (serviceId: ServiceId) => void;
}

export function PortfolioSection({
  language,
  t,
  projects = PROJECTS,
  onRequestSimilar,
}: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const { ref: gridRef, isVisible: gridVisible } = useInViewReveal<HTMLDivElement>({
    threshold: 0.08,
  });

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return projects;
    return projects.filter((project) => project.category === activeCategory);
  }, [activeCategory, projects]);

  const handleImageError = (projectId: string) => {
    setFailedImages((prev) => ({ ...prev, [projectId]: true }));
  };

  return (
    <section
      id="projects"
      className="relative py-20 lg:py-28 bg-gradient-to-b from-[#030712] via-[#061225]/50 to-[#030712] border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[0.8125rem] font-medium text-[#00D5FF] tracking-[0.04em] mb-4">
              {t.kicker}
            </p>
            <h2 className="font-display font-bold leading-[1.08] tracking-[-0.02em] text-[clamp(1.9rem,3.4vw,2.9rem)] text-white">
              {t.title}
            </h2>
            <p className="mt-4 text-[0.98rem] leading-[1.68] text-[#A8B5C7]">
              {t.subtitle}
            </p>
          </div>

          <p className="text-xs text-[#A8B5C7] max-w-xs leading-relaxed">
            {t.demoNotice}
          </p>
        </div>

        {/* Category filter controls: All / Websites / Marketing / Design / E-commerce / Applications */}
        <div
          className="mt-10 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter projects by category"
        >
          {t.categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className="tawarli-filter-btn min-h-[38px] px-4 py-1.5 text-xs sm:text-[0.82rem]"
                aria-pressed={active}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Reusable data-driven project grid */}
        <div
          ref={gridRef}
          className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                language={language}
                demoTag={t.demoTag}
                viewDetailsLabel={t.viewProject}
                livePreviewLabel={t.livePreview}
                hasFailedImage={Boolean(failedImages[project.id])}
                onImageError={handleImageError}
                onOpenDetails={setSelectedProject}
                revealDelayMs={Math.min(index * 70, 350)}
                isVisible={gridVisible}
              />
            ))
          ) : (
            <div className="md:col-span-2 lg:col-span-3 tawarli-glass rounded-xl p-10 text-center text-sm text-[#A8B5C7]">
              {t.emptyCategory}
            </div>
          )}
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        language={language}
        t={t.modal}
        demoTag={t.demoTag}
        onClose={() => setSelectedProject(null)}
        onRequestSimilar={onRequestSimilar}
      />
    </section>
  );
}

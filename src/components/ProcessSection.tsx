import type { TranslationContent } from '../data/translations';

interface ProcessSectionProps {
  t: TranslationContent['process'];
}

export function ProcessSection({ t }: ProcessSectionProps) {
  return (
    <section
      id="process"
      className="relative py-20 lg:py-28 bg-[#030712] border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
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

        <div className="mt-14 relative">
          {/* Luminous connecting line on desktop */}
          <div
            className="hidden lg:block absolute top-6 inset-x-0 h-px bg-gradient-to-r from-[#087BFF]/10 via-[#00D5FF]/55 to-[#087BFF]/10"
            aria-hidden="true"
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 relative">
            {t.steps.map((step) => (
              <div key={step.index} className="group flex flex-col">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-lg bg-[#061225] border border-[#087BFF]/45 group-hover:border-[#00D5FF] flex items-center justify-center font-mono text-sm font-medium text-[#00D5FF] tabular-nums transition-colors relative z-10">
                    {step.index}
                  </div>
                  <div
                    className="h-px flex-1 bg-white/[0.08] lg:hidden"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="font-display text-xl font-semibold text-white tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-[0.93rem] leading-[1.65] text-[#A8B5C7]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

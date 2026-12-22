import type { TranslationContent } from '../data/translations';

interface AboutSectionProps {
  t: TranslationContent['about'];
}

export function AboutSection({ t }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="relative py-20 lg:py-28 bg-[#030712] border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6">
            <p className="text-[0.8125rem] font-medium text-[#00D5FF] tracking-[0.04em] mb-4">
              {t.kicker}
            </p>
            <h2 className="font-display font-bold leading-[1.08] tracking-[-0.02em] text-[clamp(1.9rem,3.4vw,3rem)] text-white">
              <span className="block">{t.titleLine1}</span>
              <span className="block text-[#A8B5C7] mt-1">{t.titleLine2}</span>
            </h2>
          </div>

          <div className="lg:col-span-6 lg:pt-8 space-y-5 text-[1rem] sm:text-[1.06rem] leading-[1.72] text-[#A8B5C7]">
            <p className="text-white/90">{t.description1}</p>
            <p>{t.description2}</p>
          </div>
        </div>

        {/* Three guiding pillars — clean hairline architectural matrix */}
        <div className="mt-14 lg:mt-18 grid md:grid-cols-3 border-t border-white/[0.1]">
          {t.pillars.map((pillar, index) => (
            <div
              key={pillar.word}
              className={`py-8 md:py-10 ${
                index > 0 ? 'md:border-s md:border-white/[0.08] md:ps-8' : ''
              } ${index < t.pillars.length - 1 ? 'md:pe-8 border-b md:border-b-0 border-white/[0.08]' : ''}`}
            >
              <span className="font-mono text-xs text-[#00D5FF] tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 font-display text-2xl font-semibold text-white tracking-tight">
                {pillar.word}
              </h3>
              <p className="mt-2.5 text-[0.94rem] leading-[1.65] text-[#A8B5C7]">
                {pillar.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

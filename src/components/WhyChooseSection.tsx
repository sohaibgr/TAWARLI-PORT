import type { TranslationContent } from '../data/translations';

interface WhyChooseSectionProps {
  t: TranslationContent['whyChoose'];
}

export function WhyChooseSection({ t }: WhyChooseSectionProps) {
  return (
    <section
      id="why-tawarli"
      className="relative py-20 lg:py-28 bg-[#030712] border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-end mb-14">
          <div className="lg:col-span-7">
            <p className="text-[0.8125rem] font-medium text-[#00D5FF] tracking-[0.04em] mb-4">
              {t.kicker}
            </p>
            <h2 className="font-display font-bold leading-[1.08] tracking-[-0.02em] text-[clamp(1.9rem,3.4vw,2.9rem)] text-white">
              {t.title}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[0.98rem] leading-[1.68] text-[#A8B5C7]">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 border-t border-white/[0.1]">
          {t.items.map((item) => (
            <div
              key={item.index}
              className="py-8 border-b border-white/[0.08] flex flex-col gap-3"
            >
              <span className="font-mono text-xs text-[#00D5FF] tabular-nums">
                {item.index}
              </span>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-white">
                {item.title}
              </h3>
              <p className="text-[0.93rem] leading-[1.65] text-[#A8B5C7]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

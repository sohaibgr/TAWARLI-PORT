import { type MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Code2,
  Megaphone,
  Palette,
  Package,
  ShoppingBag,
  Smartphone,
  TrendingUp,
} from 'lucide-react';
import type { TranslationContent } from '../data/translations';
import { useInViewReveal } from '../hooks/useInViewReveal';
import type { ServiceId, ServiceItem } from '../types/site';
import { ServiceModal } from './ServiceModal';

interface ServicesSectionProps {
  t: TranslationContent['services'];
  onSelectService: (serviceId: ServiceId) => void;
}

const SERVICE_ICONS: Record<ServiceId, typeof Code2> = {
  web: Code2,
  marketing: TrendingUp,
  design: Palette,
  'media-buying': Megaphone,
  ecommerce: ShoppingBag,
  mobile: Smartphone,
  'digital-products': Package,
};

interface ServiceCardProps {
  service: ServiceItem;
  isFeatured: boolean;
  discoverLabel: string;
  revealDelayMs: number;
  isVisible: boolean;
  canTiltRef: React.RefObject<boolean>;
  onDiscover: (service: ServiceItem) => void;
}

function ServiceCard({
  service,
  isFeatured,
  discoverLabel,
  revealDelayMs,
  isVisible,
  canTiltRef,
  onDiscover,
}: ServiceCardProps) {
  const Icon = SERVICE_ICONS[service.id];
  const cardRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (!canTiltRef.current || !cardRef.current) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = window.requestAnimationFrame(() => {
        const node = cardRef.current;
        if (!node) return;
        node.style.setProperty('--sc-rx', `${(x * 5).toFixed(2)}deg`);
        node.style.setProperty('--sc-ry', `${(y * -4).toFixed(2)}deg`);
      });
    },
    [canTiltRef]
  );

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    const node = cardRef.current;
    if (!node) return;
    node.style.setProperty('--sc-rx', '0deg');
    node.style.setProperty('--sc-ry', '0deg');
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transitionDelay: isVisible ? `${revealDelayMs}ms` : '0ms' }}
      className={`group tawarli-glass tawarli-service-card-3d tawarli-reveal rounded-xl p-7 flex flex-col justify-between ${
        isVisible ? 'is-visible' : ''
      } ${isFeatured ? 'lg:col-span-2' : ''}`}
    >
      <div>
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#087BFF]/14 border border-[#087BFF]/38 flex items-center justify-center text-[#00D5FF] group-hover:bg-[#087BFF]/24 group-hover:border-[#00D5FF]/70 group-hover:shadow-[0_0_20px_-6px_rgba(0,213,255,0.55)] transition-all duration-200">
            <Icon className="w-5 h-5" />
          </div>
          <span className="font-mono text-xs text-[#A8B5C7] tabular-nums">
            {service.index}
          </span>
        </div>

        <h3 className="font-display text-xl sm:text-[1.35rem] font-semibold text-white tracking-tight">
          {service.title}
        </h3>

        <p className="mt-3 text-[0.94rem] leading-[1.65] text-[#A8B5C7] max-w-xl">
          {service.description}
        </p>

        {/* Clean unboxed metadata separated by typographic dots */}
        <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A8B5C7]/90">
          {service.deliverables.map((item, i) => (
            <span key={item} className="inline-flex items-center gap-2.5">
              {i > 0 && (
                <span className="text-[#087BFF]" aria-hidden="true">
                  ·
                </span>
              )}
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-7 pt-5 border-t border-white/[0.08]">
        <button
          type="button"
          onClick={() => onDiscover(service)}
          className="tawarli-btn-secondary min-h-[42px] px-4.5 py-2 text-[0.84rem] font-medium"
        >
          <span>{discoverLabel}</span>
          <ArrowUpRight className="w-4 h-4 text-[#00D5FF] tawarli-arrow rtl:-scale-x-100" />
        </button>
      </div>
    </article>
  );
}

export function ServicesSection({ t, onSelectService }: ServicesSectionProps) {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const { ref: gridRef, isVisible: gridVisible } = useInViewReveal<HTMLDivElement>({
    threshold: 0.08,
  });
  const canTiltRef = useRef(false);

  useEffect(() => {
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const update = () => {
      canTiltRef.current = Boolean(finePointer?.matches && !reducedMotion?.matches);
    };
    update();
    finePointer?.addEventListener('change', update);
    reducedMotion?.addEventListener('change', update);
    return () => {
      finePointer?.removeEventListener('change', update);
      reducedMotion?.removeEventListener('change', update);
    };
  }, []);

  const ActiveIcon = selectedService ? SERVICE_ICONS[selectedService.id] : Code2;

  return (
    <section
      id="services"
      className="relative py-20 lg:py-28 bg-gradient-to-b from-[#030712] via-[#061225]/55 to-[#030712] border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-[0.8125rem] font-medium text-[#00D5FF] tracking-[0.04em] mb-4">
            {t.kicker}
          </p>
          <h2 className="font-display font-bold leading-[1.08] tracking-[-0.02em] text-[clamp(1.9rem,3.4vw,2.9rem)] text-white">
            {t.title}
          </h2>
          <p className="mt-4 text-[1rem] leading-[1.68] text-[#A8B5C7]">
            {t.subtitle}
          </p>
        </div>

        {/* Asymmetric bento layout with subtle 3D tilt hover for all 7 services */}
        <div
          ref={gridRef}
          className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {t.items.map((service, idx) => (
            <ServiceCard
              key={service.id}
              service={service}
              isFeatured={idx === 0}
              discoverLabel={t.discoverAction}
              revealDelayMs={Math.min(idx * 65, 390)}
              isVisible={gridVisible}
              canTiltRef={canTiltRef}
              onDiscover={setSelectedService}
            />
          ))}
        </div>
      </div>

      <ServiceModal
        service={selectedService}
        icon={<ActiveIcon className="w-6 h-6" />}
        t={t.modal}
        onClose={() => setSelectedService(null)}
        onStartProject={onSelectService}
      />
    </section>
  );
}

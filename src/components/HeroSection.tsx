import { type MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Mail, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { TranslationContent } from '../data/translations';
import { getMailtoDirectHref, getWhatsAppDirectHref } from '../services/contactService';
import { TawarliMark } from './TawarliLogo';
import { WhatsAppIcon } from './WhatsAppIcon';

interface HeroSectionProps {
  t: TranslationContent['hero'];
  brandName?: string;
  tagline?: string;
  secondarySlogan?: string;
  heroImage?: string;
  contact?: {
    email: string;
    whatsappDigits: string;
    whatsappDisplay: string;
  };
  onStartProject: () => void;
}

export function HeroSection({
  t,
  brandName = SITE_CONFIG.brandName,
  tagline = SITE_CONFIG.tagline,
  secondarySlogan = SITE_CONFIG.secondarySlogan,
  heroImage = SITE_CONFIG.brandHeroImage,
  contact,
  onStartProject,
}: HeroSectionProps) {
  const activeEmail = contact?.email || SITE_CONFIG.contact.email;
  const activeWhatsappDisplay = contact?.whatsappDisplay || SITE_CONFIG.contact.whatsappDisplay;
  const [imageError, setImageError] = useState(false);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const canParallaxRef = useRef(false);

  useEffect(() => {
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const updateCapability = () => {
      canParallaxRef.current = Boolean(finePointer?.matches && !reducedMotion?.matches);
    };
    updateCapability();
    finePointer?.addEventListener('change', updateCapability);
    reducedMotion?.addEventListener('change', updateCapability);
    return () => {
      finePointer?.removeEventListener('change', updateCapability);
      reducedMotion?.removeEventListener('change', updateCapability);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = useCallback((event: MouseEvent<HTMLElement>) => {
    if (!canParallaxRef.current || !parallaxRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      const node = parallaxRef.current;
      if (!node) return;
      node.style.setProperty('--px-tx', `${(x * -10).toFixed(2)}px`);
      node.style.setProperty('--px-ty', `${(y * -8).toFixed(2)}px`);
      node.style.setProperty('--px-rx', `${(x * 2.4).toFixed(2)}deg`);
      node.style.setProperty('--px-ry', `${(y * -2).toFixed(2)}deg`);
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    const node = parallaxRef.current;
    if (!node) return;
    node.style.setProperty('--px-tx', '0px');
    node.style.setProperty('--px-ty', '0px');
    node.style.setProperty('--px-rx', '0deg');
    node.style.setProperty('--px-ry', '0deg');
  }, []);

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen flex flex-col justify-between pt-[72px] overflow-x-clip bg-[#030712]"
    >
      {/* Atmospheric architectural lighting matching the TAWARLI studio wall */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 tawarli-grid-bg opacity-45 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_30%,#000_25%,transparent_100%)]" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[960px] h-[520px] rounded-full bg-[#087BFF]/18 blur-[130px]" />
        <div className="absolute top-[28%] right-[-8%] w-[520px] h-[520px] rounded-full bg-[#00D5FF]/10 blur-[120px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#030712] to-transparent" />
      </div>

      {/* Main split composition */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16 flex-1 flex items-center">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
          {/* Copy column */}
          <div className="lg:col-span-5 flex flex-col items-start text-start">
            <p className="text-[0.8125rem] font-medium text-[#00D5FF] tracking-[0.04em] mb-5">
              {t.kicker}
            </p>

            <h1 className="font-display font-bold leading-[1.03] tracking-[-0.025em] text-[clamp(2.5rem,4.8vw,4.35rem)]">
              <span className="block text-white">{t.headlineLine1}</span>
              <span className="block bg-gradient-to-r from-[#00D5FF] via-[#3AA0FF] to-[#087BFF] bg-clip-text text-transparent">
                {t.headlineLine2}
              </span>
            </h1>

            <p className="mt-5 font-display text-lg sm:text-xl font-semibold tracking-[0.015em] text-white/95">
              {t.subheadline}
            </p>

            <p className="mt-4 text-[0.98rem] sm:text-[1.04rem] leading-[1.68] text-[#A8B5C7] max-w-xl">
              {t.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onStartProject}
                className="tawarli-btn-primary min-h-[48px] px-6.5 py-3 text-[0.92rem]"
              >
                <span>{t.ctaStart}</span>
                <ArrowUpRight className="w-4 h-4 tawarli-arrow rtl:-scale-x-100" />
              </button>

              <a
                href="#services"
                className="tawarli-btn-secondary min-h-[48px] px-6.5 py-3 text-[0.92rem] font-medium"
              >
                {t.ctaServices}
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm">
              <a
                href={getWhatsAppDirectHref(contact?.whatsappDigits)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#25D366] hover:text-white font-medium transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span dir="ltr">WhatsApp · {activeWhatsappDisplay}</span>
              </a>
              <span className="text-white/20 hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <a
                href={getMailtoDirectHref(activeEmail)}
                className="tawarli-social-link gap-2 whitespace-nowrap"
              >
                <Mail className="w-4 h-4 text-[#00D5FF] shrink-0" />
                <span>{activeEmail}</span>
              </a>
            </div>
          </div>

          {/* Official TAWARLI studio brand wall frame */}
          <div className="lg:col-span-7 w-full">
            <div ref={parallaxRef} className="tawarli-hero-parallax relative">
              {/* Soft breathing electric-blue ambient glow */}
              <div
                className="pointer-events-none absolute -inset-5 sm:-inset-8 rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(8,123,255,0.42)_0%,rgba(0,213,255,0.16)_45%,transparent_72%)] blur-2xl tawarli-ambient-glow"
                aria-hidden="true"
              />

              <div className="relative animate-tawarli-float">
                <div
                  className="pointer-events-none absolute -inset-[1px] rounded-xl bg-gradient-to-br from-[#00D5FF]/65 via-[#087BFF]/25 to-white/10"
                  aria-hidden="true"
                />
                <div className="relative rounded-xl overflow-hidden bg-[#061225] tawarli-edge-glow">
                  {!imageError ? (
                    <img
                      src={heroImage}
                      alt={`${brandName} official studio brand identity showing electric blue lighting, tagline ${tagline}`}
                      className="w-full h-auto aspect-[16/9] object-cover block"
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <div className="w-full aspect-[16/9] bg-gradient-to-br from-[#061225] via-[#030712] to-[#0a1930] flex flex-col items-center justify-center p-8 text-center">
                      <TawarliMark className="w-16 h-14 mb-4" />
                      <p className="font-display text-2xl font-bold tracking-wider text-white">
                        {brandName}
                      </p>
                      <p className="text-sm text-[#00D5FF] mt-1">{tagline}</p>
                      <Sparkles className="w-4 h-4 text-[#A8B5C7] mt-4" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <p className="mt-3 text-xs text-[#A8B5C7] flex items-center justify-between gap-4 px-1">
                  <span>{t.studioCaption}</span>
                  <span className="font-mono text-[#00D5FF]/90 hidden sm:inline">
                    {secondarySlogan}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clean bottom horizon rule */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pb-7 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
        <span className="font-display text-xs sm:text-sm font-medium tracking-[0.18em] text-[#A8B5C7]">
          {secondarySlogan}
        </span>

        <a
          href="#about"
          className="group inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#A8B5C7] hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <span>{t.scrollHint}</span>
          <ArrowDown className="w-4 h-4 text-[#00D5FF] transition-transform duration-200 group-hover:translate-y-1" />
        </a>
      </div>
    </section>
  );
}

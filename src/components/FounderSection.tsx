import { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpenCheck,
  Briefcase,
  Calendar,
  Eye,
  GraduationCap,
  Rocket,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { type CertificationItem, FOUNDER_CERTIFICATIONS } from '../data/certifications';
import {
  type AcademicQualification,
  type EntrepreneurialVenture,
  FOUNDER_ACADEMIC_QUALIFICATIONS,
  FOUNDER_ENTREPRENEURIAL_EXPERIENCE,
} from '../data/founder';
import type { TranslationContent } from '../data/translations';
import { useInViewReveal } from '../hooks/useInViewReveal';
import type { Language } from '../types/site';
import { CertificateModal } from './CertificateModal';
import { SocialLinksGroup } from './SocialIcons';
import { TawarliMark } from './TawarliLogo';

function AcademicIcon({ kind }: { kind: AcademicQualification['icon'] }) {
  if (kind === 'auditing') return <BookOpenCheck className="w-5 h-5" />;
  if (kind === 'startup') return <Rocket className="w-5 h-5" />;
  return <GraduationCap className="w-5 h-5" />;
}

function VentureIcon({ kind }: { kind: EntrepreneurialVenture['icon'] }) {
  if (kind === 'tawarli') return <TawarliMark className="w-7 h-6" />;
  return <ShieldCheck className="w-6 h-6 text-[#00D5FF]" />;
}

interface FounderSectionProps {
  language: Language;
  t: TranslationContent['founder'];
  founderNameEn?: string;
  founderNameAr?: string;
  portraitUrl?: string;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
  };
  qualifications?: AcademicQualification[];
  certifications?: CertificationItem[];
  ventures?: EntrepreneurialVenture[];
  onStartProject: () => void;
}

export function FounderSection({
  language,
  t,
  founderNameEn = SITE_CONFIG.founderNameEn,
  founderNameAr = SITE_CONFIG.founderNameAr,
  portraitUrl = '',
  socialLinks,
  qualifications = FOUNDER_ACADEMIC_QUALIFICATIONS,
  certifications = FOUNDER_CERTIFICATIONS,
  ventures = FOUNDER_ENTREPRENEURIAL_EXPERIENCE,
  onStartProject,
}: FounderSectionProps) {
  const [activeCertificate, setActiveCertificate] = useState<CertificationItem | null>(null);

  const { ref: portraitRevealRef, isVisible: portraitVisible } = useInViewReveal<HTMLDivElement>({
    threshold: 0.16,
  });
  const { ref: academicRevealRef, isVisible: academicVisible } = useInViewReveal<HTMLDivElement>({
    threshold: 0.12,
  });
  const { ref: certsRevealRef, isVisible: certsVisible } = useInViewReveal<HTMLDivElement>({
    threshold: 0.12,
  });
  const { ref: experienceRevealRef, isVisible: experienceVisible } =
    useInViewReveal<HTMLDivElement>({
      threshold: 0.12,
    });

  const primaryName = language === 'ar' ? founderNameAr : founderNameEn;
  const companionName = language === 'ar' ? founderNameEn : founderNameAr;

  return (
    <section
      id="founder"
      className="relative py-20 lg:py-28 bg-gradient-to-b from-[#030712] via-[#061225]/70 to-[#030712] border-t border-white/[0.06] overflow-x-clip"
    >
      <div
        className="pointer-events-none absolute top-1/3 left-[18%] -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#087BFF]/14 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Read-only Authentic Portrait Frame (managed solely by Admin Dashboard) */}
          <div
            ref={portraitRevealRef}
            className={`lg:col-span-5 relative tawarli-reveal ${portraitVisible ? 'is-visible' : ''}`}
          >
            <div
              className="pointer-events-none absolute -inset-4 sm:-inset-6 rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(8,123,255,0.34)_0%,rgba(0,213,255,0.1)_50%,transparent_76%)] blur-2xl tawarli-ambient-glow-soft"
              aria-hidden="true"
            />
            <div className="relative rounded-xl p-[1px] bg-gradient-to-br from-[#00D5FF]/55 via-[#087BFF]/25 to-white/10">
              <div className="relative rounded-[11px] overflow-hidden bg-[#061225] aspect-[4/5] flex flex-col">
                {portraitUrl ? (
                  <>
                    <img
                      src={portraitUrl}
                      alt={`${founderNameEn} — ${t.position}`}
                      className="w-full h-full object-cover object-top"
                      referrerPolicy="no-referrer"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#030712]/90 via-[#030712]/40 to-transparent" />
                    <div className="absolute bottom-4 inset-x-4">
                      <p className="font-display text-lg font-bold text-white tracking-wide">
                        {primaryName}
                      </p>
                      <p className="text-xs text-[#00D5FF] font-medium">
                        {t.position}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="relative flex-1 flex flex-col items-center justify-center text-center p-8 bg-gradient-to-b from-[#081730] via-[#061225] to-[#030712]">
                    <div
                      className="pointer-events-none absolute inset-0 tawarli-grid-bg opacity-35"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 flex flex-col items-center max-w-xs">
                      <div className="w-24 h-24 rounded-2xl bg-[#030712]/70 border border-[#087BFF]/45 flex items-center justify-center mb-6 shadow-[0_0_40px_-10px_rgba(8,123,255,0.65)]">
                        <TawarliMark className="w-14 h-12" />
                      </div>
                      <h3 className="font-display text-2xl font-bold text-white">
                        {primaryName}
                      </h3>
                      <p dir={language === 'ar' ? 'ltr' : 'rtl'} className="mt-1 text-base font-medium text-[#00D5FF]">
                        {companionName}
                      </p>
                      <p className="mt-3 text-xs tracking-[0.12em] uppercase text-[#A8B5C7]">
                        {t.position}
                      </p>
                    </div>

                    <div className="relative z-10 mt-auto pt-6 w-full border-t border-white/[0.08] flex items-center justify-between text-start">
                      <span className="font-display text-xs font-semibold text-white/90 tracking-wide">
                        {SITE_CONFIG.tagline}
                      </span>
                      <span className="font-mono text-xs text-[#A8B5C7]">
                        {SITE_CONFIG.brandName}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Founder narrative column */}
          <div className="lg:col-span-7 flex flex-col items-start text-start">
            <p className="text-[0.8125rem] font-medium text-[#00D5FF] tracking-[0.04em] mb-4">
              {t.kicker}
            </p>

            <h2 className="font-display font-bold leading-[1.06] tracking-[-0.02em] text-[clamp(2rem,3.8vw,3.3rem)] text-white">
              {t.headline}
            </h2>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
              <span className="font-display font-semibold text-white tracking-wide">
                {primaryName}
              </span>
              <span className="text-white/30" aria-hidden="true">
                |
              </span>
              <span
                dir={language === 'ar' ? 'ltr' : 'rtl'}
                className="font-medium text-white/85"
              >
                {companionName}
              </span>
              <span className="text-[#087BFF]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#00D5FF] font-medium">{t.position}</span>
            </div>

            <div className="mt-6 space-y-4 text-[1rem] sm:text-[1.06rem] leading-[1.72] text-[#A8B5C7] max-w-2xl">
              <p className="text-white/90">{t.description1}</p>
              <p>{t.description2}</p>
            </div>

            <div className="mt-9 pt-7 border-t border-white/[0.08] w-full flex flex-wrap items-center justify-between gap-5">
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-display text-sm font-semibold tracking-[0.14em] text-[#A8B5C7]">
                  {SITE_CONFIG.tagline}
                </span>
                <SocialLinksGroup compact socialLinks={socialLinks} />
              </div>

              <button
                type="button"
                onClick={onStartProject}
                className="tawarli-btn-secondary min-h-[46px] px-5.5 py-2.5 text-sm"
              >
                <span>{t.connectCta}</span>
                <ArrowUpRight className="w-4 h-4 text-[#00D5FF] tawarli-arrow rtl:-scale-x-100" />
              </button>
            </div>
          </div>
        </div>

        {/* 1. Academic Qualifications Subsection (Text-only cards — no images or View Certificate buttons) */}
        <div
          ref={academicRevealRef}
          className={`mt-20 pt-14 border-t border-white/[0.08] tawarli-reveal ${
            academicVisible ? 'is-visible' : ''
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-9">
            <div>
              <p className="inline-flex items-center gap-2 text-[0.8125rem] font-medium text-[#00D5FF] tracking-[0.04em] mb-2">
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>{t.academic.kicker}</span>
              </p>
              <h3 className="font-display text-2xl sm:text-[2rem] font-bold text-white tracking-tight">
                {t.academic.title}
              </h3>
            </div>
            <p className="text-sm text-[#A8B5C7] max-w-md leading-relaxed">
              {t.academic.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {qualifications.map((degree, idx) => (
              <article
                key={degree.id}
                style={{ transitionDelay: `${idx * 70}ms` }}
                className={`group tawarli-glass-interactive rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-5 tawarli-reveal ${
                  academicVisible ? 'is-visible' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0a2144] via-[#061225] to-[#030712] border border-[#00D5FF]/35 text-[#00D5FF] flex items-center justify-center shadow-[0_0_24px_-12px_rgba(0,213,255,0.55)] transition-transform duration-300 group-hover:scale-105">
                      <AcademicIcon kind={degree.icon} />
                    </div>
                    <span className="font-mono text-xs text-[#00D5FF]/80 tracking-[0.14em]">
                      {degree.index}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-[#00D5FF] tracking-[0.04em] mb-2">
                    {degree.levelLabel[language]}
                  </p>

                  {language === 'ar' ? (
                    <>
                      <h4 className="font-arabic text-xl font-bold text-white leading-snug">
                        {degree.titleAr}
                      </h4>
                      <p dir="ltr" className="mt-2.5 text-sm font-medium text-[#A8B5C7] leading-relaxed text-start">
                        {degree.titleEn}
                      </p>
                    </>
                  ) : language === 'fr' ? (
                    <>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                        {degree.titleFr}
                      </h4>
                      <p dir="rtl" className="mt-2.5 font-arabic text-base font-medium text-white/80 leading-relaxed text-start">
                        {degree.titleAr}
                      </p>
                      <p className="mt-1 text-xs text-[#A8B5C7]">
                        {degree.titleEn}
                      </p>
                    </>
                  ) : (
                    <>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                        {degree.titleEn}
                      </h4>
                      <p dir="rtl" className="mt-2.5 font-arabic text-base font-medium text-[#A8B5C7] leading-relaxed text-start">
                        {degree.titleAr}
                      </p>
                    </>
                  )}
                </div>

                <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-[0.75rem] text-[#A8B5C7]/80">
                  <span>{primaryName}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00D5FF]/70 shadow-[0_0_8px_rgba(0,213,255,0.85)]" aria-hidden="true" />
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* 2. Professional Certifications Subsection */}
        <div
          ref={certsRevealRef}
          className={`mt-16 pt-14 border-t border-white/[0.08] tawarli-reveal ${
            certsVisible ? 'is-visible' : ''
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-9">
            <div>
              <p className="inline-flex items-center gap-2 text-[0.8125rem] font-medium text-[#00D5FF] tracking-[0.04em] mb-2">
                <Award className="w-4 h-4 shrink-0" />
                <span>{t.certifications.kicker}</span>
              </p>
              <h3 className="font-display text-2xl sm:text-[2rem] font-bold text-white tracking-tight">
                {t.certifications.title}
              </h3>
            </div>
            <p className="text-sm text-[#A8B5C7] max-w-md leading-relaxed">
              {t.certifications.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {certifications.map((cert) => (
              <article
                key={cert.id}
                className="group tawarli-glass-interactive rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-7"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-6 min-w-0">
                  <div className="w-full sm:w-28 h-24 rounded-xl bg-gradient-to-br from-[#0a2144] via-[#061225] to-[#030712] border border-[#00D5FF]/35 flex flex-col items-center justify-center shrink-0 px-3 text-center shadow-[0_0_24px_-12px_rgba(0,213,255,0.55)] overflow-hidden">
                    {cert.image ? (
                      <img
                        src={cert.image}
                        alt={`${cert.organization} — ${cert.titleEn}`}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <>
                        <span className="font-display text-sm font-bold tracking-[0.08em] text-white">
                          {cert.organizationMark}
                        </span>
                        <span className="mt-1 text-[10px] font-medium tracking-[0.06em] text-[#00D5FF]">
                          HP Foundation
                        </span>
                      </>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#00D5FF] font-medium mb-2">
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      <span>{cert.organization}</span>
                    </div>

                    <h4
                      dir="rtl"
                      className="font-arabic text-xl sm:text-2xl font-bold text-white leading-snug text-start"
                    >
                      {cert.titleAr}
                    </h4>
                    <p className="mt-1 font-display text-base sm:text-lg font-semibold text-white/90">
                      {cert.titleEn}
                    </p>
                    <p className="text-sm text-[#A8B5C7]">
                      {cert.titleFr}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[0.82rem] text-[#A8B5C7]">
                      <span className="inline-flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-[#00D5FF] shrink-0" />
                        <span>
                          {t.certifications.holderLabel}:{' '}
                          <strong className="font-medium text-white">
                            {cert.holder}
                          </strong>
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#00D5FF] shrink-0" />
                        <span>
                          {t.certifications.dateLabel}:{' '}
                          <strong className="font-medium text-white">
                            {cert.completionDate[language]}
                          </strong>
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 lg:self-center">
                  <button
                    type="button"
                    onClick={() => setActiveCertificate(cert)}
                    className="tawarli-btn-primary w-full sm:w-auto min-h-[46px] px-5.5 py-2.5 text-sm"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{t.certifications.viewCertificate}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* 3. Entrepreneurial Experience Subsection */}
        <div
          ref={experienceRevealRef}
          className={`mt-16 pt-14 border-t border-white/[0.08] tawarli-reveal ${
            experienceVisible ? 'is-visible' : ''
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-9">
            <div>
              <p className="inline-flex items-center gap-2 text-[0.8125rem] font-medium text-[#00D5FF] tracking-[0.04em] mb-2">
                <Briefcase className="w-4 h-4 shrink-0" />
                <span>{t.experience.kicker}</span>
              </p>
              <h3 className="font-display text-2xl sm:text-[2rem] font-bold text-white tracking-tight">
                {t.experience.title}
              </h3>
            </div>
            <p className="text-sm text-[#A8B5C7] max-w-md leading-relaxed">
              {t.experience.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ventures.map((venture, idx) => (
              <article
                key={venture.id}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className={`group tawarli-glass-interactive rounded-xl p-6 sm:p-8 flex flex-col gap-5 tawarli-reveal ${
                  experienceVisible ? 'is-visible' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#0a2144] via-[#061225] to-[#030712] border border-[#00D5FF]/35 flex items-center justify-center shrink-0 shadow-[0_0_24px_-12px_rgba(0,213,255,0.55)] transition-transform duration-300 group-hover:scale-105">
                    <VentureIcon kind={venture.icon} />
                  </div>
                  <span className="font-mono text-xs text-[#00D5FF]/80 tracking-[0.14em] pt-1">
                    {venture.index}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#00D5FF] tracking-[0.04em] mb-1.5">
                    {venture.roleLabel[language]}
                  </p>
                  <h4 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                    {language === 'ar'
                      ? venture.titleAr
                      : language === 'fr'
                        ? venture.titleFr
                        : venture.titleEn}
                  </h4>
                  {venture.ventureSubtitle && (
                    <p
                      dir="ltr"
                      className="mt-1 font-mono text-xs tracking-[0.08em] text-[#00D5FF]/85 text-start"
                    >
                      {venture.ventureName} · {venture.ventureSubtitle}
                    </p>
                  )}
                  <p className="mt-3.5 text-sm sm:text-[0.94rem] leading-[1.7] text-[#A8B5C7]">
                    {venture.description[language]}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      <CertificateModal
        certificate={activeCertificate}
        language={language}
        t={t.certifications}
        onClose={() => setActiveCertificate(null)}
      />
    </section>
  );
}

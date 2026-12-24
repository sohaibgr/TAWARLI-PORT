import { useCallback, useEffect, useMemo, useState } from 'react';
import { SITE_CONFIG } from '../config/site';
import { type CertificationItem, FOUNDER_CERTIFICATIONS } from '../data/certifications';
import {
  type AcademicQualification,
  type EntrepreneurialVenture,
  FOUNDER_ACADEMIC_QUALIFICATIONS,
  FOUNDER_ENTREPRENEURIAL_EXPERIENCE,
} from '../data/founder';
import { PROJECTS } from '../data/projects';
import { TRANSLATIONS, type TranslationContent } from '../data/translations';
import {
  cmsProjectToPublicProject,
  loadPublishedCmsSnapshot,
} from '../services/cmsService';
import type { CmsSnapshotData } from '../types/cms';
import type { Language, ProjectItem } from '../types/site';

export interface ResolvedSiteMeta {
  brandName: string;
  tagline: string;
  secondarySlogan: string;
  heroImage: string;
  founderNameEn: string;
  founderNameAr: string;
  portraitUrl: string;
  contact: {
    email: string;
    whatsappDigits: string;
    whatsappDisplay: string;
    location: string;
  };
  social: {
    facebook: string;
    instagram: string;
    linkedin: string;
  };
}

function pick(override: string | undefined, fallback: string): string {
  return override && override.trim() ? override : fallback;
}

export function usePublicContent(language: Language, enabled = true) {
  const [snapshot, setSnapshot] = useState<CmsSnapshotData | null>(null);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    try {
      const next = await loadPublishedCmsSnapshot();
      setSnapshot(next);
    } catch {
      // Keep bundled defaults gracefully when offline or before rules/docs are configured.
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    void refresh();
  }, [enabled, refresh]);

  const siteMeta = useMemo<ResolvedSiteMeta>(() => {
    const hp = snapshot?.homepage;
    const ct = snapshot?.contact;
    const fd = snapshot?.founder;
    return {
      brandName: pick(hp?.brandName, SITE_CONFIG.brandName),
      tagline: pick(hp?.tagline, SITE_CONFIG.tagline),
      secondarySlogan: pick(hp?.secondarySlogan, SITE_CONFIG.secondarySlogan),
      heroImage: pick(hp?.heroImage, SITE_CONFIG.brandHeroImage),
      founderNameEn: pick(fd?.founderNameEn, SITE_CONFIG.founderNameEn),
      founderNameAr: pick(fd?.founderNameAr, SITE_CONFIG.founderNameAr),
      portraitUrl: fd?.portraitUrl || '',
      contact: {
        email: pick(ct?.email, SITE_CONFIG.contact.email),
        whatsappDigits: pick(ct?.whatsappDigits, SITE_CONFIG.contact.whatsappDigits),
        whatsappDisplay: pick(ct?.whatsappDisplay, SITE_CONFIG.contact.whatsappDisplay),
        location: pick(ct?.location, SITE_CONFIG.contact.location),
      },
      social: {
        facebook: pick(ct?.facebook, SITE_CONFIG.social.facebook),
        instagram: pick(ct?.instagram, SITE_CONFIG.social.instagram),
        linkedin: pick(ct?.linkedin, SITE_CONFIG.social.linkedin),
      },
    };
  }, [snapshot]);

  const content = useMemo<TranslationContent>(() => {
    const base = TRANSLATIONS[language];
    const hp = snapshot?.homepage;
    const ct = snapshot?.contact;
    const fd = snapshot?.founder;
    const lb = snapshot?.labels;

    const mergedServices =
      snapshot && snapshot.services.length > 0
        ? snapshot.services.map((s) => ({
            id: s.id,
            index: s.index,
            title: s.locales[language].title,
            description: s.locales[language].description,
            deliverables: s.locales[language].deliverables,
            detailsOverview: s.locales[language].detailsOverview,
            technologies: s.locales[language].technologies,
            idealFor: s.locales[language].idealFor,
          }))
        : base.services.items;

    return {
      ...base,
      nav: {
        ...base.nav,
        home: pick(lb?.navHome?.[language], base.nav.home),
        about: pick(lb?.navAbout?.[language], base.nav.about),
        services: pick(lb?.navServices?.[language], base.nav.services),
        projects: pick(lb?.navProjects?.[language], base.nav.projects),
        founder: pick(lb?.navFounder?.[language], base.nav.founder),
        contact: pick(lb?.navContact?.[language], base.nav.contact),
        startProject: pick(lb?.navStartProject?.[language], base.nav.startProject),
      },
      hero: {
        ...base.hero,
        kicker: pick(hp?.kicker?.[language], base.hero.kicker),
        headlineLine1: pick(hp?.headlineLine1?.[language], base.hero.headlineLine1),
        headlineLine2: pick(hp?.headlineLine2?.[language], base.hero.headlineLine2),
        subheadline: pick(hp?.subheadline?.[language], base.hero.subheadline),
        description: pick(hp?.description?.[language], base.hero.description),
        ctaServices: pick(hp?.ctaServices?.[language], base.hero.ctaServices),
        ctaStart: pick(hp?.ctaStart?.[language], base.hero.ctaStart),
        studioCaption: pick(hp?.studioCaption?.[language], base.hero.studioCaption),
        scrollHint: pick(hp?.scrollHint?.[language], base.hero.scrollHint),
      },
      about: {
        ...base.about,
        kicker: pick(hp?.aboutKicker?.[language], base.about.kicker),
        titleLine1: pick(hp?.aboutTitleLine1?.[language], base.about.titleLine1),
        titleLine2: pick(hp?.aboutTitleLine2?.[language], base.about.titleLine2),
        description1: pick(hp?.aboutDescription1?.[language], base.about.description1),
        description2: pick(hp?.aboutDescription2?.[language], base.about.description2),
      },
      services: {
        ...base.services,
        kicker: pick(lb?.servicesKicker?.[language], base.services.kicker),
        title: pick(lb?.servicesTitle?.[language], base.services.title),
        subtitle: pick(lb?.servicesSubtitle?.[language], base.services.subtitle),
        items: mergedServices,
      },
      whyChoose: {
        ...base.whyChoose,
        kicker: pick(lb?.whyChooseKicker?.[language], base.whyChoose.kicker),
        title: pick(lb?.whyChooseTitle?.[language], base.whyChoose.title),
        subtitle: pick(lb?.whyChooseSubtitle?.[language], base.whyChoose.subtitle),
      },
      portfolio: {
        ...base.portfolio,
        kicker: pick(lb?.portfolioKicker?.[language], base.portfolio.kicker),
        title: pick(lb?.portfolioTitle?.[language], base.portfolio.title),
        subtitle: pick(lb?.portfolioSubtitle?.[language], base.portfolio.subtitle),
        demoNotice: pick(lb?.portfolioDemoNotice?.[language], base.portfolio.demoNotice),
      },
      process: {
        ...base.process,
        kicker: pick(lb?.processKicker?.[language], base.process.kicker),
        title: pick(lb?.processTitle?.[language], base.process.title),
        subtitle: pick(lb?.processSubtitle?.[language], base.process.subtitle),
      },
      founder: {
        ...base.founder,
        kicker: pick(fd?.kicker?.[language], base.founder.kicker),
        position: pick(fd?.position?.[language], base.founder.position),
        headline: pick(fd?.headline?.[language], base.founder.headline),
        description1: pick(fd?.description1?.[language], base.founder.description1),
        description2: pick(fd?.description2?.[language], base.founder.description2),
        connectCta: pick(fd?.connectCta?.[language], base.founder.connectCta),
        academic: {
          kicker: pick(fd?.academicKicker?.[language], base.founder.academic.kicker),
          title: pick(fd?.academicTitle?.[language], base.founder.academic.title),
          subtitle: pick(fd?.academicSubtitle?.[language], base.founder.academic.subtitle),
        },
        certifications: {
          ...base.founder.certifications,
          kicker: pick(fd?.certificationsKicker?.[language], base.founder.certifications.kicker),
          title: pick(fd?.certificationsTitle?.[language], base.founder.certifications.title),
          subtitle: pick(
            fd?.certificationsSubtitle?.[language],
            base.founder.certifications.subtitle
          ),
        },
        experience: {
          kicker: pick(fd?.experienceKicker?.[language], base.founder.experience.kicker),
          title: pick(fd?.experienceTitle?.[language], base.founder.experience.title),
          subtitle: pick(fd?.experienceSubtitle?.[language], base.founder.experience.subtitle),
        },
      },
      contact: {
        ...base.contact,
        kicker: pick(ct?.contactKicker?.[language], base.contact.kicker),
        title: pick(ct?.contactTitle?.[language], base.contact.title),
        subtitle: pick(ct?.contactSubtitle?.[language], base.contact.subtitle),
        activationNotice: pick(ct?.activationNotice?.[language], base.contact.activationNotice),
        chatOnWhatsApp: pick(ct?.chatOnWhatsApp?.[language], base.contact.chatOnWhatsApp),
      },
      footer: {
        ...base.footer,
        rights: pick(lb?.footerRights?.[language], base.footer.rights),
      },
    };
  }, [language, snapshot]);

  const projects = useMemo<ProjectItem[]>(() => {
    if (snapshot && snapshot.projects.length > 0) {
      return snapshot.projects.map(cmsProjectToPublicProject);
    }
    return PROJECTS;
  }, [snapshot]);

  const qualifications = useMemo<AcademicQualification[]>(() => {
    if (snapshot && snapshot.qualifications.length > 0) {
      return snapshot.qualifications.map((q) => ({
        id: q.id,
        index: q.index,
        icon: q.icon,
        levelLabel: q.levelLabel,
        titleAr: q.titleAr,
        titleEn: q.titleEn,
        titleFr: q.titleFr,
      }));
    }
    return FOUNDER_ACADEMIC_QUALIFICATIONS;
  }, [snapshot]);

  const certifications = useMemo<CertificationItem[]>(() => {
    if (snapshot && snapshot.certifications.length > 0) {
      return snapshot.certifications.map((c) => ({
        id: c.id,
        organization: c.organization,
        organizationMark: c.organizationMark,
        titleAr: c.titleAr,
        titleEn: c.titleEn,
        titleFr: c.titleFr,
        completionDate: c.completionDate,
        holder: c.holder,
        image: c.image || undefined,
      }));
    }
    return FOUNDER_CERTIFICATIONS;
  }, [snapshot]);

  const ventures = useMemo<EntrepreneurialVenture[]>(() => {
    if (snapshot && snapshot.ventures.length > 0) {
      return snapshot.ventures.map((v) => ({
        id: v.id,
        index: v.index,
        icon: v.icon,
        roleLabel: v.roleLabel,
        ventureName: v.ventureName,
        ventureSubtitle: v.ventureSubtitle || undefined,
        titleAr: v.titleAr,
        titleEn: v.titleEn,
        titleFr: v.titleFr,
        description: v.description,
      }));
    }
    return FOUNDER_ENTREPRENEURIAL_EXPERIENCE;
  }, [snapshot]);

  return {
    siteMeta,
    content,
    projects,
    qualifications,
    certifications,
    ventures,
    refresh,
  };
}

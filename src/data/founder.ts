import type { Language } from '../types/site';

export interface AcademicQualification {
  id: string;
  index: string;
  icon: 'accounting' | 'auditing' | 'startup';
  levelLabel: Record<Language, string>;
  titleAr: string;
  titleEn: string;
  titleFr: string;
}

export interface EntrepreneurialVenture {
  id: string;
  index: string;
  icon: 'tawarli' | 'audit';
  roleLabel: Record<Language, string>;
  ventureName: string;
  ventureSubtitle?: string;
  titleAr: string;
  titleEn: string;
  titleFr: string;
  description: Record<Language, string>;
}

/**
 * Verified academic qualifications for Sohaib Gourayi.
 * Displayed strictly as academic text cards without certificate images,
 * View Certificate buttons, universities, or graduation dates.
 */
export const FOUNDER_ACADEMIC_QUALIFICATIONS: AcademicQualification[] = [
  {
    id: 'bachelor-accounting-finance',
    index: '01',
    icon: 'accounting',
    levelLabel: {
      en: "Bachelor's Degree",
      fr: 'Licence',
      ar: 'ليسانس',
    },
    titleAr: 'ليسانس في المحاسبة والمالية',
    titleEn: "Bachelor's Degree in Accounting and Finance",
    titleFr: 'Licence en Comptabilité et Finance',
  },
  {
    id: 'master-accounting-auditing',
    index: '02',
    icon: 'auditing',
    levelLabel: {
      en: "Master's Degree",
      fr: 'Master',
      ar: 'ماستر',
    },
    titleAr: 'ماستر في المحاسبة والتدقيق',
    titleEn: "Master's Degree in Accounting and Auditing",
    titleFr: 'Master en Comptabilité et Audit',
  },
  {
    id: 'master-startup-entrepreneurship',
    index: '03',
    icon: 'startup',
    levelLabel: {
      en: "Master's Degree",
      fr: 'Master',
      ar: 'ماستر',
    },
    titleAr: 'ماستر مؤسسة ناشئة',
    titleEn: "Master's Degree in Startup / Entrepreneurship",
    titleFr: 'Master en Startup / Entrepreneuriat',
  },
];

/**
 * Entrepreneurial experience for Sohaib Gourayi.
 * Contains only the verified founder initiatives without invented dates or metrics.
 */
export const FOUNDER_ENTREPRENEURIAL_EXPERIENCE: EntrepreneurialVenture[] = [
  {
    id: 'tawarli',
    index: '01',
    icon: 'tawarli',
    roleLabel: {
      en: 'Founder',
      fr: 'Fondateur',
      ar: 'مؤسس',
    },
    ventureName: 'TAWARLI',
    ventureSubtitle: 'YOUR IDEA. OUR CODE.',
    titleAr: 'مؤسس TAWARLI',
    titleEn: 'Founder of TAWARLI',
    titleFr: 'Fondateur de TAWARLI',
    description: {
      en: 'Digital agency specializing in web development, marketing, design, e-commerce, mobile apps, and digital products.',
      fr: 'Agence digitale spécialisée en développement web, marketing, design, e-commerce, applications mobiles et produits digitaux.',
      ar: 'وكالة رقمية متخصصة في تطوير المواقع والتسويق الرقمي والتصميم والتجارة الإلكترونية والتطبيقات والمنتجات الرقمية.',
    },
  },
  {
    id: 'gr-auditna',
    index: '02',
    icon: 'audit',
    roleLabel: {
      en: 'Founder',
      fr: 'Fondateur',
      ar: 'مؤسس',
    },
    ventureName: 'GR AUDITNA',
    ventureSubtitle: "Programme d'Audit",
    titleAr: "مؤسس GR AUDITNA – Programme d'Audit",
    titleEn: "Founder of GR AUDITNA – Programme d'Audit",
    titleFr: "Fondateur de GR AUDITNA – Programme d'Audit",
    description: {
      en: "Founder of the GR AUDITNA – Programme d'Audit initiative, uniting accounting and auditing expertise with structured digital execution.",
      fr: "Fondateur de l’initiative GR AUDITNA – Programme d’Audit, alliant expertise en comptabilité et audit à une approche digitale structurée.",
      ar: "مؤسس مبادرة GR AUDITNA – Programme d'Audit، التي تجمع بين الخبرة في المحاسبة والتدقيق والتنفيذ الرقمي المنظم.",
    },
  },
];

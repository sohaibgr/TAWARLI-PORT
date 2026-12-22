import type { Language } from '../types/site';

export interface CertificationItem {
  id: string;
  organization: string;
  organizationMark: string;
  titleAr: string;
  titleEn: string;
  titleFr: string;
  completionDate: Record<Language, string>;
  holder: string;
  /** Optional static image path once the original certificate file is placed in /public/assets/ or /src/assets/. */
  image?: string;
}

/**
 * Verified founder certifications.
 * To embed the original certificate image permanently, save it in /public/assets/
 * and set `image: '/assets/<filename>'` on the matching entry below.
 */
export const FOUNDER_CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'hp-life-social-media-marketing',
    organization: 'HP LIFE – HP Foundation',
    organizationMark: 'HP LIFE',
    titleAr: 'التسويق عبر شبكات التواصل الاجتماعي',
    titleEn: 'Social Media Marketing',
    titleFr: 'Marketing sur les réseaux sociaux',
    completionDate: {
      en: 'December 8, 2026',
      fr: '8 décembre 2026',
      ar: '8 ديسمبر 2026',
    },
    holder: 'Sohaib Gourayi – صهيب قورايي',
  },
];

import type { Language, ProjectCategory, ServiceId } from './site';

export type CmsStatus = 'draft' | 'published';

export type LocaleText = Record<Language, string>;
export type LocaleStringList = Record<Language, string[]>;

export interface ProjectGalleryItem {
  url: string;
  path: string;
  alt: string;
}

export interface ServiceLocaleFields {
  title: string;
  description: string;
  deliverables: string[];
  detailsOverview: string;
  technologies: string[];
  idealFor: string[];
}

export interface CmsServiceRecord {
  id: ServiceId;
  index: string;
  order: number;
  status: CmsStatus;
  locales: Record<Language, ServiceLocaleFields>;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface CmsProjectRecord {
  id: string;
  status: CmsStatus;
  isDemo: boolean;
  category: Exclude<ProjectCategory, 'all'>;
  relatedService: ServiceId;
  order: number;
  image: string;
  imagePath?: string;
  gallery?: ProjectGalleryItem[];
  technologies: string[];
  liveUrl?: string;
  categoryLabel: LocaleText;
  title: LocaleText;
  shortDescription: LocaleText;
  overview: LocaleText;
  deliverables: LocaleStringList;
  imageAlt: LocaleText;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface CmsQualificationRecord {
  id: string;
  index: string;
  icon: 'accounting' | 'auditing' | 'startup';
  order: number;
  status: CmsStatus;
  levelLabel: LocaleText;
  titleAr: string;
  titleEn: string;
  titleFr: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface CmsCertificationRecord {
  id: string;
  order: number;
  status: CmsStatus;
  organization: string;
  organizationMark: string;
  titleAr: string;
  titleEn: string;
  titleFr: string;
  completionDate: LocaleText;
  holder: string;
  image?: string;
  imagePath?: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface CmsVentureRecord {
  id: string;
  index: string;
  icon: 'tawarli' | 'audit';
  order: number;
  status: CmsStatus;
  roleLabel: LocaleText;
  ventureName: string;
  ventureSubtitle?: string;
  titleAr: string;
  titleEn: string;
  titleFr: string;
  description: LocaleText;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface HomepagePayload {
  brandName: string;
  tagline: string;
  secondarySlogan: string;
  heroImage: string;
  heroImagePath: string;
  kicker: LocaleText;
  headlineLine1: LocaleText;
  headlineLine2: LocaleText;
  subheadline: LocaleText;
  description: LocaleText;
  ctaServices: LocaleText;
  ctaStart: LocaleText;
  studioCaption: LocaleText;
  scrollHint: LocaleText;
  aboutKicker: LocaleText;
  aboutTitleLine1: LocaleText;
  aboutTitleLine2: LocaleText;
  aboutDescription1: LocaleText;
  aboutDescription2: LocaleText;
}

export interface ContactAndSocialPayload {
  email: string;
  whatsappDigits: string;
  whatsappDisplay: string;
  location: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  contactKicker: LocaleText;
  contactTitle: LocaleText;
  contactSubtitle: LocaleText;
  activationNotice: LocaleText;
  chatOnWhatsApp: LocaleText;
}

export interface FounderProfilePayload {
  founderNameEn: string;
  founderNameAr: string;
  portraitUrl: string;
  portraitPath: string;
  kicker: LocaleText;
  position: LocaleText;
  headline: LocaleText;
  description1: LocaleText;
  description2: LocaleText;
  connectCta: LocaleText;
  academicKicker: LocaleText;
  academicTitle: LocaleText;
  academicSubtitle: LocaleText;
  certificationsKicker: LocaleText;
  certificationsTitle: LocaleText;
  certificationsSubtitle: LocaleText;
  experienceKicker: LocaleText;
  experienceTitle: LocaleText;
  experienceSubtitle: LocaleText;
}

export interface SiteLabelsPayload {
  navHome: LocaleText;
  navAbout: LocaleText;
  navServices: LocaleText;
  navProjects: LocaleText;
  navFounder: LocaleText;
  navContact: LocaleText;
  navStartProject: LocaleText;
  servicesKicker: LocaleText;
  servicesTitle: LocaleText;
  servicesSubtitle: LocaleText;
  portfolioKicker: LocaleText;
  portfolioTitle: LocaleText;
  portfolioSubtitle: LocaleText;
  portfolioDemoNotice: LocaleText;
  whyChooseKicker: LocaleText;
  whyChooseTitle: LocaleText;
  whyChooseSubtitle: LocaleText;
  processKicker: LocaleText;
  processTitle: LocaleText;
  processSubtitle: LocaleText;
  footerRights: LocaleText;
}

export type SiteContentDocId = 'homepage' | 'contact' | 'founder' | 'labels';

export interface SiteContentDocMap {
  homepage: HomepagePayload;
  contact: ContactAndSocialPayload;
  founder: FounderProfilePayload;
  labels: SiteLabelsPayload;
}

export interface CmsSiteContentDoc<K extends SiteContentDocId = SiteContentDocId> {
  id: K;
  status: CmsStatus;
  payload: SiteContentDocMap[K];
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface CmsSnapshotData {
  homepage?: HomepagePayload;
  contact?: ContactAndSocialPayload;
  founder?: FounderProfilePayload;
  labels?: SiteLabelsPayload;
  services: CmsServiceRecord[];
  projects: CmsProjectRecord[];
  qualifications: CmsQualificationRecord[];
  certifications: CmsCertificationRecord[];
  ventures: CmsVentureRecord[];
  hasCloudData: boolean;
}

export interface AdminCmsSnapshot extends CmsSnapshotData {
  drafts: Partial<Record<SiteContentDocId, CmsSiteContentDoc>>;
  publishedSiteDocs: Partial<Record<SiteContentDocId, CmsSiteContentDoc>>;
}

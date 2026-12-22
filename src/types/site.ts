export type Language = 'en' | 'fr' | 'ar';

export type ServiceId =
  | 'web'
  | 'marketing'
  | 'design'
  | 'media-buying'
  | 'ecommerce'
  | 'mobile'
  | 'digital-products';

export type ProjectCategory =
  | 'all'
  | 'websites'
  | 'marketing'
  | 'design'
  | 'ecommerce'
  | 'applications';

export interface ServiceItem {
  id: ServiceId;
  index: string;
  title: string;
  description: string;
  deliverables: string[];
  detailsOverview: string;
  technologies: string[];
  idealFor: string[];
}

export interface WhyChooseItem {
  index: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  index: string;
  title: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  /** Set to false when replacing a demo placeholder with a live client project. */
  isDemo: boolean;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: Record<Language, string>;
  title: Record<Language, string>;
  shortDescription: Record<Language, string>;
  overview: Record<Language, string>;
  /** Technologies or services used on the project (e.g. React, TypeScript, Meta Ads). */
  technologies: string[];
  deliverables: Record<Language, string[]>;
  relatedService: ServiceId;
  /** Local image path under /src/assets/images/ or /assets/... */
  image: string;
  imageAlt: Record<Language, string>;
  /** Optional live project URL. When provided, a live link button appears automatically. */
  liveUrl?: string;
  /** Optional additional project gallery images uploaded through the Admin Dashboard. */
  gallery?: { url: string; path: string; alt: string }[];
}

export interface ContactFormData {
  fullName: string;
  email: string;
  phone: string;
  service: ServiceId | '';
  message: string;
}

export interface StoredInquiry extends ContactFormData {
  id: string;
  submittedAt: string;
  language: Language;
}

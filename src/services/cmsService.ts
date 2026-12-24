import { SITE_CONFIG } from '../config/site';
import { FOUNDER_CERTIFICATIONS } from '../data/certifications';
import {
  FOUNDER_ACADEMIC_QUALIFICATIONS,
  FOUNDER_ENTREPRENEURIAL_EXPERIENCE,
} from '../data/founder';
import { PROJECTS } from '../data/projects';
import { TRANSLATIONS } from '../data/translations';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  decodeJwtRole,
  PRIMARY_OWNER_EMAIL,
  requireSupabaseClient,
  supabase,
} from '../lib/supabase';
import type {
  AdminCmsSnapshot,
  CmsCertificationRecord,
  CmsProjectRecord,
  CmsQualificationRecord,
  CmsServiceRecord,
  CmsSiteContentDoc,
  CmsSnapshotData,
  CmsStatus,
  CmsVentureRecord,
  ContactAndSocialPayload,
  FounderProfilePayload,
  HomepagePayload,
  LocaleStringList,
  LocaleText,
  ProjectGalleryItem,
  SiteContentDocId,
  SiteContentDocMap,
  SiteLabelsPayload,
} from '../types/cms';
import type { Language, ProjectItem, ServiceId } from '../types/site';

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

export function makeSafeSlug(value: string, fallbackPrefix = 'item'): string {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (slug && ID_PATTERN.test(slug)) return slug;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > 1200) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
  );
}

export function isSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > 600) return false;
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

function clampStr(value: string | undefined, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

function sanitizeLocaleText(input: LocaleText, maxLen: number): LocaleText {
  return {
    en: clampStr(input.en, maxLen),
    fr: clampStr(input.fr, maxLen),
    ar: clampStr(input.ar, maxLen),
  };
}

function sanitizeStringList(list: string[], maxItems: number): string[] {
  return list
    .map((item) => clampStr(item, 160))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeLocaleList(input: LocaleStringList, maxItems: number): LocaleStringList {
  return {
    en: sanitizeStringList(input.en, maxItems),
    fr: sanitizeStringList(input.fr, maxItems),
    ar: sanitizeStringList(input.ar, maxItems),
  };
}

function sanitizeGallery(items: ProjectGalleryItem[] | undefined): ProjectGalleryItem[] {
  if (!items) return [];
  return items
    .map((item) => ({
      url: clampStr(item.url, 1200),
      path: clampStr(item.path, 500),
      alt: clampStr(item.alt, 240),
    }))
    .filter((item) => item.url && isSafeMediaUrl(item.url))
    .slice(0, 12);
}

type SupabaseOperation = 'select' | 'insert' | 'update' | 'upsert' | 'delete';

function formatSupabaseError(
  error: unknown,
  table: string,
  operation?: SupabaseOperation
): Error {
  const errObj = typeof error === 'object' && error !== null ? (error as Record<string, unknown>) : {};
  const msg = typeof errObj.message === 'string' ? errObj.message.trim() : '';
  const code = typeof errObj.code === 'string' ? errObj.code.trim() : '';
  const details = typeof errObj.details === 'string' ? errObj.details.trim() : '';
  const hint = typeof errObj.hint === 'string' ? errObj.hint.trim() : '';
  const lower = msg.toLowerCase();
  const opLabel = operation ? ` (${operation.toUpperCase()})` : '';
  const metaParts = [code ? `code ${code}` : '', details, hint].filter(Boolean);
  const metaSuffix = metaParts.length > 0 ? ` [${metaParts.join(' | ')}]` : '';

  if (code === '42P01' || lower.includes('does not exist') || lower.includes('could not find the table')) {
    return new Error(
      `Supabase table "${table}"${opLabel} was not found. Execute supabase/schema.sql in Supabase SQL Editor first.${metaSuffix}`
    );
  }
  if (lower.includes('permission denied for table') || lower.includes('permission denied for relation')) {
    return new Error(
      `PostgreSQL table privilege denied on "${table}"${opLabel}: ${msg}${metaSuffix}. Check SQL GRANT privileges for the authenticated role.`
    );
  }
  if (lower.includes('row-level security')) {
    return new Error(
      `RLS policy rejected "${table}"${opLabel}: ${msg}${metaSuffix}. Confirm you are signed in with the verified owner session and updated_by matches auth.uid().`
    );
  }
  if (code === '42501' || lower.includes('permission denied')) {
    return new Error(
      `Permission denied on "${table}"${opLabel}: ${msg || '42501'}${metaSuffix}. Confirm your active authenticated session and Supabase table grants/RLS policies.`
    );
  }
  return new Error(
    `${msg || `Supabase operation failed on "${table}"${opLabel}.`}${opLabel && msg ? ` on "${table}"${opLabel}` : ''}${metaSuffix}`
  );
}

// Must exceed @supabase/auth-js EXPIRY_MARGIN_MS (90s) so PostgREST fetchWithAuth
// never races into a silent fallback refresh while admin queries execute.
const TOKEN_REFRESH_BUFFER_SECONDS = 120;

interface AdminSessionContext {
  client: SupabaseClient;
  uid: string;
  accessToken: string;
  authHeader: string;
}

let pendingSessionRefresh: Promise<AdminSessionContext> | null = null;

function validateOwnerSession(
  session: {
    access_token?: string | null;
    expires_at?: number | null;
    user?: {
      id?: string;
      email?: string | null;
      email_confirmed_at?: string | null;
    } | null;
  } | null | undefined,
  context: string,
  refreshed: boolean
): AdminSessionContext {
  const client = requireSupabaseClient();
  const accessToken = session?.access_token?.trim() ?? '';
  const uid = session?.user?.id?.trim() ?? '';
  const email = session?.user?.email?.trim().toLowerCase() ?? '';
  const jwtRole = decodeJwtRole(accessToken);
  const expiresInSeconds =
    typeof session?.expires_at === 'number'
      ? session.expires_at - Math.floor(Date.now() / 1000)
      : null;

  console.info('[TAWARLI Admin Session]', {
    context,
    userId: uid || null,
    hasAccessToken: Boolean(accessToken),
    jwtRole,
    expiresInSeconds,
    refreshed,
    isSingletonClient: client === supabase,
  });

  if (!accessToken) {
    throw new Error('Your authenticated session is missing an access token. Please sign in again.');
  }
  if (jwtRole !== 'authenticated') {
    throw new Error(
      `Active session token does not carry the "authenticated" role (detected: ${jwtRole}). Please sign out and sign in again.`
    );
  }
  if (!uid) {
    throw new Error('Your authenticated session is missing a user ID. Please sign in again.');
  }
  if (!session?.user?.email_confirmed_at) {
    throw new Error('Your email address must be confirmed in Supabase before accessing the admin dashboard.');
  }
  if (email !== PRIMARY_OWNER_EMAIL) {
    throw new Error('Access is restricted to the authorized TAWARLI owner account.');
  }

  return {
    client,
    uid,
    accessToken,
    authHeader: `Bearer ${accessToken}`,
  };
}

async function refreshAdminSession(context: string): Promise<AdminSessionContext> {
  const client = requireSupabaseClient();
  const { data, error } = await client.auth.refreshSession();
  if (error || !data.session?.access_token) {
    console.warn('[TAWARLI Admin Session] refresh failed', {
      context,
      hasSession: Boolean(data?.session),
      hasAccessToken: Boolean(data?.session?.access_token),
      errorMessage: error?.message ?? 'Missing session after refresh',
    });
    throw new Error(
      error?.message
        ? `Unable to refresh your admin session: ${error.message}. Please sign in again.`
        : 'Your admin session expired. Please sign in again.'
    );
  }
  return validateOwnerSession(data.session, context, true);
}

async function requireAdminSession(context: string): Promise<AdminSessionContext> {
  const client = requireSupabaseClient();
  const { data, error } = await client.auth.getSession();
  if (error) {
    console.warn('[TAWARLI Admin Session] getSession failed', {
      context,
      errorMessage: error.message,
    });
    throw new Error(`Unable to read your active admin session: ${error.message}`);
  }

  const session = data.session;
  const nowSeconds = Math.floor(Date.now() / 1000);
  const isExpiredOrExpiring =
    typeof session?.expires_at === 'number' &&
    session.expires_at <= nowSeconds + TOKEN_REFRESH_BUFFER_SECONDS;

  if (!session?.access_token || isExpiredOrExpiring) {
    console.info('[TAWARLI Admin Session] refreshing before query', {
      context,
      userId: session?.user?.id ?? null,
      hasAccessToken: Boolean(session?.access_token),
      isExpiredOrExpiring,
    });
    if (!pendingSessionRefresh) {
      pendingSessionRefresh = refreshAdminSession(context).finally(() => {
        pendingSessionRefresh = null;
      });
    }
    return pendingSessionRefresh;
  }

  return validateOwnerSession(session, context, false);
}

// ---------- PostgreSQL Row Types & Mappers (snake_case <-> camelCase) ----------

interface DbSiteContentRow {
  id: SiteContentDocId;
  status: CmsStatus;
  payload: SiteContentDocMap[SiteContentDocId];
  updated_at?: string;
  updated_by?: string;
}

interface DbServiceRow {
  id: ServiceId;
  index: string;
  sort_order: number;
  status: CmsStatus;
  locales: CmsServiceRecord['locales'];
  updated_at?: string;
  updated_by?: string;
}

interface DbProjectRow {
  id: string;
  status: CmsStatus;
  is_demo: boolean;
  category: CmsProjectRecord['category'];
  related_service: ServiceId;
  sort_order: number;
  image: string;
  image_path?: string;
  gallery?: ProjectGalleryItem[];
  technologies: string[];
  live_url?: string;
  category_label: LocaleText;
  title: LocaleText;
  short_description: LocaleText;
  overview: LocaleText;
  deliverables: LocaleStringList;
  image_alt: LocaleText;
  updated_at?: string;
  updated_by?: string;
}

interface DbQualificationRow {
  id: string;
  index: string;
  icon: CmsQualificationRecord['icon'];
  sort_order: number;
  status: CmsStatus;
  level_label: LocaleText;
  title_ar: string;
  title_en: string;
  title_fr: string;
  updated_at?: string;
  updated_by?: string;
}

interface DbCertificationRow {
  id: string;
  sort_order: number;
  status: CmsStatus;
  organization: string;
  organization_mark: string;
  title_ar: string;
  title_en: string;
  title_fr: string;
  completion_date: LocaleText;
  holder: string;
  image?: string;
  image_path?: string;
  updated_at?: string;
  updated_by?: string;
}

interface DbVentureRow {
  id: string;
  index: string;
  icon: CmsVentureRecord['icon'];
  sort_order: number;
  status: CmsStatus;
  role_label: LocaleText;
  venture_name: string;
  venture_subtitle?: string;
  title_ar: string;
  title_en: string;
  title_fr: string;
  description: LocaleText;
  updated_at?: string;
  updated_by?: string;
}

function mapSiteDocRow(row: DbSiteContentRow): CmsSiteContentDoc {
  return {
    id: row.id,
    status: row.status,
    payload: row.payload,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

function mapServiceRow(row: DbServiceRow): CmsServiceRecord {
  return {
    id: row.id,
    index: row.index,
    order: row.sort_order ?? 0,
    status: row.status,
    locales: row.locales,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

function mapProjectRow(row: DbProjectRow): CmsProjectRecord {
  return {
    id: row.id,
    status: row.status,
    isDemo: Boolean(row.is_demo),
    category: row.category,
    relatedService: row.related_service,
    order: row.sort_order ?? 0,
    image: row.image || '',
    imagePath: row.image_path || '',
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    liveUrl: row.live_url || '',
    categoryLabel: row.category_label,
    title: row.title,
    shortDescription: row.short_description,
    overview: row.overview,
    deliverables: row.deliverables,
    imageAlt: row.image_alt,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

function mapQualificationRow(row: DbQualificationRow): CmsQualificationRecord {
  return {
    id: row.id,
    index: row.index,
    icon: row.icon,
    order: row.sort_order ?? 0,
    status: row.status,
    levelLabel: row.level_label,
    titleAr: row.title_ar,
    titleEn: row.title_en,
    titleFr: row.title_fr,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

function mapCertificationRow(row: DbCertificationRow): CmsCertificationRecord {
  return {
    id: row.id,
    order: row.sort_order ?? 0,
    status: row.status,
    organization: row.organization,
    organizationMark: row.organization_mark,
    titleAr: row.title_ar,
    titleEn: row.title_en,
    titleFr: row.title_fr,
    completionDate: row.completion_date,
    holder: row.holder,
    image: row.image || '',
    imagePath: row.image_path || '',
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

function mapVentureRow(row: DbVentureRow): CmsVentureRecord {
  return {
    id: row.id,
    index: row.index,
    icon: row.icon,
    order: row.sort_order ?? 0,
    status: row.status,
    roleLabel: row.role_label,
    ventureName: row.venture_name,
    ventureSubtitle: row.venture_subtitle || '',
    titleAr: row.title_ar,
    titleEn: row.title_en,
    titleFr: row.title_fr,
    description: row.description,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

// ---------- Default Content Builders (matching existing static website) ----------

export function buildDefaultHomepagePayload(): HomepagePayload {
  return {
    brandName: SITE_CONFIG.brandName,
    tagline: SITE_CONFIG.tagline,
    secondarySlogan: SITE_CONFIG.secondarySlogan,
    heroImage: SITE_CONFIG.brandHeroImage,
    heroImagePath: '',
    kicker: {
      en: TRANSLATIONS.en.hero.kicker,
      fr: TRANSLATIONS.fr.hero.kicker,
      ar: TRANSLATIONS.ar.hero.kicker,
    },
    headlineLine1: {
      en: TRANSLATIONS.en.hero.headlineLine1,
      fr: TRANSLATIONS.fr.hero.headlineLine1,
      ar: TRANSLATIONS.ar.hero.headlineLine1,
    },
    headlineLine2: {
      en: TRANSLATIONS.en.hero.headlineLine2,
      fr: TRANSLATIONS.fr.hero.headlineLine2,
      ar: TRANSLATIONS.ar.hero.headlineLine2,
    },
    subheadline: {
      en: TRANSLATIONS.en.hero.subheadline,
      fr: TRANSLATIONS.fr.hero.subheadline,
      ar: TRANSLATIONS.ar.hero.subheadline,
    },
    description: {
      en: TRANSLATIONS.en.hero.description,
      fr: TRANSLATIONS.fr.hero.description,
      ar: TRANSLATIONS.ar.hero.description,
    },
    ctaServices: {
      en: TRANSLATIONS.en.hero.ctaServices,
      fr: TRANSLATIONS.fr.hero.ctaServices,
      ar: TRANSLATIONS.ar.hero.ctaServices,
    },
    ctaStart: {
      en: TRANSLATIONS.en.hero.ctaStart,
      fr: TRANSLATIONS.fr.hero.ctaStart,
      ar: TRANSLATIONS.ar.hero.ctaStart,
    },
    studioCaption: {
      en: TRANSLATIONS.en.hero.studioCaption,
      fr: TRANSLATIONS.fr.hero.studioCaption,
      ar: TRANSLATIONS.ar.hero.studioCaption,
    },
    scrollHint: {
      en: TRANSLATIONS.en.hero.scrollHint,
      fr: TRANSLATIONS.fr.hero.scrollHint,
      ar: TRANSLATIONS.ar.hero.scrollHint,
    },
    aboutKicker: {
      en: TRANSLATIONS.en.about.kicker,
      fr: TRANSLATIONS.fr.about.kicker,
      ar: TRANSLATIONS.ar.about.kicker,
    },
    aboutTitleLine1: {
      en: TRANSLATIONS.en.about.titleLine1,
      fr: TRANSLATIONS.fr.about.titleLine1,
      ar: TRANSLATIONS.ar.about.titleLine1,
    },
    aboutTitleLine2: {
      en: TRANSLATIONS.en.about.titleLine2,
      fr: TRANSLATIONS.fr.about.titleLine2,
      ar: TRANSLATIONS.ar.about.titleLine2,
    },
    aboutDescription1: {
      en: TRANSLATIONS.en.about.description1,
      fr: TRANSLATIONS.fr.about.description1,
      ar: TRANSLATIONS.ar.about.description1,
    },
    aboutDescription2: {
      en: TRANSLATIONS.en.about.description2,
      fr: TRANSLATIONS.fr.about.description2,
      ar: TRANSLATIONS.ar.about.description2,
    },
  };
}

export function buildDefaultContactPayload(): ContactAndSocialPayload {
  return {
    email: SITE_CONFIG.contact.email,
    whatsappDigits: SITE_CONFIG.contact.whatsappDigits,
    whatsappDisplay: SITE_CONFIG.contact.whatsappDisplay,
    location: SITE_CONFIG.contact.location,
    facebook: SITE_CONFIG.social.facebook,
    instagram: SITE_CONFIG.social.instagram,
    linkedin: SITE_CONFIG.social.linkedin,
    contactKicker: {
      en: TRANSLATIONS.en.contact.kicker,
      fr: TRANSLATIONS.fr.contact.kicker,
      ar: TRANSLATIONS.ar.contact.kicker,
    },
    contactTitle: {
      en: TRANSLATIONS.en.contact.title,
      fr: TRANSLATIONS.fr.contact.title,
      ar: TRANSLATIONS.ar.contact.title,
    },
    contactSubtitle: {
      en: TRANSLATIONS.en.contact.subtitle,
      fr: TRANSLATIONS.fr.contact.subtitle,
      ar: TRANSLATIONS.ar.contact.subtitle,
    },
    activationNotice: {
      en: TRANSLATIONS.en.contact.activationNotice,
      fr: TRANSLATIONS.fr.contact.activationNotice,
      ar: TRANSLATIONS.ar.contact.activationNotice,
    },
    chatOnWhatsApp: {
      en: TRANSLATIONS.en.contact.chatOnWhatsApp,
      fr: TRANSLATIONS.fr.contact.chatOnWhatsApp,
      ar: TRANSLATIONS.ar.contact.chatOnWhatsApp,
    },
  };
}

export function buildDefaultFounderPayload(): FounderProfilePayload {
  return {
    founderNameEn: SITE_CONFIG.founderNameEn,
    founderNameAr: SITE_CONFIG.founderNameAr,
    portraitUrl: '',
    portraitPath: '',
    kicker: {
      en: TRANSLATIONS.en.founder.kicker,
      fr: TRANSLATIONS.fr.founder.kicker,
      ar: TRANSLATIONS.ar.founder.kicker,
    },
    position: {
      en: TRANSLATIONS.en.founder.position,
      fr: TRANSLATIONS.fr.founder.position,
      ar: TRANSLATIONS.ar.founder.position,
    },
    headline: {
      en: TRANSLATIONS.en.founder.headline,
      fr: TRANSLATIONS.fr.founder.headline,
      ar: TRANSLATIONS.ar.founder.headline,
    },
    description1: {
      en: TRANSLATIONS.en.founder.description1,
      fr: TRANSLATIONS.fr.founder.description1,
      ar: TRANSLATIONS.ar.founder.description1,
    },
    description2: {
      en: TRANSLATIONS.en.founder.description2,
      fr: TRANSLATIONS.fr.founder.description2,
      ar: TRANSLATIONS.ar.founder.description2,
    },
    connectCta: {
      en: TRANSLATIONS.en.founder.connectCta,
      fr: TRANSLATIONS.fr.founder.connectCta,
      ar: TRANSLATIONS.ar.founder.connectCta,
    },
    academicKicker: {
      en: TRANSLATIONS.en.founder.academic.kicker,
      fr: TRANSLATIONS.fr.founder.academic.kicker,
      ar: TRANSLATIONS.ar.founder.academic.kicker,
    },
    academicTitle: {
      en: TRANSLATIONS.en.founder.academic.title,
      fr: TRANSLATIONS.fr.founder.academic.title,
      ar: TRANSLATIONS.ar.founder.academic.title,
    },
    academicSubtitle: {
      en: TRANSLATIONS.en.founder.academic.subtitle,
      fr: TRANSLATIONS.fr.founder.academic.subtitle,
      ar: TRANSLATIONS.ar.founder.academic.subtitle,
    },
    certificationsKicker: {
      en: TRANSLATIONS.en.founder.certifications.kicker,
      fr: TRANSLATIONS.fr.founder.certifications.kicker,
      ar: TRANSLATIONS.ar.founder.certifications.kicker,
    },
    certificationsTitle: {
      en: TRANSLATIONS.en.founder.certifications.title,
      fr: TRANSLATIONS.fr.founder.certifications.title,
      ar: TRANSLATIONS.ar.founder.certifications.title,
    },
    certificationsSubtitle: {
      en: TRANSLATIONS.en.founder.certifications.subtitle,
      fr: TRANSLATIONS.fr.founder.certifications.subtitle,
      ar: TRANSLATIONS.ar.founder.certifications.subtitle,
    },
    experienceKicker: {
      en: TRANSLATIONS.en.founder.experience.kicker,
      fr: TRANSLATIONS.fr.founder.experience.kicker,
      ar: TRANSLATIONS.ar.founder.experience.kicker,
    },
    experienceTitle: {
      en: TRANSLATIONS.en.founder.experience.title,
      fr: TRANSLATIONS.fr.founder.experience.title,
      ar: TRANSLATIONS.ar.founder.experience.title,
    },
    experienceSubtitle: {
      en: TRANSLATIONS.en.founder.experience.subtitle,
      fr: TRANSLATIONS.fr.founder.experience.subtitle,
      ar: TRANSLATIONS.ar.founder.experience.subtitle,
    },
  };
}

export function buildDefaultLabelsPayload(): SiteLabelsPayload {
  return {
    navHome: { en: TRANSLATIONS.en.nav.home, fr: TRANSLATIONS.fr.nav.home, ar: TRANSLATIONS.ar.nav.home },
    navAbout: { en: TRANSLATIONS.en.nav.about, fr: TRANSLATIONS.fr.nav.about, ar: TRANSLATIONS.ar.nav.about },
    navServices: { en: TRANSLATIONS.en.nav.services, fr: TRANSLATIONS.fr.nav.services, ar: TRANSLATIONS.ar.nav.services },
    navProjects: { en: TRANSLATIONS.en.nav.projects, fr: TRANSLATIONS.fr.nav.projects, ar: TRANSLATIONS.ar.nav.projects },
    navFounder: { en: TRANSLATIONS.en.nav.founder, fr: TRANSLATIONS.fr.nav.founder, ar: TRANSLATIONS.ar.nav.founder },
    navContact: { en: TRANSLATIONS.en.nav.contact, fr: TRANSLATIONS.fr.nav.contact, ar: TRANSLATIONS.ar.nav.contact },
    navStartProject: {
      en: TRANSLATIONS.en.nav.startProject,
      fr: TRANSLATIONS.fr.nav.startProject,
      ar: TRANSLATIONS.ar.nav.startProject,
    },
    servicesKicker: {
      en: TRANSLATIONS.en.services.kicker,
      fr: TRANSLATIONS.fr.services.kicker,
      ar: TRANSLATIONS.ar.services.kicker,
    },
    servicesTitle: {
      en: TRANSLATIONS.en.services.title,
      fr: TRANSLATIONS.fr.services.title,
      ar: TRANSLATIONS.ar.services.title,
    },
    servicesSubtitle: {
      en: TRANSLATIONS.en.services.subtitle,
      fr: TRANSLATIONS.fr.services.subtitle,
      ar: TRANSLATIONS.ar.services.subtitle,
    },
    portfolioKicker: {
      en: TRANSLATIONS.en.portfolio.kicker,
      fr: TRANSLATIONS.fr.portfolio.kicker,
      ar: TRANSLATIONS.ar.portfolio.kicker,
    },
    portfolioTitle: {
      en: TRANSLATIONS.en.portfolio.title,
      fr: TRANSLATIONS.fr.portfolio.title,
      ar: TRANSLATIONS.ar.portfolio.title,
    },
    portfolioSubtitle: {
      en: TRANSLATIONS.en.portfolio.subtitle,
      fr: TRANSLATIONS.fr.portfolio.subtitle,
      ar: TRANSLATIONS.ar.portfolio.subtitle,
    },
    portfolioDemoNotice: {
      en: TRANSLATIONS.en.portfolio.demoNotice,
      fr: TRANSLATIONS.fr.portfolio.demoNotice,
      ar: TRANSLATIONS.ar.portfolio.demoNotice,
    },
    whyChooseKicker: {
      en: TRANSLATIONS.en.whyChoose.kicker,
      fr: TRANSLATIONS.fr.whyChoose.kicker,
      ar: TRANSLATIONS.ar.whyChoose.kicker,
    },
    whyChooseTitle: {
      en: TRANSLATIONS.en.whyChoose.title,
      fr: TRANSLATIONS.fr.whyChoose.title,
      ar: TRANSLATIONS.ar.whyChoose.title,
    },
    whyChooseSubtitle: {
      en: TRANSLATIONS.en.whyChoose.subtitle,
      fr: TRANSLATIONS.fr.whyChoose.subtitle,
      ar: TRANSLATIONS.ar.whyChoose.subtitle,
    },
    processKicker: {
      en: TRANSLATIONS.en.process.kicker,
      fr: TRANSLATIONS.fr.process.kicker,
      ar: TRANSLATIONS.ar.process.kicker,
    },
    processTitle: {
      en: TRANSLATIONS.en.process.title,
      fr: TRANSLATIONS.fr.process.title,
      ar: TRANSLATIONS.ar.process.title,
    },
    processSubtitle: {
      en: TRANSLATIONS.en.process.subtitle,
      fr: TRANSLATIONS.fr.process.subtitle,
      ar: TRANSLATIONS.ar.process.subtitle,
    },
    footerRights: {
      en: TRANSLATIONS.en.footer.rights,
      fr: TRANSLATIONS.fr.footer.rights,
      ar: TRANSLATIONS.ar.footer.rights,
    },
  };
}

export function buildDefaultServices(): CmsServiceRecord[] {
  return TRANSLATIONS.en.services.items.map((enItem, idx) => {
    const frItem = TRANSLATIONS.fr.services.items.find((s) => s.id === enItem.id) || enItem;
    const arItem = TRANSLATIONS.ar.services.items.find((s) => s.id === enItem.id) || enItem;
    return {
      id: enItem.id,
      index: enItem.index,
      order: idx,
      status: 'published',
      locales: {
        en: {
          title: enItem.title,
          description: enItem.description,
          deliverables: enItem.deliverables,
          detailsOverview: enItem.detailsOverview,
          technologies: enItem.technologies,
          idealFor: enItem.idealFor,
        },
        fr: {
          title: frItem.title,
          description: frItem.description,
          deliverables: frItem.deliverables,
          detailsOverview: frItem.detailsOverview,
          technologies: frItem.technologies,
          idealFor: frItem.idealFor,
        },
        ar: {
          title: arItem.title,
          description: arItem.description,
          deliverables: arItem.deliverables,
          detailsOverview: arItem.detailsOverview,
          technologies: arItem.technologies,
          idealFor: arItem.idealFor,
        },
      },
    };
  });
}

export function buildDefaultProjects(): CmsProjectRecord[] {
  return PROJECTS.map((p, idx) => ({
    id: p.id,
    status: 'published',
    isDemo: p.isDemo,
    category: p.category,
    relatedService: p.relatedService,
    order: idx,
    image: p.image,
    imagePath: '',
    gallery: [],
    technologies: p.technologies,
    liveUrl: p.liveUrl || '',
    categoryLabel: p.categoryLabel,
    title: p.title,
    shortDescription: p.shortDescription,
    overview: p.overview,
    deliverables: p.deliverables,
    imageAlt: p.imageAlt,
  }));
}

export function buildDefaultQualifications(): CmsQualificationRecord[] {
  return FOUNDER_ACADEMIC_QUALIFICATIONS.map((q, idx) => ({
    id: q.id,
    index: q.index,
    icon: q.icon,
    order: idx,
    status: 'published',
    levelLabel: q.levelLabel,
    titleAr: q.titleAr,
    titleEn: q.titleEn,
    titleFr: q.titleFr,
  }));
}

export function buildDefaultCertifications(): CmsCertificationRecord[] {
  return FOUNDER_CERTIFICATIONS.map((c, idx) => ({
    id: c.id,
    order: idx,
    status: 'published',
    organization: c.organization,
    organizationMark: c.organizationMark,
    titleAr: c.titleAr,
    titleEn: c.titleEn,
    titleFr: c.titleFr,
    completionDate: c.completionDate,
    holder: c.holder,
    image: c.image || '',
    imagePath: '',
  }));
}

export function buildDefaultVentures(): CmsVentureRecord[] {
  return FOUNDER_ENTREPRENEURIAL_EXPERIENCE.map((v, idx) => ({
    id: v.id,
    index: v.index,
    icon: v.icon,
    order: idx,
    status: 'published',
    roleLabel: v.roleLabel,
    ventureName: v.ventureName,
    ventureSubtitle: v.ventureSubtitle || '',
    titleAr: v.titleAr,
    titleEn: v.titleEn,
    titleFr: v.titleFr,
    description: v.description,
  }));
}

// ---------- Public Reader (Strictly Published Content Only) ----------

export async function loadPublishedCmsSnapshot(): Promise<CmsSnapshotData> {
  if (!supabase) {
    return {
      services: [],
      projects: [],
      qualifications: [],
      certifications: [],
      ventures: [],
      hasCloudData: false,
    };
  }

  const client = supabase;

  const safePublishedList = async <TRow,>(
    table: string,
    maxRows: number,
    orderBy?: string
  ): Promise<TRow[]> => {
    try {
      let query = client.from(table).select('*').eq('status', 'published').limit(maxRows);
      if (orderBy) {
        query = query.order(orderBy, { ascending: true });
      }
      const { data, error } = await query;
      if (error || !data) return [];
      return data as TRow[];
    } catch {
      return [];
    }
  };

  const [siteRows, serviceRows, projectRows, qualificationRows, certificationRows, ventureRows] =
    await Promise.all([
      safePublishedList<DbSiteContentRow>('site_content', 20),
      safePublishedList<DbServiceRow>('services', 30, 'sort_order'),
      safePublishedList<DbProjectRow>('projects', 60, 'sort_order'),
      safePublishedList<DbQualificationRow>('qualifications', 30, 'sort_order'),
      safePublishedList<DbCertificationRow>('certifications', 30, 'sort_order'),
      safePublishedList<DbVentureRow>('ventures', 30, 'sort_order'),
    ]);

  const byId = new Map<string, CmsSiteContentDoc>();
  for (const row of siteRows) {
    byId.set(row.id, mapSiteDocRow(row));
  }

  const hasCloudData =
    siteRows.length > 0 ||
    serviceRows.length > 0 ||
    projectRows.length > 0 ||
    qualificationRows.length > 0 ||
    certificationRows.length > 0 ||
    ventureRows.length > 0;

  return {
    homepage: byId.get('homepage')?.payload as HomepagePayload | undefined,
    contact: byId.get('contact')?.payload as ContactAndSocialPayload | undefined,
    founder: byId.get('founder')?.payload as FounderProfilePayload | undefined,
    labels: byId.get('labels')?.payload as SiteLabelsPayload | undefined,
    services: serviceRows.map(mapServiceRow),
    projects: projectRows.map(mapProjectRow),
    qualifications: qualificationRows.map(mapQualificationRow),
    certifications: certificationRows.map(mapCertificationRow),
    ventures: ventureRows.map(mapVentureRow),
    hasCloudData,
  };
}

// ---------- Admin Reader (Drafts + Published) ----------

export async function loadAdminCmsSnapshot(): Promise<AdminCmsSnapshot> {
  // Ensure we hold a fresh, verified owner JWT and attach it explicitly to every admin query
  // so PostgREST can never fall back to the anon/publishable key.
  const { client, authHeader } = await requireAdminSession('loadAdminCmsSnapshot');

  const fetchAll = async <TRow,>(
    table: string,
    maxRows: number,
    orderBy?: string
  ): Promise<TRow[]> => {
    let query = client
      .from(table)
      .select('*')
      .setHeader('Authorization', authHeader)
      .limit(maxRows);
    if (orderBy) {
      query = query.order(orderBy, { ascending: true });
    }
    const { data, error } = await query;
    if (error) {
      throw formatSupabaseError(error, table, 'select');
    }
    return (data ?? []) as TRow[];
  };

  const [publishedRows, draftRows, serviceRows, projectRows, qualificationRows, certificationRows, ventureRows] =
    await Promise.all([
      fetchAll<DbSiteContentRow>('site_content', 20),
      fetchAll<DbSiteContentRow>('site_drafts', 20),
      fetchAll<DbServiceRow>('services', 50, 'sort_order'),
      fetchAll<DbProjectRow>('projects', 100, 'sort_order'),
      fetchAll<DbQualificationRow>('qualifications', 50, 'sort_order'),
      fetchAll<DbCertificationRow>('certifications', 50, 'sort_order'),
      fetchAll<DbVentureRow>('ventures', 50, 'sort_order'),
    ]);

  const publishedSiteDocs: Partial<Record<SiteContentDocId, CmsSiteContentDoc>> = {};
  for (const row of publishedRows) {
    publishedSiteDocs[row.id] = mapSiteDocRow(row);
  }
  const drafts: Partial<Record<SiteContentDocId, CmsSiteContentDoc>> = {};
  for (const row of draftRows) {
    drafts[row.id] = mapSiteDocRow(row);
  }

  return {
    homepage: publishedSiteDocs.homepage?.payload as HomepagePayload | undefined,
    contact: publishedSiteDocs.contact?.payload as ContactAndSocialPayload | undefined,
    founder: publishedSiteDocs.founder?.payload as FounderProfilePayload | undefined,
    labels: publishedSiteDocs.labels?.payload as SiteLabelsPayload | undefined,
    publishedSiteDocs,
    drafts,
    services: serviceRows.map(mapServiceRow),
    projects: projectRows.map(mapProjectRow),
    qualifications: qualificationRows.map(mapQualificationRow),
    certifications: certificationRows.map(mapCertificationRow),
    ventures: ventureRows.map(mapVentureRow),
    hasCloudData:
      publishedRows.length > 0 ||
      draftRows.length > 0 ||
      serviceRows.length > 0 ||
      projectRows.length > 0 ||
      qualificationRows.length > 0 ||
      certificationRows.length > 0 ||
      ventureRows.length > 0,
  };
}

// ---------- Admin Verification ----------

export async function checkIsAdminUser(
  uid: string,
  email: string | null,
  emailVerified: boolean
): Promise<boolean> {
  if (!emailVerified || !uid) return false;
  return email?.toLowerCase() === PRIMARY_OWNER_EMAIL;
}

// ---------- Site Content Draft / Publish / Unpublish ----------

async function writeSiteDraftRow<K extends SiteContentDocId>(
  docId: K,
  payload: SiteContentDocMap[K],
  session: AdminSessionContext
): Promise<void> {
  const { client, uid, authHeader } = session;

  const { data: existing, error: selectError } = await client
    .from('site_drafts')
    .select('id')
    .setHeader('Authorization', authHeader)
    .eq('id', docId)
    .maybeSingle();

  if (selectError) {
    throw formatSupabaseError(selectError, 'site_drafts', 'select');
  }

  if (existing) {
    const { error: updateError } = await client
      .from('site_drafts')
      .update({
        status: 'draft',
        payload,
        updated_by: uid,
      })
      .setHeader('Authorization', authHeader)
      .eq('id', docId)
      .select('id')
      .single();

    if (updateError) {
      throw formatSupabaseError(updateError, 'site_drafts', 'update');
    }
    return;
  }

  const { error: insertError } = await client
    .from('site_drafts')
    .insert({
      id: docId,
      status: 'draft',
      payload,
      updated_by: uid,
    })
    .setHeader('Authorization', authHeader)
    .select('id')
    .single();

  if (insertError) {
    throw formatSupabaseError(insertError, 'site_drafts', 'insert');
  }
}

export async function saveSiteContentDraft<K extends SiteContentDocId>(
  docId: K,
  payload: SiteContentDocMap[K]
): Promise<void> {
  const session = await requireAdminSession(`saveSiteContentDraft:${docId}`);
  await writeSiteDraftRow(docId, payload, session);
}

async function publishSiteContentWithSession<K extends SiteContentDocId>(
  docId: K,
  payload: SiteContentDocMap[K],
  session: AdminSessionContext
): Promise<void> {
  const { client, uid, authHeader } = session;
  const { error } = await client
    .from('site_content')
    .upsert(
      {
        id: docId,
        status: 'published',
        payload,
        updated_by: uid,
      },
      { onConflict: 'id' }
    )
    .setHeader('Authorization', authHeader)
    .select('id')
    .single();
  if (error) {
    throw formatSupabaseError(error, 'site_content', 'upsert');
  }
  // Keep draft copy synced on publish using the same verified session.
  await writeSiteDraftRow(docId, payload, session);
}

export async function publishSiteContent<K extends SiteContentDocId>(
  docId: K,
  payload: SiteContentDocMap[K]
): Promise<void> {
  const session = await requireAdminSession(`publishSiteContent:${docId}`);
  await publishSiteContentWithSession(docId, payload, session);
}

export async function unpublishSiteContent(docId: SiteContentDocId): Promise<boolean> {
  const { client, uid, authHeader } = await requireAdminSession(`unpublishSiteContent:${docId}`);
  const { data, error } = await client
    .from('site_content')
    .update({ status: 'draft', updated_by: uid })
    .setHeader('Authorization', authHeader)
    .eq('id', docId)
    .select('id');
  if (error) {
    throw formatSupabaseError(error, 'site_content', 'update');
  }
  return Boolean(data && data.length > 0);
}

// ---------- Services CRUD ----------

export async function saveServiceRecord(record: CmsServiceRecord): Promise<void> {
  const { client, uid, authHeader } = await requireAdminSession('saveServiceRecord');
  const id = makeSafeSlug(record.id, 'service') as ServiceId;

  const cleanLocale = (loc: CmsServiceRecord['locales'][Language]) => ({
    title: clampStr(loc.title, 140) || 'Service',
    description: clampStr(loc.description, 600),
    deliverables: sanitizeStringList(loc.deliverables, 12),
    detailsOverview: clampStr(loc.detailsOverview, 1500),
    technologies: sanitizeStringList(loc.technologies, 16),
    idealFor: sanitizeStringList(loc.idealFor, 12),
  });

  const { error } = await client
    .from('services')
    .upsert(
      {
        id,
        index: clampStr(record.index, 8) || '01',
        sort_order: Math.max(0, Math.min(100, Number(record.order) || 0)),
        status: record.status as CmsStatus,
        locales: {
          en: cleanLocale(record.locales.en),
          fr: cleanLocale(record.locales.fr),
          ar: cleanLocale(record.locales.ar),
        },
        updated_by: uid,
      },
      { onConflict: 'id' }
    )
    .setHeader('Authorization', authHeader);

  if (error) {
    throw formatSupabaseError(error, 'services', 'upsert');
  }
}

export async function setServiceStatus(id: string, status: CmsStatus): Promise<void> {
  const { client, uid, authHeader } = await requireAdminSession('setServiceStatus');
  const { error } = await client
    .from('services')
    .update({ status, updated_by: uid })
    .setHeader('Authorization', authHeader)
    .eq('id', id);
  if (error) {
    throw formatSupabaseError(error, 'services', 'update');
  }
}

export async function deleteServiceRecord(id: string): Promise<void> {
  const { client, authHeader } = await requireAdminSession('deleteServiceRecord');
  const { error } = await client
    .from('services')
    .delete()
    .setHeader('Authorization', authHeader)
    .eq('id', id);
  if (error) {
    throw formatSupabaseError(error, 'services', 'delete');
  }
}

// ---------- Projects CRUD ----------

export async function saveProjectRecord(record: CmsProjectRecord): Promise<string> {
  const { client, uid, authHeader } = await requireAdminSession('saveProjectRecord');
  const id = makeSafeSlug(record.id || record.title.en, 'project');

  if (!isSafeMediaUrl(record.image)) {
    throw new Error('Project cover image must be an https:// URL or valid /assets/ path.');
  }
  if (record.liveUrl && !isSafeExternalUrl(record.liveUrl)) {
    throw new Error('Optional live project URL must start with https:// or http://.');
  }

  const { error } = await client
    .from('projects')
    .upsert(
      {
        id,
        status: record.status,
        is_demo: Boolean(record.isDemo),
        category: record.category,
        related_service: record.relatedService,
        sort_order: Math.max(0, Math.min(500, Number(record.order) || 0)),
        image: clampStr(record.image, 1200),
        image_path: clampStr(record.imagePath, 500),
        gallery: sanitizeGallery(record.gallery),
        technologies: sanitizeStringList(record.technologies, 20),
        live_url: clampStr(record.liveUrl, 600),
        category_label: sanitizeLocaleText(record.categoryLabel, 80),
        title: sanitizeLocaleText(record.title, 180),
        short_description: sanitizeLocaleText(record.shortDescription, 500),
        overview: sanitizeLocaleText(record.overview, 2000),
        deliverables: sanitizeLocaleList(record.deliverables, 16),
        image_alt: sanitizeLocaleText(record.imageAlt, 280),
        updated_by: uid,
      },
      { onConflict: 'id' }
    )
    .setHeader('Authorization', authHeader);

  if (error) {
    throw formatSupabaseError(error, 'projects', 'upsert');
  }
  return id;
}

export async function setProjectStatus(id: string, status: CmsStatus): Promise<void> {
  const { client, uid, authHeader } = await requireAdminSession('setProjectStatus');
  const { error } = await client
    .from('projects')
    .update({ status, updated_by: uid })
    .setHeader('Authorization', authHeader)
    .eq('id', id);
  if (error) {
    throw formatSupabaseError(error, 'projects', 'update');
  }
}

export async function deleteProjectRecord(id: string): Promise<void> {
  const { client, authHeader } = await requireAdminSession('deleteProjectRecord');
  const { error } = await client
    .from('projects')
    .delete()
    .setHeader('Authorization', authHeader)
    .eq('id', id);
  if (error) {
    throw formatSupabaseError(error, 'projects', 'delete');
  }
}

// ---------- Qualifications CRUD (text cards only, no images) ----------

export async function saveQualificationRecord(record: CmsQualificationRecord): Promise<string> {
  const { client, uid, authHeader } = await requireAdminSession('saveQualificationRecord');
  const id = makeSafeSlug(record.id || record.titleEn, 'degree');

  const { error } = await client
    .from('qualifications')
    .upsert(
      {
        id,
        index: clampStr(record.index, 8) || '01',
        icon: record.icon,
        sort_order: Math.max(0, Math.min(100, Number(record.order) || 0)),
        status: record.status,
        level_label: sanitizeLocaleText(record.levelLabel, 60),
        title_ar: clampStr(record.titleAr, 240),
        title_en: clampStr(record.titleEn, 240),
        title_fr: clampStr(record.titleFr, 240),
        updated_by: uid,
      },
      { onConflict: 'id' }
    )
    .setHeader('Authorization', authHeader);

  if (error) {
    throw formatSupabaseError(error, 'qualifications', 'upsert');
  }
  return id;
}

export async function setQualificationStatus(id: string, status: CmsStatus): Promise<void> {
  const { client, uid, authHeader } = await requireAdminSession('setQualificationStatus');
  const { error } = await client
    .from('qualifications')
    .update({ status, updated_by: uid })
    .setHeader('Authorization', authHeader)
    .eq('id', id);
  if (error) {
    throw formatSupabaseError(error, 'qualifications', 'update');
  }
}

export async function deleteQualificationRecord(id: string): Promise<void> {
  const { client, authHeader } = await requireAdminSession('deleteQualificationRecord');
  const { error } = await client
    .from('qualifications')
    .delete()
    .setHeader('Authorization', authHeader)
    .eq('id', id);
  if (error) {
    throw formatSupabaseError(error, 'qualifications', 'delete');
  }
}

// ---------- Certifications CRUD ----------

export async function saveCertificationRecord(record: CmsCertificationRecord): Promise<string> {
  const { client, uid, authHeader } = await requireAdminSession('saveCertificationRecord');
  const id = makeSafeSlug(record.id || record.titleEn, 'cert');

  if (record.image && !isSafeMediaUrl(record.image)) {
    throw new Error('Certificate image must be an https:// URL or valid /assets/ path.');
  }

  const { error } = await client
    .from('certifications')
    .upsert(
      {
        id,
        sort_order: Math.max(0, Math.min(100, Number(record.order) || 0)),
        status: record.status,
        organization: clampStr(record.organization, 200),
        organization_mark: clampStr(record.organizationMark, 40) || 'CERT',
        title_ar: clampStr(record.titleAr, 240),
        title_en: clampStr(record.titleEn, 240),
        title_fr: clampStr(record.titleFr, 240),
        completion_date: sanitizeLocaleText(record.completionDate, 80),
        holder: clampStr(record.holder, 200),
        image: clampStr(record.image, 1200),
        image_path: clampStr(record.imagePath, 500),
        updated_by: uid,
      },
      { onConflict: 'id' }
    )
    .setHeader('Authorization', authHeader);

  if (error) {
    throw formatSupabaseError(error, 'certifications', 'upsert');
  }
  return id;
}

export async function setCertificationStatus(id: string, status: CmsStatus): Promise<void> {
  const { client, uid, authHeader } = await requireAdminSession('setCertificationStatus');
  const { error } = await client
    .from('certifications')
    .update({ status, updated_by: uid })
    .setHeader('Authorization', authHeader)
    .eq('id', id);
  if (error) {
    throw formatSupabaseError(error, 'certifications', 'update');
  }
}

export async function deleteCertificationRecord(id: string): Promise<void> {
  const { client, authHeader } = await requireAdminSession('deleteCertificationRecord');
  const { error } = await client
    .from('certifications')
    .delete()
    .setHeader('Authorization', authHeader)
    .eq('id', id);
  if (error) {
    throw formatSupabaseError(error, 'certifications', 'delete');
  }
}

// ---------- Ventures CRUD (TAWARLI, GR AUDITNA, etc.) ----------

export async function saveVentureRecord(record: CmsVentureRecord): Promise<string> {
  const { client, uid, authHeader } = await requireAdminSession('saveVentureRecord');
  const id = makeSafeSlug(record.id || record.ventureName, 'venture');

  const { error } = await client
    .from('ventures')
    .upsert(
      {
        id,
        index: clampStr(record.index, 8) || '01',
        icon: record.icon,
        sort_order: Math.max(0, Math.min(100, Number(record.order) || 0)),
        status: record.status,
        role_label: sanitizeLocaleText(record.roleLabel, 80),
        venture_name: clampStr(record.ventureName, 120),
        venture_subtitle: clampStr(record.ventureSubtitle, 180),
        title_ar: clampStr(record.titleAr, 240),
        title_en: clampStr(record.titleEn, 240),
        title_fr: clampStr(record.titleFr, 240),
        description: sanitizeLocaleText(record.description, 1000),
        updated_by: uid,
      },
      { onConflict: 'id' }
    )
    .setHeader('Authorization', authHeader);

  if (error) {
    throw formatSupabaseError(error, 'ventures', 'upsert');
  }
  return id;
}

export async function setVentureStatus(id: string, status: CmsStatus): Promise<void> {
  const { client, uid, authHeader } = await requireAdminSession('setVentureStatus');
  const { error } = await client
    .from('ventures')
    .update({ status, updated_by: uid })
    .setHeader('Authorization', authHeader)
    .eq('id', id);
  if (error) {
    throw formatSupabaseError(error, 'ventures', 'update');
  }
}

export async function deleteVentureRecord(id: string): Promise<void> {
  const { client, authHeader } = await requireAdminSession('deleteVentureRecord');
  const { error } = await client
    .from('ventures')
    .delete()
    .setHeader('Authorization', authHeader)
    .eq('id', id);
  if (error) {
    throw formatSupabaseError(error, 'ventures', 'delete');
  }
}

// ---------- Explicit One-Click Seed Action (Admin Only) ----------

export async function seedCurrentDefaultsToSupabase(): Promise<void> {
  const session = await requireAdminSession('seedCurrentDefaultsToSupabase');
  await publishSiteContentWithSession('homepage', buildDefaultHomepagePayload(), session);
  await publishSiteContentWithSession('contact', buildDefaultContactPayload(), session);
  await publishSiteContentWithSession('founder', buildDefaultFounderPayload(), session);
  await publishSiteContentWithSession('labels', buildDefaultLabelsPayload(), session);

  await Promise.all(buildDefaultServices().map((service) => saveServiceRecord(service)));
  await Promise.all(buildDefaultProjects().map((project) => saveProjectRecord(project)));
  await Promise.all(buildDefaultQualifications().map((q) => saveQualificationRecord(q)));
  await Promise.all(buildDefaultCertifications().map((c) => saveCertificationRecord(c)));
  await Promise.all(buildDefaultVentures().map((v) => saveVentureRecord(v)));
}

// ---------- Public Mapper Helper ----------

export function cmsProjectToPublicProject(record: CmsProjectRecord): ProjectItem {
  return {
    id: record.id,
    isDemo: record.isDemo,
    category: record.category,
    categoryLabel: record.categoryLabel,
    title: record.title,
    shortDescription: record.shortDescription,
    overview: record.overview,
    technologies: record.technologies,
    deliverables: record.deliverables,
    relatedService: record.relatedService,
    image: record.image,
    imageAlt: record.imageAlt,
    liveUrl: record.liveUrl || undefined,
    gallery: record.gallery,
  };
}

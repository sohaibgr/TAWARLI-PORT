import { useEffect, useState } from 'react';
import { Check, EyeOff, Loader2, Save } from 'lucide-react';
import {
  buildDefaultContactPayload,
  buildDefaultFounderPayload,
  buildDefaultHomepagePayload,
  buildDefaultLabelsPayload,
  publishSiteContent,
  saveSiteContentDraft,
  unpublishSiteContent,
} from '../../services/cmsService';
import type {
  AdminCmsSnapshot,
  ContactAndSocialPayload,
  FounderProfilePayload,
  HomepagePayload,
  SiteContentDocId,
  SiteLabelsPayload,
} from '../../types/cms';
import {
  ADMIN_INPUT_CLASS,
  ImageUploadField,
  LocaleInputGroup,
  StatusBadge,
} from './AdminShared';

interface SiteContentEditorProps {
  docId: SiteContentDocId;
  snapshot: AdminCmsSnapshot;
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error', message: string) => void;
}

export function SiteContentEditor({
  docId,
  snapshot,
  onRefresh,
  onToast,
}: SiteContentEditorProps) {
  const [homepage, setHomepage] = useState<HomepagePayload>(() => buildDefaultHomepagePayload());
  const [contact, setContact] = useState<ContactAndSocialPayload>(() => buildDefaultContactPayload());
  const [founder, setFounder] = useState<FounderProfilePayload>(() => buildDefaultFounderPayload());
  const [labels, setLabels] = useState<SiteLabelsPayload>(() => buildDefaultLabelsPayload());
  const [busyAction, setBusyAction] = useState<'draft' | 'publish' | 'unpublish' | null>(null);

  useEffect(() => {
    const draftPayload = snapshot.drafts[docId]?.payload;
    const pubPayload = snapshot.publishedSiteDocs[docId]?.payload;
    const active = draftPayload || pubPayload;

    if (docId === 'homepage') {
      setHomepage({ ...buildDefaultHomepagePayload(), ...((active as HomepagePayload) || {}) });
    } else if (docId === 'contact') {
      setContact({
        ...buildDefaultContactPayload(),
        ...((active as ContactAndSocialPayload) || {}),
      });
    } else if (docId === 'founder') {
      setFounder({ ...buildDefaultFounderPayload(), ...((active as FounderProfilePayload) || {}) });
    } else if (docId === 'labels') {
      setLabels({ ...buildDefaultLabelsPayload(), ...((active as SiteLabelsPayload) || {}) });
    }
  }, [docId, snapshot]);

  const currentPublishedStatus = snapshot.publishedSiteDocs[docId]?.status || 'draft';

  const getCurrentPayload = () => {
    if (docId === 'homepage') return homepage;
    if (docId === 'contact') return contact;
    if (docId === 'founder') return founder;
    return labels;
  };

  const handleSaveDraft = async () => {
    setBusyAction('draft');
    try {
      if (docId === 'homepage') await saveSiteContentDraft('homepage', homepage);
      else if (docId === 'contact') await saveSiteContentDraft('contact', contact);
      else if (docId === 'founder') await saveSiteContentDraft('founder', founder);
      else await saveSiteContentDraft('labels', labels);
      await onRefresh();
      onToast('success', 'Draft saved privately to Supabase.');
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Failed to save draft.');
    } finally {
      setBusyAction(null);
    }
  };

  const handlePublish = async () => {
    setBusyAction('publish');
    try {
      if (docId === 'homepage') await publishSiteContent('homepage', homepage);
      else if (docId === 'contact') await publishSiteContent('contact', contact);
      else if (docId === 'founder') await publishSiteContent('founder', founder);
      else await publishSiteContent('labels', labels);
      await onRefresh();
      onToast('success', 'Published! Changes are now live on the public website.');
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Failed to publish changes.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleUnpublish = async () => {
    setBusyAction('unpublish');
    try {
      const updated = await unpublishSiteContent(docId);
      await onRefresh();
      onToast(
        'success',
        updated
          ? 'Section unpublished. Public site will fall back to built-in defaults.'
          : 'This section is not currently published in Supabase (draft only).'
      );
    } catch (error) {
      onToast('error', error instanceof Error ? error.message : 'Failed to unpublish.');
    } finally {
      setBusyAction(null);
    }
  };

  const headerMeta: Record<SiteContentDocId, { title: string; subtitle: string }> = {
    homepage: {
      title: 'Homepage & Brand Assets',
      subtitle: 'Manage hero headlines, brand slogans, official hero visual, and About section copy across EN, FR, and AR.',
    },
    contact: {
      title: 'Contact & Social Links',
      subtitle: 'Update WhatsApp, Email, availability text, contact copy, and official Facebook, Instagram, and LinkedIn links.',
    },
    founder: {
      title: 'Founder Identity, Bio & Portrait',
      subtitle: 'Manage Sohaib Gourayi / صهيب قورايي profile copy, section headings, and upload the original portrait image to Supabase Storage.',
    },
    labels: {
      title: 'Translations & Section Labels',
      subtitle: 'Edit navigation links, section headings, and footer copy in English, French, and Arabic.',
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            {headerMeta[docId].title}
          </h2>
          <p className="text-sm text-[#A8B5C7] mt-1">{headerMeta[docId].subtitle}</p>
        </div>
        <StatusBadge status={currentPublishedStatus} />
      </div>

      <div className="tawarli-glass rounded-xl p-6 space-y-7">
        {docId === 'homepage' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Brand Name</label>
                <input
                  type="text"
                  value={homepage.brandName}
                  onChange={(e) => setHomepage({ ...homepage, brandName: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Tagline</label>
                <input
                  type="text"
                  value={homepage.tagline}
                  onChange={(e) => setHomepage({ ...homepage, tagline: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Secondary Slogan</label>
                <input
                  type="text"
                  value={homepage.secondarySlogan}
                  onChange={(e) => setHomepage({ ...homepage, secondarySlogan: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <ImageUploadField
              label="Hero Studio Visual Asset"
              hint="Upload a replacement hero banner to Supabase Storage (optimized up to 1920px WebP)."
              imageUrl={homepage.heroImage}
              storagePath={homepage.heroImagePath}
              folder={{ kind: 'asset', slot: 'hero' }}
              maxDimension={1920}
              onUploaded={({ url, path, summary }) => {
                setHomepage((prev) => ({ ...prev, heroImage: url, heroImagePath: path }));
                onToast('success', `Hero visual uploaded (${summary}). Click Publish Changes to apply.`);
              }}
              onRemoved={() => {
                setHomepage((prev) => ({ ...prev, heroImage: '', heroImagePath: '' }));
                onToast('success', 'Hero visual cleared.');
              }}
              onError={(msg) => onToast('error', msg)}
            />

            <LocaleInputGroup label="Hero Kicker" value={homepage.kicker} onChange={(kicker) => setHomepage({ ...homepage, kicker })} />
            <LocaleInputGroup label="Hero Headline Line 1" value={homepage.headlineLine1} onChange={(headlineLine1) => setHomepage({ ...homepage, headlineLine1 })} />
            <LocaleInputGroup label="Hero Headline Line 2" value={homepage.headlineLine2} onChange={(headlineLine2) => setHomepage({ ...homepage, headlineLine2 })} />
            <LocaleInputGroup label="Hero Subheadline" value={homepage.subheadline} onChange={(subheadline) => setHomepage({ ...homepage, subheadline })} />
            <LocaleInputGroup label="Hero Description" multiline value={homepage.description} onChange={(description) => setHomepage({ ...homepage, description })} />
            <LocaleInputGroup label="Primary CTA Button" value={homepage.ctaStart} onChange={(ctaStart) => setHomepage({ ...homepage, ctaStart })} />
            <LocaleInputGroup label="Secondary CTA Button" value={homepage.ctaServices} onChange={(ctaServices) => setHomepage({ ...homepage, ctaServices })} />

            <div className="pt-4 border-t border-white/[0.08] space-y-6">
              <LocaleInputGroup label="About Kicker" value={homepage.aboutKicker} onChange={(aboutKicker) => setHomepage({ ...homepage, aboutKicker })} />
              <LocaleInputGroup label="About Title Line 1" value={homepage.aboutTitleLine1} onChange={(aboutTitleLine1) => setHomepage({ ...homepage, aboutTitleLine1 })} />
              <LocaleInputGroup label="About Title Line 2" value={homepage.aboutTitleLine2} onChange={(aboutTitleLine2) => setHomepage({ ...homepage, aboutTitleLine2 })} />
              <LocaleInputGroup label="About Description 1" multiline value={homepage.aboutDescription1} onChange={(aboutDescription1) => setHomepage({ ...homepage, aboutDescription1 })} />
              <LocaleInputGroup label="About Description 2" multiline value={homepage.aboutDescription2} onChange={(aboutDescription2) => setHomepage({ ...homepage, aboutDescription2 })} />
            </div>
          </>
        )}

        {docId === 'contact' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Official Email</label>
                <input
                  type="email"
                  dir="ltr"
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Availability / Location</label>
                <input
                  type="text"
                  value={contact.location}
                  onChange={(e) => setContact({ ...contact, location: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">WhatsApp Digits (no + or spaces)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={contact.whatsappDigits}
                  onChange={(e) => setContact({ ...contact, whatsappDigits: e.target.value.replace(/[^\d]/g, '') })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">WhatsApp Display Label</label>
                <input
                  type="text"
                  dir="ltr"
                  value={contact.whatsappDisplay}
                  onChange={(e) => setContact({ ...contact, whatsappDisplay: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/[0.08]">
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Facebook URL</label>
                <input
                  type="url"
                  dir="ltr"
                  value={contact.facebook}
                  onChange={(e) => setContact({ ...contact, facebook: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Instagram URL</label>
                <input
                  type="url"
                  dir="ltr"
                  value={contact.instagram}
                  onChange={(e) => setContact({ ...contact, instagram: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">LinkedIn URL</label>
                <input
                  type="url"
                  dir="ltr"
                  value={contact.linkedin}
                  onChange={(e) => setContact({ ...contact, linkedin: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="space-y-6 pt-4 border-t border-white/[0.08]">
              <LocaleInputGroup label="Contact Kicker" value={contact.contactKicker} onChange={(contactKicker) => setContact({ ...contact, contactKicker })} />
              <LocaleInputGroup label="Contact Title" value={contact.contactTitle} onChange={(contactTitle) => setContact({ ...contact, contactTitle })} />
              <LocaleInputGroup label="Contact Subtitle" multiline value={contact.contactSubtitle} onChange={(contactSubtitle) => setContact({ ...contact, contactSubtitle })} />
              <LocaleInputGroup label="Contact Form Notice" multiline value={contact.activationNotice} onChange={(activationNotice) => setContact({ ...contact, activationNotice })} />
              <LocaleInputGroup label="WhatsApp Button Label" value={contact.chatOnWhatsApp} onChange={(chatOnWhatsApp) => setContact({ ...contact, chatOnWhatsApp })} />
            </div>
          </>
        )}

        {docId === 'founder' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Founder Name (English)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={founder.founderNameEn}
                  onChange={(e) => setFounder({ ...founder, founderNameEn: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8B5C7] mb-1.5">Founder Name (Arabic)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={founder.founderNameAr}
                  onChange={(e) => setFounder({ ...founder, founderNameAr: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} font-arabic`}
                />
              </div>
            </div>

            <ImageUploadField
              label="Original Founder Portrait"
              hint="Upload your authentic photograph. Public visitors can view it but cannot upload or replace it."
              imageUrl={founder.portraitUrl}
              storagePath={founder.portraitPath}
              folder={{ kind: 'founder' }}
              maxDimension={1600}
              onUploaded={({ url, path, summary }) => {
                setFounder((prev) => ({ ...prev, portraitUrl: url, portraitPath: path }));
                onToast('success', `Founder portrait uploaded (${summary}). Click Publish Changes to show it live.`);
              }}
              onRemoved={() => {
                setFounder((prev) => ({ ...prev, portraitUrl: '', portraitPath: '' }));
                onToast('success', 'Founder portrait removed.');
              }}
              onError={(msg) => onToast('error', msg)}
            />

            <LocaleInputGroup label="Section Kicker" value={founder.kicker} onChange={(kicker) => setFounder({ ...founder, kicker })} />
            <LocaleInputGroup label="Role / Position" value={founder.position} onChange={(position) => setFounder({ ...founder, position })} />
            <LocaleInputGroup label="Headline" value={founder.headline} onChange={(headline) => setFounder({ ...founder, headline })} />
            <LocaleInputGroup label="Biography Paragraph 1" multiline value={founder.description1} onChange={(description1) => setFounder({ ...founder, description1 })} />
            <LocaleInputGroup label="Biography Paragraph 2" multiline value={founder.description2} onChange={(description2) => setFounder({ ...founder, description2 })} />
            <LocaleInputGroup label="CTA Button Label" value={founder.connectCta} onChange={(connectCta) => setFounder({ ...founder, connectCta })} />

            <div className="pt-4 border-t border-white/[0.08] space-y-6">
              <LocaleInputGroup label="Academic Section Title" value={founder.academicTitle} onChange={(academicTitle) => setFounder({ ...founder, academicTitle })} />
              <LocaleInputGroup label="Certifications Section Title" value={founder.certificationsTitle} onChange={(certificationsTitle) => setFounder({ ...founder, certificationsTitle })} />
              <LocaleInputGroup label="Experience Section Title" value={founder.experienceTitle} onChange={(experienceTitle) => setFounder({ ...founder, experienceTitle })} />
            </div>
          </>
        )}

        {docId === 'labels' && (
          <div className="space-y-6">
            <LocaleInputGroup label="Navigation: Home" value={labels.navHome} onChange={(navHome) => setLabels({ ...labels, navHome })} />
            <LocaleInputGroup label="Navigation: About" value={labels.navAbout} onChange={(navAbout) => setLabels({ ...labels, navAbout })} />
            <LocaleInputGroup label="Navigation: Services" value={labels.navServices} onChange={(navServices) => setLabels({ ...labels, navServices })} />
            <LocaleInputGroup label="Navigation: Projects" value={labels.navProjects} onChange={(navProjects) => setLabels({ ...labels, navProjects })} />
            <LocaleInputGroup label="Navigation: Founder" value={labels.navFounder} onChange={(navFounder) => setLabels({ ...labels, navFounder })} />
            <LocaleInputGroup label="Navigation: Contact" value={labels.navContact} onChange={(navContact) => setLabels({ ...labels, navContact })} />
            <LocaleInputGroup label="Header Button: Start a Project" value={labels.navStartProject} onChange={(navStartProject) => setLabels({ ...labels, navStartProject })} />
            <div className="pt-4 border-t border-white/[0.08] space-y-6">
              <LocaleInputGroup label="Services Section Title" value={labels.servicesTitle} onChange={(servicesTitle) => setLabels({ ...labels, servicesTitle })} />
              <LocaleInputGroup label="Portfolio Section Title" value={labels.portfolioTitle} onChange={(portfolioTitle) => setLabels({ ...labels, portfolioTitle })} />
              <LocaleInputGroup label="Portfolio Demo Notice" multiline value={labels.portfolioDemoNotice} onChange={(portfolioDemoNotice) => setLabels({ ...labels, portfolioDemoNotice })} />
              <LocaleInputGroup label="Why Choose Section Title" value={labels.whyChooseTitle} onChange={(whyChooseTitle) => setLabels({ ...labels, whyChooseTitle })} />
              <LocaleInputGroup label="Process Section Title" value={labels.processTitle} onChange={(processTitle) => setLabels({ ...labels, processTitle })} />
              <LocaleInputGroup label="Footer Copyright Label" value={labels.footerRights} onChange={(footerRights) => setLabels({ ...labels, footerRights })} />
            </div>
          </div>
        )}

        {/* Action bar */}
        <div className="pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#A8B5C7]">
            {getCurrentPayload() ? 'Draft saves privately before publishing live.' : ''}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleUnpublish()}
              className="tawarli-btn-secondary min-h-[42px] px-4 py-2 text-xs font-medium"
            >
              {busyAction === 'unpublish' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              <span>Unpublish</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleSaveDraft()}
              className="tawarli-btn-secondary min-h-[42px] px-5 py-2 text-xs font-semibold"
            >
              {busyAction === 'draft' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handlePublish()}
              className="tawarli-btn-primary min-h-[42px] px-5 py-2 text-xs font-semibold"
            >
              {busyAction === 'publish' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              <span>Publish Changes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

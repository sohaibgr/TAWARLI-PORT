import { Lock, Mail } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { TranslationContent } from '../data/translations';
import { getMailtoDirectHref, getWhatsAppDirectHref } from '../services/contactService';
import type { ServiceId } from '../types/site';
import { SocialLinksGroup } from './SocialIcons';
import { TawarliLogo } from './TawarliLogo';
import { WhatsAppIcon } from './WhatsAppIcon';

interface FooterProps {
  nav: TranslationContent['nav'];
  services: TranslationContent['services']['items'];
  footer: TranslationContent['footer'];
  brandName?: string;
  tagline?: string;
  secondarySlogan?: string;
  contact?: {
    email: string;
    whatsappDigits: string;
    whatsappDisplay: string;
  };
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
  };
  onSelectService: (serviceId: ServiceId) => void;
  onOpenAdmin?: () => void;
}

export function Footer({
  nav,
  services,
  footer,
  brandName = SITE_CONFIG.brandName,
  tagline = SITE_CONFIG.tagline,
  secondarySlogan = SITE_CONFIG.secondarySlogan,
  contact,
  socialLinks,
  onSelectService,
  onOpenAdmin,
}: FooterProps) {
  const activeEmail = contact?.email || SITE_CONFIG.contact.email;
  const activeWhatsappDisplay = contact?.whatsappDisplay || SITE_CONFIG.contact.whatsappDisplay;
  const navLinks = [
    { href: '#home', label: nav.home },
    { href: '#about', label: nav.about },
    { href: '#services', label: nav.services },
    { href: '#projects', label: nav.projects },
    { href: '#founder', label: nav.founder },
    { href: '#contact', label: nav.contact },
  ];

  const directWhatsApp = getWhatsAppDirectHref(contact?.whatsappDigits);
  const directMailto = getMailtoDirectHref(activeEmail);

  return (
    <footer className="bg-[#030712] border-t border-white/[0.08] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/[0.08]">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <a href="#home" aria-label="TAWARLI Home">
              <TawarliLogo />
            </a>
            <p className="font-display text-sm font-semibold tracking-[0.1em] text-[#00D5FF]">
              {tagline}
            </p>
            <p className="text-xs tracking-[0.18em] text-[#A8B5C7]">
              {secondarySlogan}
            </p>

            <div className="pt-2 space-y-2 text-sm">
              <a
                href={directWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#25D366] hover:text-white transition-all duration-200 hover:-translate-y-0.5 font-medium"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span dir="ltr">{activeWhatsappDisplay}</span>
              </a>
              <div>
                <a
                  href={directMailto}
                  className="tawarli-social-link gap-2"
                >
                  <Mail className="w-4 h-4 text-[#00D5FF] shrink-0" />
                  <span className="truncate">{activeEmail}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Navigation column */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              {footer.navigation}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A8B5C7]">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services column */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              {footer.services}
            </h3>
            <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-[#A8B5C7]">
              {services.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => onSelectService(service.id)}
                    className="hover:text-white transition-colors text-start cursor-pointer"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Social & direct column */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              {footer.connect}
            </h3>

            <SocialLinksGroup compact socialLinks={socialLinks} />

            <div className="mt-4 flex items-center gap-2.5">
              <a
                href={directWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp ${activeWhatsappDisplay}`}
                className="tawarli-icon-btn-whatsapp w-10 h-10"
              >
                <WhatsAppIcon className="w-4 h-4" />
              </a>
              <a
                href={directMailto}
                aria-label={`Email ${activeEmail}`}
                className="tawarli-icon-btn w-10 h-10"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A8B5C7]">
          <p>
            © {SITE_CONFIG.copyrightYear} {brandName}. {footer.rights}
          </p>
          <div className="flex items-center gap-4">
            <p className="text-[#A8B5C7]/80">{tagline}</p>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-[#A8B5C7]/70 hover:text-[#00D5FF] transition-colors cursor-pointer"
                aria-label="Open private Admin Dashboard"
              >
                <Lock className="w-3 h-3" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

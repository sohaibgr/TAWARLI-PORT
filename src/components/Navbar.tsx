import { useEffect, useState } from 'react';
import { Mail, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { TranslationContent } from '../data/translations';
import { getMailtoDirectHref, getWhatsAppDirectHref } from '../services/contactService';
import type { Language } from '../types/site';
import { TawarliLogo } from './TawarliLogo';
import { WhatsAppIcon } from './WhatsAppIcon';

interface NavbarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: TranslationContent['nav'];
  contact?: {
    email: string;
    whatsappDigits: string;
    whatsappDisplay: string;
  };
  onStartProject: () => void;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'AR' },
];

export function Navbar({ language, onLanguageChange, t, contact, onStartProject }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { href: '#home', label: t.home },
    { href: '#about', label: t.about },
    { href: '#services', label: t.services },
    { href: '#projects', label: t.projects },
    { href: '#founder', label: t.founder },
    { href: '#contact', label: t.contact },
  ];

  const activeEmail = contact?.email || SITE_CONFIG.contact.email;
  const activeWhatsappDisplay = contact?.whatsappDisplay || SITE_CONFIG.contact.whatsappDisplay;
  const whatsappHref = getWhatsAppDirectHref(contact?.whatsappDigits);
  const mailtoHref = getMailtoDirectHref(activeEmail);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled || menuOpen
          ? 'bg-[#030712]/90 backdrop-blur-xl border-b border-white/[0.08]'
          : 'bg-gradient-to-b from-[#030712]/80 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-6">
        <a
          href="#home"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D5FF] rounded-md shrink-0"
          aria-label="TAWARLI Home"
        >
          <TawarliLogo />
        </a>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="tawarli-nav-link text-[0.875rem] font-medium"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions: Language switcher + direct contact + Start a Project */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${activeWhatsappDisplay}`}
              title={`WhatsApp ${activeWhatsappDisplay}`}
              className="tawarli-icon-btn-whatsapp w-9 h-9"
            >
              <WhatsAppIcon className="w-4 h-4" />
            </a>
            <a
              href={mailtoHref}
              aria-label={`Email ${activeEmail}`}
              title={activeEmail}
              className="tawarli-icon-btn w-9 h-9"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>

          <div
            className="flex items-center rounded-[10px] border border-white/[0.12] bg-[#061225]/80 p-0.5"
            role="group"
            aria-label="Language selector"
          >
            {LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  className="tawarli-lang-btn px-2.5 py-1 text-xs"
                  aria-pressed={active}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onStartProject}
            className="tawarli-btn-primary min-h-[38px] px-4.5 py-2 text-[0.84rem]"
          >
            {t.startProject}
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="tawarli-icon-btn lg:hidden w-11 h-11 text-white"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? t.closeMenu : t.openMenu}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#030712]/98 backdrop-blur-xl px-5 pb-6 pt-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="py-3 px-2 text-base font-medium text-[#A8B5C7] active:text-white active:bg-[#087BFF]/10 rounded-md border-b border-white/[0.06] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-5 pt-4 border-t border-white/[0.08] flex flex-col gap-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="tawarli-btn-whatsapp-outline min-h-[46px] px-4 py-2.5 text-sm"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span dir="ltr">WhatsApp · {activeWhatsappDisplay}</span>
            </a>
            <a
              href={mailtoHref}
              className="tawarli-btn-secondary min-h-[46px] px-4 py-2.5 text-sm"
            >
              <Mail className="w-4 h-4 text-[#00D5FF]" />
              <span className="truncate">{activeEmail}</span>
            </a>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div
              className="inline-flex items-center rounded-[10px] border border-white/[0.12] bg-[#061225] p-1 self-start"
              role="group"
              aria-label="Language selector"
            >
              {LANGUAGES.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onLanguageChange(lang.code)}
                    className="tawarli-lang-btn min-w-[46px] min-h-[38px] px-3 text-xs"
                    aria-pressed={active}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onStartProject();
              }}
              className="tawarli-btn-primary min-h-[46px] px-5 py-2.5 text-sm"
            >
              {t.startProject}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

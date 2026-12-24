/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { FounderSection } from './components/FounderSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PortfolioSection } from './components/PortfolioSection';
import { ProcessSection } from './components/ProcessSection';
import { ServicesSection } from './components/ServicesSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { AuthProvider } from './context/AuthContext';
import { usePublicContent } from './hooks/usePublicContent';
import type { Language, ServiceId } from './types/site';

const LANGUAGE_STORAGE_KEY = 'tawarli_language_v1';

function detectAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash;
  const params = new URLSearchParams(window.location.search);
  return (
    path === '/admin' ||
    hash === '#admin' ||
    hash === '#/admin' ||
    hash.startsWith('#admin') ||
    params.get('admin') === '1'
  );
}

function TawarliAppShell() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => detectAdminRoute());
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'en' || saved === 'fr' || saved === 'ar') return saved;
    } catch {
      // Ignore storage access errors.
    }
    return 'en';
  });

  const [preselectedService, setPreselectedService] = useState<ServiceId | ''>('');

  const {
    siteMeta,
    content,
    projects,
    qualifications,
    certifications,
    ventures,
    refresh: refreshPublicCms,
  } = usePublicContent(language, !isAdminRoute);

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(detectAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    const dir = !isAdminRoute && language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = isAdminRoute ? 'en' : language;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage access errors.
    }
  }, [language, isAdminRoute]);

  const openAdmin = useCallback(() => {
    window.history.pushState({}, '', '/#admin');
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const backToSite = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const scrollToContact = useCallback((serviceId?: ServiceId) => {
    if (serviceId) {
      setPreselectedService(serviceId);
    }
    const target = document.getElementById('contact');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  if (isAdminRoute) {
    return (
      <AdminDashboard
        onBackToSite={backToSite}
        onCmsPublished={refreshPublicCms}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#030712] text-white flex flex-col">
      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        t={content.nav}
        contact={siteMeta.contact}
        onStartProject={() => scrollToContact()}
      />

      <main className="flex-1">
        <HeroSection
          t={content.hero}
          brandName={siteMeta.brandName}
          tagline={siteMeta.tagline}
          secondarySlogan={siteMeta.secondarySlogan}
          heroImage={siteMeta.heroImage}
          contact={siteMeta.contact}
          onStartProject={() => scrollToContact()}
        />
        <AboutSection t={content.about} />
        <ServicesSection
          t={content.services}
          onSelectService={(serviceId) => scrollToContact(serviceId)}
        />
        <WhyChooseSection t={content.whyChoose} />
        <PortfolioSection
          language={language}
          t={content.portfolio}
          projects={projects}
          onRequestSimilar={(serviceId) => scrollToContact(serviceId)}
        />
        <ProcessSection t={content.process} />
        <FounderSection
          language={language}
          t={content.founder}
          founderNameEn={siteMeta.founderNameEn}
          founderNameAr={siteMeta.founderNameAr}
          portraitUrl={siteMeta.portraitUrl}
          socialLinks={siteMeta.social}
          qualifications={qualifications}
          certifications={certifications}
          ventures={ventures}
          onStartProject={() => scrollToContact()}
        />
        <ContactSection
          language={language}
          t={content.contact}
          services={content.services.items}
          preselectedService={preselectedService}
          contact={siteMeta.contact}
          socialLinks={siteMeta.social}
        />
      </main>

      <Footer
        nav={content.nav}
        services={content.services.items}
        footer={content.footer}
        brandName={siteMeta.brandName}
        tagline={siteMeta.tagline}
        secondarySlogan={siteMeta.secondarySlogan}
        contact={siteMeta.contact}
        socialLinks={siteMeta.social}
        onSelectService={(serviceId) => scrollToContact(serviceId)}
        onOpenAdmin={openAdmin}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TawarliAppShell />
    </AuthProvider>
  );
}

import { type FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Info,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { TranslationContent } from '../data/translations';
import {
  buildMailtoHref,
  buildWhatsAppHref,
  getMailtoDirectHref,
  getWhatsAppDirectHref,
  saveLocalInquiry,
} from '../services/contactService';
import type { ContactFormData, Language, ServiceId, StoredInquiry } from '../types/site';
import { SocialLinksGroup } from './SocialIcons';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ContactSectionProps {
  language: Language;
  t: TranslationContent['contact'];
  services: TranslationContent['services']['items'];
  preselectedService: ServiceId | '';
  contact?: {
    email: string;
    whatsappDigits: string;
    whatsappDisplay: string;
    location: string;
  };
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
  };
}

type FormErrors = Partial<Record<keyof ContactFormData, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d][\d\s\-()]{5,24}$/;

export function ContactSection({
  language,
  t,
  services,
  preselectedService,
  contact,
  socialLinks,
}: ContactSectionProps) {
  const activeEmail = contact?.email || SITE_CONFIG.contact.email;
  const activeWhatsappDigits = contact?.whatsappDigits || SITE_CONFIG.contact.whatsappDigits;
  const activeWhatsappDisplay = contact?.whatsappDisplay || SITE_CONFIG.contact.whatsappDisplay;
  const activeLocation = contact?.location || SITE_CONFIG.contact.location;
  const [formData, setFormData] = useState<ContactFormData>({
    fullName: '',
    email: '',
    phone: '',
    service: preselectedService,
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedRecord, setSubmittedRecord] = useState<StoredInquiry | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, service: preselectedService }));
      setSubmittedRecord(null);
      setErrors((prev) => ({ ...prev, service: undefined }));
    }
  }, [preselectedService]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (formData.fullName.trim().length < 2) {
      next.fullName = t.validation.nameRequired;
    }
    if (!formData.email.trim()) {
      next.email = t.validation.emailRequired;
    } else if (!EMAIL_PATTERN.test(formData.email.trim())) {
      next.email = t.validation.emailInvalid;
    }
    if (formData.phone.trim() && !PHONE_PATTERN.test(formData.phone.trim())) {
      next.phone = t.validation.phoneInvalid;
    }
    if (!formData.service) {
      next.service = t.validation.serviceRequired;
    }
    if (formData.message.trim().length < 15) {
      next.message = t.validation.messageRequired;
    }
    return next;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const record = saveLocalInquiry(
      {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        service: formData.service,
        message: formData.message.trim(),
      },
      language
    );
    setSubmittedRecord(record);
  };

  const selectedServiceTitle =
    services.find((s) => s.id === (submittedRecord?.service || formData.service))?.title || '';

  const directWhatsApp = getWhatsAppDirectHref(activeWhatsappDigits);
  const directMailto = getMailtoDirectHref(activeEmail);

  const resetForm = () => {
    setSubmittedRecord(null);
    setErrors({});
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      service: '',
      message: '',
    });
  };

  const inputBaseClass =
    'w-full min-h-[46px] px-4 py-2.5 rounded-md bg-[#030712]/80 border text-sm text-white placeholder:text-[#A8B5C7]/55 transition-colors focus:outline-none focus:ring-2 focus:ring-[#00D5FF]/60';

  return (
    <section
      id="contact"
      className="relative py-20 lg:py-28 bg-[#030712] border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left info column */}
          <div className="lg:col-span-5">
            <p className="text-[0.8125rem] font-medium text-[#00D5FF] tracking-[0.04em] mb-4">
              {t.kicker}
            </p>
            <h2 className="font-display font-bold leading-[1.06] tracking-[-0.02em] text-[clamp(1.9rem,3.4vw,2.9rem)] text-white">
              {t.title}
            </h2>
            <p className="mt-4 text-[1rem] leading-[1.68] text-[#A8B5C7]">
              {t.subtitle}
            </p>

            {/* Primary functional WhatsApp button */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={directWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="tawarli-btn-whatsapp min-h-[48px] px-6 py-2.5 text-sm font-bold"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{t.chatOnWhatsApp}</span>
              </a>
              <a
                href={directMailto}
                className="tawarli-btn-secondary min-h-[48px] px-5.5 py-2.5 text-sm font-medium"
              >
                <Mail className="w-4 h-4 text-[#00D5FF]" />
                <span>{t.emailLabel}</span>
              </a>
            </div>

            <div className="mt-9 pt-8 border-t border-white/[0.1] space-y-5">
              <h3 className="font-display text-sm font-semibold text-white">
                {t.directChannelsTitle}
              </h3>

              <a
                href={directMailto}
                className="flex items-center gap-4 group text-[#A8B5C7] hover:text-white transition-colors"
              >
                <span className="tawarli-icon-btn w-10 h-10 text-[#00D5FF] group-hover:border-[#00D5FF]/70 group-hover:bg-[#087BFF]/15 group-hover:shadow-[0_0_18px_-6px_rgba(0,213,255,0.6)]">
                  <Mail className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-[#A8B5C7]">{t.emailLabel}</span>
                  <span className="block text-sm font-medium text-white group-hover:text-[#00D5FF] transition-colors truncate">
                    {activeEmail}
                  </span>
                </span>
              </a>

              <a
                href={directWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 group text-[#A8B5C7] hover:text-white transition-colors"
              >
                <span className="tawarli-icon-btn-whatsapp w-10 h-10 group-hover:border-[#25D366] group-hover:bg-[#25D366]/22 group-hover:shadow-[0_0_18px_-6px_rgba(37,211,102,0.65)]">
                  <WhatsAppIcon className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-[#A8B5C7]">{t.whatsappLabel}</span>
                  <span className="block text-sm font-medium text-white group-hover:text-[#25D366] transition-colors tabular-nums" dir="ltr">
                    {activeWhatsappDisplay}
                  </span>
                </span>
              </a>

              <div className="flex items-center gap-4 text-[#A8B5C7]">
                <span className="w-10 h-10 rounded-[10px] bg-[#061225] border border-white/[0.12] flex items-center justify-center text-[#00D5FF] shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-[#A8B5C7]">{t.locationLabel}</span>
                  <span className="block text-sm font-medium text-white">
                    {activeLocation}
                  </span>
                </span>
              </div>

              <div className="pt-4">
                <SocialLinksGroup showLabels socialLinks={socialLinks} />
              </div>
            </div>
          </div>

          {/* Right form column */}
          <div className="lg:col-span-7">
            <div className="tawarli-glass rounded-xl p-6 sm:p-9">
              {submittedRecord ? (
                <div className="py-4">
                  <div className="w-12 h-12 rounded-lg bg-[#087BFF]/15 border border-[#00D5FF]/50 flex items-center justify-center text-[#00D5FF] mb-5">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {t.success.title}
                  </h3>
                  <p className="mt-3 text-[0.95rem] leading-[1.68] text-[#A8B5C7]">
                    {t.success.body}
                  </p>

                  <div className="mt-6 p-4 rounded-lg bg-[#030712]/65 border border-white/[0.08] space-y-1.5 text-sm">
                    <p className="text-white font-medium">{submittedRecord.fullName}</p>
                    <p className="text-[#A8B5C7]">
                      {submittedRecord.email}
                      {submittedRecord.phone ? ` · ${submittedRecord.phone}` : ''}
                    </p>
                    <p className="text-[#00D5FF] text-xs font-medium pt-1">
                      {selectedServiceTitle}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <a
                      href={buildWhatsAppHref(submittedRecord, selectedServiceTitle, activeWhatsappDigits)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tawarli-btn-whatsapp min-h-[46px] px-5.5 py-2.5 text-sm font-bold"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      <span>{t.success.sendWhatsApp}</span>
                    </a>
                    <a
                      href={buildMailtoHref(submittedRecord, selectedServiceTitle, activeEmail)}
                      className="tawarli-btn-secondary min-h-[46px] px-5.5 py-2.5 text-sm font-medium"
                    >
                      <Mail className="w-4 h-4 text-[#00D5FF]" />
                      <span>{t.success.sendEmail}</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="min-h-[46px] px-4 py-2.5 text-sm font-medium text-[#A8B5C7] hover:text-white active:scale-[0.97] transition-colors cursor-pointer"
                    >
                      {t.success.newInquiry}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div
                    role="note"
                    className="flex items-start gap-3 p-4 rounded-lg bg-[#087BFF]/10 border border-[#00D5FF]/25 text-xs sm:text-[0.84rem] leading-relaxed text-[#D8E7FF]"
                  >
                    <Info className="w-4 h-4 text-[#00D5FF] shrink-0 mt-0.5" />
                    <span>{t.activationNotice}</span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-full-name"
                        className="block text-sm font-medium text-white mb-2"
                      >
                        {t.form.fullName} *
                      </label>
                      <input
                        id="contact-full-name"
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => {
                          setFormData((prev) => ({ ...prev, fullName: e.target.value }));
                          if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }}
                        placeholder={t.form.fullNamePlaceholder}
                        aria-invalid={Boolean(errors.fullName)}
                        className={`${inputBaseClass} ${
                          errors.fullName ? 'border-red-400/80' : 'border-white/[0.14]'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="mt-1.5 text-xs text-red-300" role="alert">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-white mb-2"
                      >
                        {t.form.email} *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData((prev) => ({ ...prev, email: e.target.value }));
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder={t.form.emailPlaceholder}
                        aria-invalid={Boolean(errors.email)}
                        dir="ltr"
                        className={`${inputBaseClass} ${
                          errors.email ? 'border-red-400/80' : 'border-white/[0.14]'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-red-300" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-medium text-white mb-2"
                      >
                        {t.form.phone}
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData((prev) => ({ ...prev, phone: e.target.value }));
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder={t.form.phonePlaceholder}
                        aria-invalid={Boolean(errors.phone)}
                        dir="ltr"
                        className={`${inputBaseClass} ${
                          errors.phone ? 'border-red-400/80' : 'border-white/[0.14]'
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-xs text-red-300" role="alert">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-service"
                        className="block text-sm font-medium text-white mb-2"
                      >
                        {t.form.service} *
                      </label>
                      <select
                        id="contact-service"
                        value={formData.service}
                        onChange={(e) => {
                          setFormData((prev) => ({
                            ...prev,
                            service: e.target.value as ServiceId | '',
                          }));
                          if (errors.service) setErrors((prev) => ({ ...prev, service: undefined }));
                        }}
                        aria-invalid={Boolean(errors.service)}
                        className={`${inputBaseClass} ${
                          errors.service ? 'border-red-400/80' : 'border-white/[0.14]'
                        }`}
                      >
                        <option value="" className="bg-[#061225] text-[#A8B5C7]">
                          {t.form.servicePlaceholder}
                        </option>
                        {services.map((service) => (
                          <option
                            key={service.id}
                            value={service.id}
                            className="bg-[#061225] text-white"
                          >
                            {service.title}
                          </option>
                        ))}
                      </select>
                      {errors.service && (
                        <p className="mt-1.5 text-xs text-red-300" role="alert">
                          {errors.service}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-white mb-2"
                    >
                      {t.form.description} *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={formData.message}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, message: e.target.value }));
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder={t.form.descriptionPlaceholder}
                      aria-invalid={Boolean(errors.message)}
                      className={`${inputBaseClass} resize-y min-h-[132px] ${
                        errors.message ? 'border-red-400/80' : 'border-white/[0.14]'
                      }`}
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-red-300" role="alert">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="tawarli-btn-primary w-full sm:w-auto min-h-[48px] px-7 py-3 text-sm"
                    >
                      <Send className="w-4 h-4 tawarli-arrow rtl:-scale-x-100" />
                      <span>{t.form.submit}</span>
                    </button>

                    <a
                      href={directWhatsApp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tawarli-btn-whatsapp-outline w-full sm:w-auto min-h-[48px] px-6 py-3 text-sm"
                    >
                      <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                      <span>{t.chatOnWhatsApp}</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

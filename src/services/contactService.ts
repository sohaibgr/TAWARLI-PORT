import { SITE_CONFIG } from '../config/site';
import type { ContactFormData, Language, StoredInquiry } from '../types/site';

const STORAGE_KEY = 'tawarli_inquiries_v1';

function readStoredInquiries(): StoredInquiry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Client-side inquiry helper requiring no backend endpoint or environment variables.
 * Validates and saves the inquiry locally so visitors can forward it directly via WhatsApp or Email.
 */
export function saveLocalInquiry(
  data: ContactFormData,
  language: Language
): StoredInquiry {
  const record: StoredInquiry = {
    ...data,
    id: `tw-${Date.now()}`,
    submittedAt: new Date().toISOString(),
    language,
  };

  try {
    const next = [record, ...readStoredInquiries()].slice(0, 10);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues.
  }

  return record;
}

export function getWhatsAppDirectHref(whatsappDigits?: string): string {
  const digits = (whatsappDigits || SITE_CONFIG.contact.whatsappDigits).replace(/[^\d]/g, '');
  return `https://wa.me/${digits || SITE_CONFIG.contact.whatsappDigits}`;
}

export function getMailtoDirectHref(email?: string): string {
  return `mailto:${(email || SITE_CONFIG.contact.email).trim()}`;
}

export function buildMailtoHref(
  data: ContactFormData,
  serviceTitle: string,
  email?: string
): string {
  const targetEmail = (email || SITE_CONFIG.contact.email).trim();
  const subject = encodeURIComponent(`TAWARLI Project Inquiry — ${serviceTitle || 'New Project'}`);
  const body = encodeURIComponent(
    [
      `Full Name: ${data.fullName}`,
      `Email: ${data.email}`,
      data.phone ? `Phone: ${data.phone}` : '',
      `Service: ${serviceTitle}`,
      '',
      'Project Description:',
      data.message,
    ]
      .filter(Boolean)
      .join('\n')
  );
  return `mailto:${targetEmail}?subject=${subject}&body=${body}`;
}

export function buildWhatsAppHref(
  data: ContactFormData,
  serviceTitle: string,
  whatsappDigits?: string
): string {
  const digits = (whatsappDigits || SITE_CONFIG.contact.whatsappDigits).replace(/[^\d]/g, '');
  const text = encodeURIComponent(
    [
      `Hello TAWARLI, I would like to discuss a project.`,
      `Name: ${data.fullName}`,
      `Email: ${data.email}`,
      data.phone ? `Phone: ${data.phone}` : '',
      `Service: ${serviceTitle}`,
      `Details: ${data.message}`,
    ]
      .filter(Boolean)
      .join('\n')
  );
  return `https://wa.me/${digits || SITE_CONFIG.contact.whatsappDigits}?text=${text}`;
}

import { SITE_CONFIG } from '../config/site';

export function FacebookIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.5 21v-8.1h2.72l.41-3.16H13.5V7.72c0-.91.25-1.54 1.56-1.54h1.67V3.36A22.7 22.7 0 0 0 14.3 3.23c-2.4 0-4.05 1.47-4.05 4.16v2.35H7.53v3.16h2.72V21h3.25Z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.2" />
      <circle cx="12" cy="12" r="4.15" />
      <circle cx="17.3" cy="6.7" r="1.05" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LinkedInIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M6.94 8.95H3.56V20h3.38V8.95ZM5.25 3.6c-1.13 0-1.95.77-1.95 1.8 0 1.01.8 1.8 1.9 1.8h.03c1.15 0 1.95-.79 1.95-1.8-.02-1.03-.8-1.8-1.93-1.8ZM20.44 13.66c0-3.32-1.77-4.86-4.13-4.86-1.9 0-2.75 1.04-3.23 1.78V8.95H9.7c.04.96 0 11.05 0 11.05h3.38v-6.17c0-.33.02-.66.12-.9.26-.66.86-1.35 1.87-1.35 1.32 0 1.85 1.01 1.85 2.48V20h3.52v-6.34Z" />
    </svg>
  );
}

interface SocialLinksGroupProps {
  compact?: boolean;
  showLabels?: boolean;
  className?: string;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
  };
}

export function SocialLinksGroup({
  compact = false,
  showLabels = false,
  className = '',
  socialLinks,
}: SocialLinksGroupProps) {
  const items = [
    {
      id: 'facebook',
      name: 'Facebook',
      ariaLabel: 'TAWARLI on Facebook',
      href: socialLinks?.facebook || SITE_CONFIG.social.facebook,
      Icon: FacebookIcon,
      variantClass: 'tawarli-social-btn-facebook',
    },
    {
      id: 'instagram',
      name: 'Instagram',
      ariaLabel: 'TAWARLI on Instagram (@tawarli_dev)',
      href: socialLinks?.instagram || SITE_CONFIG.social.instagram,
      Icon: InstagramIcon,
      variantClass: 'tawarli-social-btn-instagram',
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      ariaLabel: 'Sohaib Gourayi on LinkedIn',
      href: socialLinks?.linkedin || SITE_CONFIG.social.linkedin,
      Icon: LinkedInIcon,
      variantClass: 'tawarli-social-btn-linkedin',
    },
  ];

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`} role="group" aria-label="Official social media links">
      {items.map(({ id, name, ariaLabel, href, Icon, variantClass }) => (
        <a
          key={id}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          title={name}
          className={`tawarli-social-btn ${variantClass} ${
            showLabels
              ? 'min-h-[44px] px-4 py-2 text-sm font-medium gap-2'
              : compact
                ? 'w-10 h-10 sm:w-10 sm:h-10'
                : 'w-11 h-11'
          }`}
        >
          <Icon className="w-[18px] h-[18px] tawarli-social-glyph" />
          {showLabels && <span>{name}</span>}
        </a>
      ))}
    </div>
  );
}

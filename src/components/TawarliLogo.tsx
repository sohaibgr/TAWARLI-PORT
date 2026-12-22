interface TawarliLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Geometric angular T monogram inspired directly by the official TAWARLI studio mark.
 */
export function TawarliMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tawarli-top" x1="0" y1="0" x2="64" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D5FF" />
          <stop offset="55%" stopColor="#087BFF" />
          <stop offset="100%" stopColor="#0452C8" />
        </linearGradient>
        <linearGradient id="tawarli-stem" x1="18" y1="16" x2="36" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D5FF" />
          <stop offset="100%" stopColor="#087BFF" />
        </linearGradient>
        <linearGradient id="tawarli-wing" x1="34" y1="20" x2="54" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#087BFF" />
          <stop offset="100%" stopColor="#0044AA" />
        </linearGradient>
      </defs>
      {/* Top chamfered horizontal wing */}
      <path d="M12 4H62L52 16H2L12 4Z" fill="url(#tawarli-top)" />
      {/* Left beveled vertical stem */}
      <path d="M18 20H32V42L18 54V20Z" fill="url(#tawarli-stem)" />
      {/* Right angled precision slash */}
      <path d="M36 20H54L36 40V20Z" fill="url(#tawarli-wing)" />
    </svg>
  );
}

export function TawarliLogo({ compact = false, className = '' }: TawarliLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <TawarliMark className={compact ? 'w-7 h-6 shrink-0' : 'w-8 h-7 shrink-0'} />
      <span
        className={`font-display font-bold tracking-[0.06em] text-white ${
          compact ? 'text-lg' : 'text-[1.2rem]'
        }`}
      >
        TAWARL<span className="text-[#00D5FF]">I</span>
      </span>
    </span>
  );
}

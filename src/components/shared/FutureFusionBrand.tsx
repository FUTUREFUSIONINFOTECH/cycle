import { Globe, Mail, Phone } from 'lucide-react';

const basePrefix = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export const FUTURE_FUSION = {
  name: 'Future Fusion Info Tech',
  tagline: 'connecting ideas...',
  email: 'futurefusioninfotech@gmail.com',
  emailHref: 'mailto:futurefusioninfotech@gmail.com',
  phone: '+91 95005 53499',
  phoneHref: 'tel:+919500553499',
  website: 'futurefusioninfotech.com',
  websiteHref: 'https://futurefusioninfotech.com',
  logoSrc: `${basePrefix}assets/aistudio/WhatsApp_Image_2026-12-02_at_10.43.21_AM_07f98a4f.jpeg`,
} as const;

interface FutureFusionBadgeProps {
  variant?: 'footer' | 'compact' | 'receipt';
  className?: string;
}

export function FutureFusionBadge({ variant = 'footer', className = '' }: FutureFusionBadgeProps) {
  if (variant === 'receipt') {
    return (
      <div className={`pt-2 mt-2 border-t border-dashed border-slate-300 text-center space-y-1 ${className}`}>
        <div className="flex justify-center">
          <img
            src={FUTURE_FUSION.logoSrc}
            alt={FUTURE_FUSION.name}
            className="h-6 w-auto object-contain rounded bg-white px-1"
          />
        </div>
        <p className="text-[9px] text-slate-600 font-semibold">Powered by {FUTURE_FUSION.name}</p>
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[9px] text-slate-600">
          <a href={FUTURE_FUSION.phoneHref} className="underline hover:text-slate-900">
            {FUTURE_FUSION.phone}
          </a>
          <span>·</span>
          <a href={FUTURE_FUSION.emailHref} className="underline hover:text-slate-900 break-all">
            {FUTURE_FUSION.email}
          </a>
        </div>
        <div className="text-[9px] text-slate-600">
          <a
            href={FUTURE_FUSION.websiteHref}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-slate-900"
          >
            {FUTURE_FUSION.website}
          </a>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ch-text-muted)] ${className}`}>
        <a
          href={FUTURE_FUSION.websiteHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 shrink-0 hover:opacity-90 transition-opacity"
        >
          <img
            src={FUTURE_FUSION.logoSrc}
            alt={FUTURE_FUSION.name}
            className="h-6 w-auto object-contain rounded bg-white px-1 py-0.5 border border-black/10"
          />
          <span className="font-semibold text-[var(--ch-text)]">{FUTURE_FUSION.name}</span>
        </a>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <a
            href={FUTURE_FUSION.phoneHref}
            className="inline-flex items-center gap-1 hover:text-[var(--ch-accent)] transition-colors whitespace-nowrap"
          >
            <Phone className="w-3 h-3 shrink-0" />
            <span className="font-mono-num">{FUTURE_FUSION.phone}</span>
          </a>
          <a
            href={FUTURE_FUSION.emailHref}
            className="inline-flex items-center gap-1 hover:text-[var(--ch-accent)] transition-colors break-all"
          >
            <Mail className="w-3 h-3 shrink-0" />
            <span>{FUTURE_FUSION.email}</span>
          </a>
          <a
            href={FUTURE_FUSION.websiteHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[var(--ch-accent)] transition-colors whitespace-nowrap"
          >
            <Globe className="w-3 h-3 shrink-0" />
            <span>{FUTURE_FUSION.website}</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}>
      <a
        href={FUTURE_FUSION.websiteHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-3 shrink-0 hover:opacity-90 transition-opacity"
      >
        <img
          src={FUTURE_FUSION.logoSrc}
          alt={FUTURE_FUSION.name}
          className="h-8 w-auto object-contain rounded-md bg-white px-1.5 py-0.5 border border-black/10 shadow-xs"
        />
        <div className="leading-tight">
          <p className="text-[11px] font-bold text-[var(--ch-text)]">{FUTURE_FUSION.name}</p>
          <p className="text-[10px] text-[var(--ch-text-muted)]">Developed &amp; powered by {FUTURE_FUSION.name}</p>
        </div>
      </a>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[var(--ch-text-muted)]">
        <a
          href={FUTURE_FUSION.phoneHref}
          className="inline-flex items-center gap-1.5 hover:text-[var(--ch-accent)] transition-colors whitespace-nowrap font-medium"
        >
          <Phone className="w-3.5 h-3.5 text-[var(--ch-accent)] shrink-0" />
          <span className="font-mono-num">{FUTURE_FUSION.phone}</span>
        </a>
        <a
          href={FUTURE_FUSION.emailHref}
          className="inline-flex items-center gap-1.5 hover:text-[var(--ch-accent)] transition-colors font-medium break-all"
        >
          <Mail className="w-3.5 h-3.5 text-[var(--ch-accent)] shrink-0" />
          <span>{FUTURE_FUSION.email}</span>
        </a>
        <a
          href={FUTURE_FUSION.websiteHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 hover:text-[var(--ch-accent)] transition-colors whitespace-nowrap font-medium"
        >
          <Globe className="w-3.5 h-3.5 text-[var(--ch-accent)] shrink-0" />
          <span>{FUTURE_FUSION.website}</span>
        </a>
      </div>
    </div>
  );
}

const basePrefix = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export const APP_BRAND = {
  name: 'CYCLE',
  tagline: 'Friend of Nature',
  logoSrc: `${basePrefix}assets/aistudio/WhatsApp_Image_2026-12-31_at_4.19.40_PM_7377c89a.jpeg`,
} as const;

interface AppBrandLogoProps {
  variant?: 'header' | 'compact' | 'sidebar' | 'onAccent' | 'receipt';
  subtitle?: string;
  className?: string;
}

export function AppBrandLogo({
  variant = 'header',
  subtitle,
  className = '',
}: AppBrandLogoProps) {
  if (variant === 'receipt') {
    return (
      <div className={`flex flex-col items-center gap-1.5 ${className}`}>
        <img
          src={APP_BRAND.logoSrc}
          alt={`${APP_BRAND.name} — ${APP_BRAND.tagline}`}
          className="h-24 w-auto object-contain rounded-lg bg-white p-0.5"
        />
        <p className="font-bold text-base tracking-wide leading-tight">{APP_BRAND.name}</p>
        <p className="text-[10px] uppercase tracking-widest text-slate-600">{APP_BRAND.tagline}</p>
      </div>
    );
  }

  if (variant === 'onAccent') {
    return (
      <div className={`flex items-center gap-3.5 ${className}`}>
        <img
          src={APP_BRAND.logoSrc}
          alt={`${APP_BRAND.name} — ${APP_BRAND.tagline}`}
          className="h-20 w-20 object-contain rounded-2xl bg-white p-1 shadow-md shrink-0"
        />
        <div className="min-w-0">
          <p className="font-display text-2xl font-bold tracking-tight leading-tight">
            {APP_BRAND.name}
          </p>
          <p className="text-xs opacity-90 tracking-wide mt-0.5">
            {subtitle ?? APP_BRAND.tagline}
          </p>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
        <img
          src={APP_BRAND.logoSrc}
          alt={`${APP_BRAND.name} — ${APP_BRAND.tagline}`}
          className="h-11 w-11 object-contain rounded-lg bg-white p-0.5 border border-black/10 shadow-xs shrink-0"
        />
        <div className="leading-none">
          <span className="font-display text-base font-bold tracking-tight block">
            {APP_BRAND.name}
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[var(--ch-text-muted)] block mt-0.5">
            {subtitle ?? APP_BRAND.tagline}
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className={`flex items-center gap-3 min-w-0 ${className}`}>
        <img
          src={APP_BRAND.logoSrc}
          alt={`${APP_BRAND.name} — ${APP_BRAND.tagline}`}
          className="h-12 w-12 object-contain rounded-xl bg-white p-0.5 border border-black/10 shadow-xs shrink-0"
        />
        <div className="min-w-0 leading-tight">
          <p className="font-display text-base font-bold tracking-tight truncate">
            {APP_BRAND.name}
          </p>
          <p className="text-[10px] text-[var(--ch-text-muted)] truncate mt-0.5">
            {subtitle ?? APP_BRAND.tagline}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      <img
        src={APP_BRAND.logoSrc}
        alt={`${APP_BRAND.name} — ${APP_BRAND.tagline}`}
        className="h-12 w-12 sm:h-14 sm:w-14 object-contain rounded-xl bg-white p-0.5 border border-black/10 shadow-xs shrink-0"
      />
      <div className="leading-none text-left">
        <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--ch-text)] block">
          {APP_BRAND.name}
        </span>
        <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ch-text-muted)] block mt-0.5">
          {subtitle ?? APP_BRAND.tagline}
        </span>
      </div>
    </div>
  );
}

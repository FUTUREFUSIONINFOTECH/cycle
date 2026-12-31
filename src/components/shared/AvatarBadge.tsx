import { SafeImage } from './SafeImage';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AvatarBadge({
  name,
  photoUrl,
  size = 'md',
  className = '',
}: {
  name: string;
  photoUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const dims =
    size === 'xs'
      ? 'w-6 h-6 text-[9px]'
      : size === 'sm'
      ? 'w-8 h-8 text-[10px]'
      : size === 'md'
      ? 'w-10 h-10 text-xs'
      : size === 'lg'
      ? 'w-14 h-14 text-sm'
      : 'w-20 h-20 text-lg';

  if (photoUrl) {
    return (
      <div className={`${dims} rounded-full overflow-hidden border border-[var(--ch-border)] bg-[var(--ch-surface-2)] shrink-0 ${className}`}>
        <SafeImage src={photoUrl} alt={name} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className={`${dims} rounded-full bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] font-display font-bold flex items-center justify-center shrink-0 select-none ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}

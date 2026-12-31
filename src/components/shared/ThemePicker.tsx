import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { THEMES } from '../../data/themes';
import { useCycleHub } from '../../context/CycleHubContext';
import { getTranslations } from '../../data/i18n';

export function ThemePicker() {
  const { theme, setTheme, language } = useCycleHub();
  const t = getTranslations(language);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const activeTheme = THEMES.find((th) => th.id === theme) ?? THEMES[0];

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-surface)] text-[var(--ch-text)] hover:bg-[var(--ch-surface-2)] transition-colors text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
        aria-label={t.common.themeColors}
      >
        <span
          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
          style={{ backgroundColor: activeTheme.accent }}
        />
        <Palette className="w-3.5 h-3.5 opacity-75 shrink-0" />
        <span className="hidden sm:inline">{t.common.themeColors}</span>
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-64 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] shadow-xl p-3 z-50"
          role="menu"
        >
          <div className="flex items-center justify-between px-1 pb-2 mb-2 border-b border-[var(--ch-border)]">
            <span className="text-xs font-semibold text-[var(--ch-text)]">{t.common.themeColors}</span>
            <span className="text-[11px] text-[var(--ch-text-muted)]">{THEMES.length} palettes</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {THEMES.map((option) => {
              const selected = option.id === theme;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setTheme(option.id);
                    setOpen(false);
                  }}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-all cursor-pointer border ${
                    selected
                      ? 'border-[var(--ch-accent)] bg-[var(--ch-accent-soft)]'
                      : 'border-transparent hover:bg-[var(--ch-surface-2)]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center border border-black/15"
                    style={{ backgroundColor: option.accent }}
                  >
                    {selected && <Check className="w-3 h-3 text-white" strokeWidth={2.5} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold text-[var(--ch-text)] truncate">
                      {language === 'ta' ? option.tamilName : option.name.split(' ')[1]}
                    </div>
                    <div className="text-[10px] text-[var(--ch-text-muted)] truncate">
                      {option.isDark ? 'Dark' : option.name.split(' ')[0]}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

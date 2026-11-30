import { Sun } from 'lucide-react';
import { ThemeGlyph } from '@/components/ThemeGlyph';
import { usePref, type Prefs } from '@/lib/prefs';
import { toast } from '@/components/ui/Toast';

// Elke tik gaat een stap verder: automatisch → licht → donker → automatisch. Bewaard per toestel.
const NEXT: Record<Prefs['theme'], Prefs['theme']> = { auto: 'light', light: 'dark', dark: 'auto' };
const LABEL: Record<Prefs['theme'], string> = { auto: 'automatisch', light: 'licht', dark: 'donker' };

export function ThemeButton({ className = '', labelClassName = '' }: { className?: string; labelClassName?: string }) {
  const [theme, setTheme] = usePref('theme');
  const cycle = () => {
    const next = NEXT[theme];
    setTheme(next);
    toast(next === 'auto' ? 'Thema: automatisch (zoals je toestel)' : `Thema: ${LABEL[next]}`);
  };
  return (
    <button type="button" onClick={cycle} title={`Thema: ${LABEL[theme]}`} className={`flex min-h-[44px] items-center gap-3 rounded-xl text-sm font-medium text-muted transition duration-150 hover:bg-champ/[.07] hover:text-text ${className}`}>
      <Sun size={20} className="shrink-0" />
      <span className={labelClassName}>Thema: {LABEL[theme]}</span>
    </button>
  );
}

/** Themaknop rechtsboven (Design-standaard 28/11): één tik = licht ↔ donker. Zon in donker, maan in licht. */
export function ThemeIconButton({ className = '' }: { className?: string }) {
  const [theme, setTheme] = usePref('theme');
  const light = theme === 'light' || (theme === 'auto' && matchMedia('(prefers-color-scheme: light)').matches);
  const label = light ? 'Donker thema' : 'Licht thema';
  return (
    <button
      type="button"
      onClick={() => setTheme(light ? 'dark' : 'light')}
      aria-label={label}
      title={label}
      className={`theme-icon tap flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-border bg-card text-text transition duration-150 hover:border-accent/50 hover:text-accent ${className}`}
    >
      <ThemeGlyph light={light} />
    </button>
  );
}

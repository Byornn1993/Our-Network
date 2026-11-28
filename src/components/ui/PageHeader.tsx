import { ThemeIconButton } from '@/components/layout/ThemeButton';
import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { IconButton } from './Button';

export function PageHeader({ title, back, onBack, actions, subtitle }: { title: ReactNode; back?: boolean | string; onBack?: () => void; actions?: ReactNode; subtitle?: ReactNode }) {
  const navigate = useNavigate();
  return (
    <header className="flex items-center gap-1 px-4 pb-2 pt-4 md:px-0">
      {back && (
        <IconButton label="Terug" className="-ml-3" onClick={() => (onBack ? onBack() : typeof back === 'string' ? navigate(back) : navigate(-1))}>
          <ChevronLeft size={24} />
        </IconButton>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[27px] font-bold tracking-[-0.025em]">{title}</h1>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
      <ThemeIconButton className="ml-1" />
    </header>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[36px] shrink-0 rounded-full border px-3 text-sm transition duration-150 ${active ? 'border-accent bg-accent font-medium text-accent-ink' : 'border-border text-muted hover:border-accent hover:text-text'}`}
    >
      {children}
    </button>
  );
}

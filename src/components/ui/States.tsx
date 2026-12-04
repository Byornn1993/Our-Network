import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

// Premium-bundel 4 · skeletons (4/12, zoals Aurum v71): in plaats van "Laden…" de vorm van het scherm met een zachte gouden glans.
// Spinner met label (inloggen, database openen, link controleren) blijft een draaiend rondje met tekst.
// Spinner zonder label = skelet van een lijstje (binnen een pagina). PageSkeleton = skelet van een hele pagina.
export function Spinner({ label }: { label?: string }) {
  if (!label) return <ListSkeleton />;
  return (
    <div className="flex items-center justify-center gap-3 p-10 text-sm text-muted" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-hidden />
      {label}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2 py-2" role="status" aria-label="Laden">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="card flex items-center gap-3 p-3">
          <i className="sk h-10 w-10 shrink-0 rounded-[12px]" />
          <div className="flex-1 space-y-2">
            <i className="sk h-3.5" style={{ width: `${62 - i * 7}%` }} />
            <i className="sk h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-4 px-4 pt-4 md:px-0" role="status" aria-label="Laden">
      <i className="sk h-8 w-2/5 rounded-[10px]" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="card space-y-2 p-4">
            <i className="sk h-3 w-1/2" />
            <i className="sk h-6 w-3/4" />
          </div>
        ))}
      </div>
      {Array.from({ length: 2 }, (_, i) => (
        <div key={i} className="card space-y-3 p-4">
          <i className="sk h-4 w-1/3" />
          <i className="sk h-3 w-11/12" />
          <i className="sk h-3 w-4/5" />
          <i className="sk h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      {icon && <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-accent">{icon}</div>}
      <p className="text-base font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="m-4 rounded-card border border-danger/30 bg-danger/10 p-4 text-sm">
      <div className="flex items-center gap-2 font-semibold text-danger">
        <AlertTriangle size={18} /> Er ging iets mis
      </div>
      <p className="mt-1 break-words text-muted">{error instanceof Error ? error.message : String(error)}</p>
      {onRetry && (
        <Button size="sm" className="mt-3" onClick={onRetry}>
          Opnieuw proberen
        </Button>
      )}
    </div>
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: unknown }> {
  state = { error: null as unknown };
  static getDerivedStateFromError(error: unknown) {
    return { error };
  }
  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }
  render() {
    if (this.state.error) return <ErrorState error={this.state.error} onRetry={() => this.setState({ error: null })} />;
    return this.props.children;
  }
}

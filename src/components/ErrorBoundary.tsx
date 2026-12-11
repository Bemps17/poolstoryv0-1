import { Component, type ErrorInfo, type ReactNode } from 'react';
import { reportError } from '../services/errorReporting';

interface State {
  error: Error | null;
}

/** Last line of defence: records the crash and offers to restart instead of a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    reportError('react', error, info.componentStack ?? undefined);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex h-[100dvh] flex-col items-center justify-center gap-4 bg-ground p-8 text-center text-ink">
        <p className="font-display text-2xl font-bold">Oups, l'app a planté</p>
        <p className="max-w-sm text-sm text-muted">
          L'erreur est enregistrée dans le journal (Réglages › Journal d'erreurs). Tes positions ne sont pas perdues.
        </p>
        <p className="max-w-sm rounded-xl bg-surface px-4 py-3 font-mono text-xs break-words text-ink-soft">{this.state.error.message}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-12 rounded-xl bg-accent px-6 font-semibold text-accent-ink"
        >
          Redémarrer l'app
        </button>
      </div>
    );
  }
}

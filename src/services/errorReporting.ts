import { useErrorLogStore, type ErrorSource } from '../stores/useErrorLogStore';
import { useNavStore } from '../stores/useNavStore';
import { BUNDLED_VERSION, getAppVersion } from './appInfo';

let version = `${BUNDLED_VERSION.version} (build ${BUNDLED_VERSION.build})`;
void getAppVersion().then((v) => {
  version = `${v.version} (build ${v.build})`;
});

function describe(value: unknown): { message: string; stack?: string } {
  if (value instanceof Error) return { message: `${value.name}: ${value.message}`, stack: value.stack };
  if (typeof value === 'string') return { message: value };
  try {
    return { message: JSON.stringify(value) };
  } catch {
    return { message: String(value) };
  }
}

/** Records an error in the on-device journal. Never throws. */
export function reportError(source: ErrorSource, value: unknown, extraStack?: string) {
  try {
    const { message, stack } = describe(value);
    useErrorLogStore.getState().add({
      source,
      message: message.slice(0, 2000),
      stack: (stack ?? extraStack)?.slice(0, 4000),
      version,
      screen: useNavStore.getState().screen,
    });
  } catch {
    // The journal must never break the app
  }
}

let installed = false;

/** Catches uncaught errors, rejected promises and console.error calls. */
export function installErrorReporting() {
  if (installed) return;
  installed = true;

  window.addEventListener('error', (event) => {
    reportError('error', event.error ?? event.message);
  });
  window.addEventListener('unhandledrejection', (event) => {
    reportError('promise', event.reason);
  });

  const original = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    original(...args);
    reportError('console', args.map((a) => describe(a).message).join(' '));
  };
}

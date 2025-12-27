declare module 'virtual:pwa-register' {
  export interface RegisterSWOptions {
    immediate?: boolean;
    onOfflineReady?(): void;
    onNeedRefresh?(): void;
    onRegisteredSW?(swScriptUrl: string, registration: ServiceWorkerRegistration | undefined): void;
    onRegisterError?(error: Error): void;
  }

  export function registerSW(options: RegisterSWOptions): (reloadPage?: boolean) => void;
}

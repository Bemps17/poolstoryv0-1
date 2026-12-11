import { registerSW } from 'virtual:pwa-register';

// Register service worker with error handling
const updateSW = registerSW({
  immediate: true,
  onOfflineReady() {
    console.log('App ready to work offline');
  },
  onNeedRefresh() {
    if (confirm('Une nouvelle version est disponible. Recharger ?')) {
      updateSW(true);
    }
  },
  onRegisteredSW(swScriptUrl: string, registration: ServiceWorkerRegistration | undefined) {
    console.log('SW registered at:', swScriptUrl);
    
    // Handle message channel errors
    if (registration) {
      registration.addEventListener('messageerror', (event: Event) => {
        console.warn('Service worker message error:', event);
      });
      
      // Handle communication errors
      navigator.serviceWorker.addEventListener('message', (event: MessageEvent) => {
        // Safely handle messages
        try {
          if (event.data && event.data.type) {
            console.log('SW message:', event.data);
          }
        } catch (error) {
          console.warn('Error handling SW message:', error);
        }
      });
    }
  },
  onRegisterError(error: Error) {
    console.error('SW registration error:', error);
  }
});

// Export for potential manual updates
export { updateSW };

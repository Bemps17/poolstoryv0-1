import { useEffect } from 'react';

type BackButtonHandler = () => boolean | void;

export function useBackButton(handler: BackButtonHandler) {
  useEffect(() => {
    // Handle browser back button
    const handlePopState = () => {
      const handled = handler();
      if (handled) {
        // Prevent default back navigation
        window.history.pushState(null, '', window.location.pathname);
      }
    };

    // Add initial state to enable popstate
    window.history.pushState(null, '', window.location.pathname);

    // Listen for popstate events
    window.addEventListener('popstate', handlePopState);

    // Handle Android back button (WebView)
    const handleBackButton = (event: Event) => {
      const handled = handler();
      if (handled) {
        event.preventDefault();
      }
    };

    // For Android WebView
    if (window.document) {
      document.addEventListener('backbutton', handleBackButton as EventListener);
    }

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('backbutton', handleBackButton as EventListener);
    };
  }, [handler]);
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'
import { installErrorReporting } from './services/errorReporting'

installErrorReporting()

if (Capacitor.isNativePlatform()) {
  // In the Android app the files ship inside the APK: a service worker would only
  // risk serving the previous version after an update. Remove any left from older builds.
  void navigator.serviceWorker?.getRegistrations().then((regs) => regs.forEach((r) => void r.unregister()))
} else {
  void import('./pwa')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)

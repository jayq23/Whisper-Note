import Homepage from './frontend/homepage';
import Create from './frontend/create';
import SharedMessage from './frontend/shared';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useEffect, useState } from 'react';
import './styles/install-prompt.css';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const INSTALL_DISMISSED_KEY = 'whisper-notes-install-dismissed';

function App() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [showInstallChoice, setShowInstallChoice] = useState(false);
  const [showInstallInstructions, setShowInstallInstructions] = useState(false);
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone) return;

    const dismissedThisSession = sessionStorage.getItem(INSTALL_DISMISSED_KEY) === 'true';
    if (!dismissedThisSession) setShowInstallChoice(true);

    const handleInstallAvailable = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as InstallPromptEvent;
      setInstallPrompt(promptEvent);
      if (!dismissedThisSession) setShowInstallChoice(true);
    };

    const handleInstalled = () => {
      setShowInstallChoice(false);
      sessionStorage.setItem(INSTALL_DISMISSED_KEY, 'true');
    };

    window.addEventListener('beforeinstallprompt', handleInstallAvailable);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallAvailable);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, [isIos]);

  const continueInBrowser = () => {
    sessionStorage.setItem(INSTALL_DISMISSED_KEY, 'true');
    setShowInstallChoice(false);
  };

  const installApp = async () => {
    if (!installPrompt) {
      setShowInstallInstructions(true);
      return;
    }

    await installPrompt.prompt();
    await installPrompt.userChoice;
    continueInBrowser();
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/create" element={<Create />} />
        <Route path="/view" element={<SharedMessage />} />
      </Routes>
      {showInstallChoice && (
        <div className="install-backdrop">
          <section className="install-dialog" role="dialog" aria-modal="true" aria-labelledby="install-title">
            <img className="install-icon" src="/pwa-icon.svg" alt="" />
            <p className="install-eyebrow">WHISPER NOTES</p>
            <h2 id="install-title">Keep your notes close</h2>
            <p className="install-description">Install the app for a quicker, app-like way to create and open messages.</p>
            {showInstallInstructions && (
              <p className="install-ios-help">
                {isIos
                  ? <>Tap the Share button, then choose <strong>Add to Home Screen</strong>.</>
                  : <>Open your browser menu and choose <strong>Install app</strong> or <strong>Add to Home Screen</strong>.</>}
              </p>
            )}
            <div className="install-actions">
              <button className="install-primary" type="button" onClick={installApp}>Install app</button>
              <button className="install-secondary" type="button" onClick={continueInBrowser}>Continue in browser</button>
            </div>
          </section>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App